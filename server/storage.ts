import {
  users,
  practiceSessions,
  transcripts,
  corrections,
  sessionReports,
  type User,
  type UpsertUser,
  type PracticeSession,
  type InsertPracticeSession,
  type Transcript,
  type InsertTranscript,
  type Correction,
  type InsertCorrection,
  type SessionReport,
  type InsertSessionReport,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserSubscription(id: string, tier: string, stripeCustomerId?: string, stripeSubscriptionId?: string): Promise<User>;
  updateMonthlyUsage(id: string, minutes: number): Promise<User>;
  resetMonthlyUsageIfNeeded(id: string): Promise<User>;
  
  // Session operations
  createSession(session: InsertPracticeSession): Promise<PracticeSession>;
  getSession(id: string): Promise<PracticeSession | undefined>;
  getUserSessions(userId: string, limit?: number): Promise<PracticeSession[]>;
  updateSession(id: string, data: Partial<PracticeSession>): Promise<PracticeSession>;
  
  // Transcript operations
  createTranscript(transcript: InsertTranscript): Promise<Transcript>;
  getSessionTranscripts(sessionId: string): Promise<Transcript[]>;
  
  // Correction operations
  createCorrection(correction: InsertCorrection): Promise<Correction>;
  getTranscriptCorrection(transcriptId: string): Promise<Correction | undefined>;
  
  // Session report operations
  createSessionReport(report: InsertSessionReport): Promise<SessionReport>;
  getSessionReport(sessionId: string): Promise<SessionReport | undefined>;
  getUserReports(userId: string): Promise<SessionReport[]>;
  
  // Analytics operations
  getUserStats(userId: string): Promise<{
    totalSessions: number;
    totalMinutes: number;
    averageFluency: number;
    averageGrammarAccuracy: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserSubscription(
    id: string, 
    tier: string, 
    stripeCustomerId?: string, 
    stripeSubscriptionId?: string
  ): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        subscriptionTier: tier,
        stripeCustomerId: stripeCustomerId || sql`${users.stripeCustomerId}`,
        stripeSubscriptionId: stripeSubscriptionId || sql`${users.stripeSubscriptionId}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateMonthlyUsage(id: string, minutes: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        monthlyMinutesUsed: sql`${users.monthlyMinutesUsed} + ${minutes}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async resetMonthlyUsageIfNeeded(id: string): Promise<User> {
    const user = await this.getUser(id);
    if (!user) throw new Error("User not found");

    const now = new Date();
    const lastReset = user.lastResetDate ? new Date(user.lastResetDate) : null;
    
    // Reset if it's a new month
    if (!lastReset || lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
      const [updated] = await db
        .update(users)
        .set({
          monthlyMinutesUsed: 0,
          lastResetDate: now,
          updatedAt: now,
        })
        .where(eq(users.id, id))
        .returning();
      return updated;
    }

    return user;
  }

  // Session operations
  async createSession(session: InsertPracticeSession): Promise<PracticeSession> {
    const [created] = await db
      .insert(practiceSessions)
      .values(session)
      .returning();
    return created;
  }

  async getSession(id: string): Promise<PracticeSession | undefined> {
    const [session] = await db
      .select()
      .from(practiceSessions)
      .where(eq(practiceSessions.id, id));
    return session;
  }

  async getUserSessions(userId: string, limit: number = 50): Promise<PracticeSession[]> {
    return await db
      .select()
      .from(practiceSessions)
      .where(eq(practiceSessions.userId, userId))
      .orderBy(desc(practiceSessions.startedAt))
      .limit(limit);
  }

  async updateSession(id: string, data: Partial<PracticeSession>): Promise<PracticeSession> {
    const [updated] = await db
      .update(practiceSessions)
      .set(data)
      .where(eq(practiceSessions.id, id))
      .returning();
    return updated;
  }

  // Transcript operations
  async createTranscript(transcript: InsertTranscript): Promise<Transcript> {
    const [created] = await db
      .insert(transcripts)
      .values(transcript)
      .returning();
    return created;
  }

  async getSessionTranscripts(sessionId: string): Promise<Transcript[]> {
    return await db
      .select()
      .from(transcripts)
      .where(eq(transcripts.sessionId, sessionId))
      .orderBy(transcripts.timestamp);
  }

  // Correction operations
  async createCorrection(correction: InsertCorrection): Promise<Correction> {
    const [created] = await db
      .insert(corrections)
      .values(correction)
      .returning();
    return created;
  }

  async getTranscriptCorrection(transcriptId: string): Promise<Correction | undefined> {
    const [correction] = await db
      .select()
      .from(corrections)
      .where(eq(corrections.transcriptId, transcriptId));
    return correction;
  }

  // Session report operations
  async createSessionReport(report: InsertSessionReport): Promise<SessionReport> {
    const [created] = await db
      .insert(sessionReports)
      .values(report)
      .returning();
    return created;
  }

  async getSessionReport(sessionId: string): Promise<SessionReport | undefined> {
    const [report] = await db
      .select()
      .from(sessionReports)
      .where(eq(sessionReports.sessionId, sessionId));
    return report;
  }

  async getUserReports(userId: string): Promise<SessionReport[]> {
    return await db
      .select()
      .from(sessionReports)
      .where(eq(sessionReports.userId, userId))
      .orderBy(desc(sessionReports.createdAt));
  }

  // Analytics operations
  async getUserStats(userId: string): Promise<{
    totalSessions: number;
    totalMinutes: number;
    averageFluency: number;
    averageGrammarAccuracy: number;
  }> {
    const sessions = await this.getUserSessions(userId);
    const reports = await this.getUserReports(userId);

    const totalSessions = sessions.length;
    const totalMinutes = sessions.reduce((sum, s) => sum + Math.floor(s.duration / 60), 0);
    const averageFluency = reports.length > 0
      ? reports.reduce((sum, r) => sum + r.fluencyScore, 0) / reports.length
      : 0;
    const averageGrammarAccuracy = reports.length > 0
      ? reports.reduce((sum, r) => sum + r.grammarAccuracy, 0) / reports.length
      : 0;

    return {
      totalSessions,
      totalMinutes,
      averageFluency,
      averageGrammarAccuracy,
    };
  }
}

export const storage = new DatabaseStorage();
