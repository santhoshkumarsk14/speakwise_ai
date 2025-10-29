import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Users, LogOut, Copy, Check } from "lucide-react";
import { useRoute, Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { PracticeSession } from "@shared/schema";

interface Participant {
  userId: string;
  name: string;
  isSpeaking: boolean;
}

interface Correction {
  transcriptId: string;
  correctedText: string;
  professionalText?: string;
  grammarIssues?: Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation: string;
  }>;
  vocabularySuggestions?: Array<{
    original: string;
    suggestion: string;
    context: string;
  }>;
}

export default function Room() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, params] = useRoute("/room/:roomId");
  const roomId = params?.roomId || "";

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [copied, setCopied] = useState(false);
  const [joined, setJoined] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const joinRoom = async () => {
    if (!user) return;

    try {
      const response = await apiRequest("POST", "/api/sessions", {
        type: "meeting",
        roomId,
      });
      const session: PracticeSession = await response.json();

      setSessionId(session.id);
      setJoined(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      // Connect to WebSocket for real-time updates
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/ws?sessionId=${session.id}&roomId=${roomId}`;
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        ws.send(JSON.stringify({
          type: 'join',
          roomId,
          userId: user.id,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'Anonymous',
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'participants') {
          setParticipants(data.participants);
        } else if (data.type === 'correction') {
          setCorrections(prev => [...prev, data.correction]);
        } else if (data.type === 'speaking') {
          setParticipants(prev => 
            prev.map(p => 
              p.userId === data.userId 
                ? { ...p, isSpeaking: data.isSpeaking }
                : p
            )
          );
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to the meeting room",
          variant: "destructive",
        });
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
      };

      toast({
        title: "Joined Room",
        description: `You've joined room ${roomId}`,
      });
    } catch (error: any) {
      console.error('Failed to join room:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to join the meeting room",
        variant: "destructive",
      });
    }
  };

  const leaveRoom = async () => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (sessionId) {
      try {
        await apiRequest("POST", `/api/sessions/${sessionId}/end`, {
          duration: elapsedTime,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/sessions/recent'] });
        queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      } catch (error) {
        console.error('Failed to end session:', error);
      }
    }

    window.location.href = "/";
  };

  const startRecording = async () => {
    if (!user || !sessionId) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Send audio to server for transcription and correction
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        formData.append('sessionId', sessionId);
        formData.append('roomId', roomId);

        try {
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
            credentials: 'include',
          });

          if (!response.ok) {
            throw new Error('Failed to transcribe audio');
          }

          // Corrections will come through WebSocket
        } catch (error) {
          console.error('Transcription error:', error);
          toast({
            title: "Error",
            description: "Failed to process your speech",
            variant: "destructive",
          });
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Notify other participants that you're speaking
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'speaking',
          userId: user.id,
          isSpeaking: true,
        }));
      }
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast({
        title: "Microphone Error",
        description: "Could not access your microphone",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Notify other participants that you stopped speaking
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && user) {
        wsRef.current.send(JSON.stringify({
          type: 'speaking',
          userId: user.id,
          isSpeaking: false,
        }));
      }
    }
  };

  const copyRoomLink = () => {
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast({
      title: "Link Copied",
      description: "Room link copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (!joined) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Join Meeting Room</CardTitle>
            <CardDescription>
              Room ID: <span className="font-mono font-semibold">{roomId}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground space-y-2">
              <p>You're about to join a collaborative English practice session.</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Practice speaking with other participants</li>
                <li>Get individual AI-powered corrections</li>
                <li>Receive detailed analytics after the session</li>
              </ul>
            </div>
            <div className="flex gap-2">
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full" data-testid="button-back-to-dashboard">
                  Back
                </Button>
              </Link>
              <Button 
                className="flex-1" 
                onClick={joinRoom}
                data-testid="button-join-room-confirm"
              >
                Join Room
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-mono font-semibold">{roomId}</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={copyRoomLink}
              data-testid="button-copy-room-link"
            >
              {copied ? (
                <Check className="h-4 w-4 text-primary" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <Button 
            variant="outline" 
            onClick={leaveRoom}
            data-testid="button-leave-room"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Leave Room
          </Button>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1fr_400px] gap-6">
          {/* Main Content */}
          <div className="space-y-6">
            {/* Participants */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Participants ({participants.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {participants.map((participant) => (
                    <div
                      key={participant.userId}
                      className="p-3 rounded-lg border bg-card hover-elevate"
                      data-testid={`participant-${participant.userId}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${participant.isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-muted'}`} />
                        <span className="text-sm font-medium truncate">{participant.name}</span>
                      </div>
                      {participant.userId === user?.id && (
                        <Badge variant="secondary" className="mt-2">You</Badge>
                      )}
                    </div>
                  ))}
                  {participants.length === 0 && (
                    <div className="col-span-full text-center py-8 text-muted-foreground">
                      Waiting for participants to join...
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recording Controls */}
            <Card>
              <CardHeader>
                <CardTitle>Voice Recording</CardTitle>
                <CardDescription>
                  {isRecording 
                    ? "Recording your speech... Click stop when you're done" 
                    : "Click the microphone to start speaking"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                      : 'bg-primary hover:bg-primary/90'
                  }`}
                  data-testid="button-toggle-recording"
                >
                  {isRecording ? (
                    <MicOff className="h-10 w-10 text-white" />
                  ) : (
                    <Mic className="h-10 w-10 text-white" />
                  )}
                </button>
                <p className="text-sm text-muted-foreground text-center">
                  {isRecording 
                    ? "Your audio is being recorded and will be analyzed by AI" 
                    : "Press and hold to record your speech"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Corrections Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Corrections</CardTitle>
                <CardDescription>
                  Real-time AI feedback on your speech
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                {corrections.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Start speaking to see AI corrections</p>
                  </div>
                ) : (
                  corrections.map((correction, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border bg-card space-y-3"
                      data-testid={`correction-${index}`}
                    >
                      {correction.grammarIssues && correction.grammarIssues.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-destructive">Grammar Issues</h4>
                          {correction.grammarIssues.map((issue, i) => (
                            <div key={i} className="text-sm space-y-1">
                              <div className="flex items-start gap-2">
                                <Badge variant="outline" className="text-xs">{issue.type}</Badge>
                                <div className="flex-1 space-y-1">
                                  <p className="line-through text-muted-foreground">{issue.original}</p>
                                  <p className="text-green-600 dark:text-green-400">{issue.suggestion}</p>
                                  <p className="text-xs text-muted-foreground">{issue.explanation}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {correction.vocabularySuggestions && correction.vocabularySuggestions.length > 0 && (
                        <div className="space-y-2 pt-2 border-t">
                          <h4 className="text-sm font-semibold text-primary">Vocabulary</h4>
                          {correction.vocabularySuggestions.map((vocab, i) => (
                            <div key={i} className="text-sm space-y-1">
                              <div className="flex gap-2">
                                <span className="text-muted-foreground">{vocab.original}</span>
                                <span>→</span>
                                <span className="font-semibold text-primary">{vocab.suggestion}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{vocab.context}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {correction.professionalText && (
                        <div className="space-y-2 pt-2 border-t">
                          <h4 className="text-sm font-semibold">Professional Version</h4>
                          <p className="text-sm italic text-muted-foreground">"{correction.professionalText}"</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
