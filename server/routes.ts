import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import fs from "fs";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { transcribeAudio, correctGrammar } from "./openai";

// Safe Stripe initialization - only create if key is available
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" })
  : null;

// Setup multer for audio file uploads
const upload = multer({
  dest: path.join(process.cwd(), 'uploads'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});

// WebSocket connection tracking
const wsClients = new Map<string, Set<WebSocket>>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // ===== Auth Routes =====
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Reset monthly usage if needed
      const updatedUser = await storage.resetMonthlyUsageIfNeeded(userId);
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ===== Session Routes =====
  app.post("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, roomId } = req.body;

      const session = await storage.createSession({
        userId,
        type,
        roomId: roomId || null,
        duration: 0,
      });

      res.json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  app.get("/api/sessions/recent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserSessions(userId, 10);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserSessions(userId);
      
      // Attach reports to sessions
      const sessionsWithReports = await Promise.all(
        sessions.map(async (session) => {
          const report = await storage.getSessionReport(session.id);
          return { ...session, report };
        })
      );
      
      res.json(sessionsWithReports);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions/:id/end", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { duration } = req.body;
      const userId = req.user.claims.sub;

      // Update session
      const session = await storage.updateSession(id, {
        duration,
        completedAt: new Date(),
        status: "completed",
      });

      // Update user's monthly usage
      const minutes = Math.ceil(duration / 60);
      await storage.updateMonthlyUsage(userId, minutes);

      // Generate session report
      const transcripts = await storage.getSessionTranscripts(id);
      const transcriptsWithCorrections = await Promise.all(
        transcripts.map(async (t) => {
          const correction = await storage.getTranscriptCorrection(t.id);
          return { transcript: t, correction };
        })
      );

      // Calculate metrics
      const totalWords = transcriptsWithCorrections.reduce((sum, { transcript }) => {
        return sum + transcript.originalText.split(/\s+/).length;
      }, 0);

      const totalIssues = transcriptsWithCorrections.reduce((sum, { correction }) => {
        return sum + (correction?.grammarIssues?.length || 0);
      }, 0);

      const grammarAccuracy = totalWords > 0 
        ? Math.max(0, ((totalWords - totalIssues) / totalWords) * 100)
        : 100;

      const fluencyScore = Math.max(1, Math.min(10, 10 - (totalIssues / Math.max(totalWords / 10, 1))));

      // Aggregate mistakes
      const mistakeMap = new Map<string, { count: number; examples: string[] }>();
      transcriptsWithCorrections.forEach(({ correction }) => {
        correction?.grammarIssues?.forEach((issue) => {
          const existing = mistakeMap.get(issue.type) || { count: 0, examples: [] };
          existing.count++;
          if (existing.examples.length < 3) {
            existing.examples.push(issue.original);
          }
          mistakeMap.set(issue.type, existing);
        });
      });

      const topMistakes = Array.from(mistakeMap.entries())
        .map(([type, data]) => ({ type, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Aggregate vocabulary suggestions
      const vocabMap = new Map<string, string[]>();
      transcriptsWithCorrections.forEach(({ correction }) => {
        correction?.vocabularySuggestions?.forEach((vocab) => {
          const existing = vocabMap.get(vocab.original) || [];
          if (!existing.includes(vocab.suggestion)) {
            existing.push(vocab.suggestion);
          }
          vocabMap.set(vocab.original, existing);
        });
      });

      const vocabularyToImprove = Array.from(vocabMap.entries())
        .map(([word, betterAlternatives]) => ({ word, betterAlternatives }))
        .slice(0, 5);

      // Create report
      await storage.createSessionReport({
        sessionId: id,
        userId,
        topMistakes,
        vocabularyToImprove,
        fluencyScore,
        grammarAccuracy,
        totalWords,
        correctWords: totalWords - totalIssues,
      });

      // Update session with scores
      await storage.updateSession(id, {
        fluencyScore,
        grammarAccuracy,
      });

      res.json({ success: true, session });
    } catch (error) {
      console.error("Error ending session:", error);
      res.status(500).json({ message: "Failed to end session" });
    }
  });

  // ===== Transcription Routes =====
  app.post("/api/transcribe", isAuthenticated, upload.single("audio"), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file provided" });
      }

      const { sessionId, roomId } = req.body;
      const userId = req.user.claims.sub;

      // Transcribe audio
      const { text } = await transcribeAudio(req.file.path);

      // Delete uploaded file
      fs.unlinkSync(req.file.path);

      if (!text || text.trim().length === 0) {
        return res.json({ message: "No speech detected" });
      }

      // Save transcript
      const transcript = await storage.createTranscript({
        sessionId,
        userId,
        originalText: text,
      });

      // Get grammar correction
      const correction = await correctGrammar(text);

      // Save correction
      const savedCorrection = await storage.createCorrection({
        transcriptId: transcript.id,
        correctedText: correction.correctedText,
        professionalText: correction.professionalText,
        grammarIssues: correction.grammarIssues,
        vocabularySuggestions: correction.vocabularySuggestions,
      });

      const message = {
        type: "correction",
        correction: {
          transcriptId: transcript.id,
          correctedText: correction.correctedText,
          professionalText: correction.professionalText,
          grammarIssues: correction.grammarIssues,
          vocabularySuggestions: correction.vocabularySuggestions,
        }
      };

      // Handle room-based or solo session broadcasting
      if (roomId) {
        // Send correction only to the speaker in the room
        const room = roomParticipants.get(roomId);
        if (room && room.has(userId)) {
          const participant = room.get(userId)!;
          participant.ws.send(JSON.stringify(message));
        }
      } else {
        // Solo practice - broadcast to WebSocket clients in this session
        const clients = wsClients.get(sessionId);
        if (clients) {
            clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(message));
            }
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error transcribing audio:", error);
      res.status(500).json({ message: "Failed to transcribe audio" });
    }
  });

  // ===== Stats & Analytics Routes =====
  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const stats = await storage.getUserStats(userId);

      const monthlyMinutesLimit = user?.subscriptionTier === "free" ? 20 : 999999;

      res.json({
        ...stats,
        monthlyMinutesUsed: user?.monthlyMinutesUsed || 0,
        monthlyMinutesLimit,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/analytics/aggregate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      const reports = await storage.getUserReports(userId);

      // Calculate top mistakes across all sessions
      const mistakeMap = new Map<string, number>();
      reports.forEach((report) => {
        report.topMistakes?.forEach((mistake: any) => {
          mistakeMap.set(mistake.type, (mistakeMap.get(mistake.type) || 0) + mistake.count);
        });
      });

      const topMistakes = Array.from(mistakeMap.entries())
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Calculate improvement trend (last 10 sessions)
      const sessions = await storage.getUserSessions(userId, 10);
      const improvementTrend = await Promise.all(
        sessions.reverse().slice(0, 10).map(async (session) => {
          const report = await storage.getSessionReport(session.id);
          return {
            date: new Date(session.startedAt!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            fluency: session.fluencyScore || 0,
            grammar: report ? report.grammarAccuracy / 10 : 0,
          };
        })
      );

      res.json({
        ...stats,
        topMistakes,
        improvementTrend,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // ===== Stripe Routes =====
  app.post("/api/create-subscription", isAuthenticated, async (req: any, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Payment processing is not configured" });
      }

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user already has a subscription
      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        
        if (subscription.latest_invoice && typeof subscription.latest_invoice !== 'string') {
          const paymentIntent = subscription.latest_invoice.payment_intent;
          
          if (paymentIntent && typeof paymentIntent !== 'string') {
            return res.json({
              subscriptionId: subscription.id,
              clientSecret: paymentIntent.client_secret,
            });
          }
        }
      }

      // Create Stripe customer if needed
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: user.firstName && user.lastName 
            ? `${user.firstName} ${user.lastName}` 
            : user.firstName || user.email || undefined,
        });
        customerId = customer.id;
        await storage.updateUserSubscription(userId, user.subscriptionTier, customerId);
      }

      // Create subscription (you'll need to create a price in Stripe dashboard)
      // For demo purposes, using a test price
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price_data: {
            currency: 'inr',
            product_data: {
              name: 'SpeakWise AI Pro',
              description: 'Unlimited practice time and advanced features',
            },
            recurring: {
              interval: 'month',
            },
            unit_amount: 49900, // ₹499 in paise
          },
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with subscription
      await storage.updateUserSubscription(userId, 'pro', customerId, subscription.id);

      const paymentIntent = (subscription.latest_invoice as any)?.payment_intent;

      res.json({
        subscriptionId: subscription.id,
        clientSecret: paymentIntent?.client_secret,
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Error creating subscription: " + error.message });
    }
  });

  // ===== WebSocket Setup =====
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/api/ws' });

  // Store room participants
  const roomParticipants = new Map<string, Map<string, { ws: WebSocket; name: string; userId: string }>>();

  wss.on('connection', (ws: WebSocket, req) => {
    let sessionId: string | null = null;
    let roomId: string | null = null;
    let userId: string | null = null;

    // Parse URL parameters
    const url = new URL(req.url!, `http://${req.headers.host}`);
    sessionId = url.searchParams.get('sessionId');
    roomId = url.searchParams.get('roomId');

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());

        if (data.type === 'join' && data.roomId && data.userId && data.name) {
          roomId = data.roomId;
          userId = data.userId;

          // Initialize room if it doesn't exist
          if (!roomParticipants.has(roomId)) {
            roomParticipants.set(roomId, new Map());
          }

          // Add participant to room
          roomParticipants.get(roomId)!.set(userId, {
            ws,
            name: data.name,
            userId: data.userId,
          });

          // Broadcast updated participant list to all in room
          const participants = Array.from(roomParticipants.get(roomId)!.values()).map(p => ({
            userId: p.userId,
            name: p.name,
            isSpeaking: false,
          }));

          roomParticipants.get(roomId)!.forEach(participant => {
            participant.ws.send(JSON.stringify({
              type: 'participants',
              participants,
            }));
          });
        } else if (data.type === 'speaking' && roomId && data.userId) {
          // Broadcast speaking status to all participants in room
          if (roomParticipants.has(roomId)) {
            roomParticipants.get(roomId)!.forEach(participant => {
              participant.ws.send(JSON.stringify({
                type: 'speaking',
                userId: data.userId,
                isSpeaking: data.isSpeaking,
              }));
            });
          }
        } else if (data.type === 'join' && data.sessionId) {
          // Solo practice session
          sessionId = data.sessionId;
          
          if (!wsClients.has(sessionId)) {
            wsClients.set(sessionId, new Set());
          }
          
          wsClients.get(sessionId)!.add(ws);
          
          ws.send(JSON.stringify({ type: 'joined', sessionId }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Clean up solo practice session
      if (sessionId && wsClients.has(sessionId)) {
        wsClients.get(sessionId)!.delete(ws);
        
        if (wsClients.get(sessionId)!.size === 0) {
          wsClients.delete(sessionId);
        }
      }

      // Clean up room participant
      if (roomId && userId && roomParticipants.has(roomId)) {
        roomParticipants.get(roomId)!.delete(userId);

        // Broadcast updated participant list
        if (roomParticipants.get(roomId)!.size > 0) {
          const participants = Array.from(roomParticipants.get(roomId)!.values()).map(p => ({
            userId: p.userId,
            name: p.name,
            isSpeaking: false,
          }));

          roomParticipants.get(roomId)!.forEach(participant => {
            participant.ws.send(JSON.stringify({
              type: 'participants',
              participants,
            }));
          });
        } else {
          // Remove empty room
          roomParticipants.delete(roomId);
        }
      }
    });
  });

  return httpServer;
}
