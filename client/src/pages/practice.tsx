import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, MicOff, Square, ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface TranscriptWithCorrection {
  id: string;
  originalText: string;
  correctedText?: string;
  professionalText?: string;
  timestamp: string;
  grammarIssues?: Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation: string;
  }>;
}

export default function Practice() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptWithCorrection[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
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

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sessions", {
        type: "solo",
      });
      return res.json();
    },
    onSuccess: (data) => {
      setSessionId(data.id);
      connectWebSocket(data.id);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to start session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId) return;
      const res = await apiRequest("POST", `/api/sessions/${sessionId}/end`, {
        duration: elapsedTime,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Session Completed",
        description: "Your practice session has been saved successfully.",
      });
      navigate("/analytics");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to end session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const connectWebSocket = (sessionId: string) => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "join", sessionId, userId: user?.id }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "correction") {
        setTranscripts((prev) => [...prev, {
          id: data.transcriptId,
          originalText: data.originalText,
          correctedText: data.correctedText,
          professionalText: data.professionalText,
          timestamp: new Date().toISOString(),
          grammarIssues: data.grammarIssues,
        }]);
      }
    };

    wsRef.current = ws;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await sendAudioToServer(audioBlob);
        audioChunksRef.current = [];
      };

      // Create session first
      await createSessionMutation.mutateAsync();
      
      mediaRecorder.start();
      setIsRecording(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      toast({
        title: "Recording Started",
        description: "Speak naturally and we'll provide real-time feedback.",
      });
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Please allow microphone access to use this feature.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      if (wsRef.current) {
        wsRef.current.close();
      }
    }
  };

  const sendAudioToServer = async (audioBlob: Blob) => {
    if (!sessionId) return;

    const formData = new FormData();
    formData.append("audio", audioBlob);
    formData.append("sessionId", sessionId);

    try {
      await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
    } catch (error) {
      console.error("Error sending audio:", error);
    }
  };

  const handleEndSession = () => {
    stopRecording();
    endSessionMutation.mutate();
  };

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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold">Solo Practice</h1>
              <p className="text-sm text-muted-foreground">Time: {formatTime(elapsedTime)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {sessionId && (
              <Button 
                variant="destructive" 
                onClick={handleEndSession}
                disabled={endSessionMutation.isPending}
                data-testid="button-end-session"
              >
                {endSessionMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Ending...
                  </>
                ) : (
                  <>
                    <Square className="h-4 w-4 mr-2" />
                    End Session
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Recording Controls */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Voice Recording</CardTitle>
                <CardDescription>
                  Click the microphone button to start speaking. We'll transcribe and analyze your speech in real-time.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="relative mb-8">
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center ${
                    isRecording 
                      ? 'bg-destructive animate-pulse' 
                      : 'bg-primary hover-elevate active-elevate-2'
                  }`}>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-full h-full rounded-full"
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={createSessionMutation.isPending}
                      data-testid="button-record"
                    >
                      {createSessionMutation.isPending ? (
                        <Loader2 className="h-12 w-12 text-primary-foreground animate-spin" />
                      ) : isRecording ? (
                        <MicOff className="h-12 w-12 text-destructive-foreground" />
                      ) : (
                        <Mic className="h-12 w-12 text-primary-foreground" />
                      )}
                    </Button>
                  </div>
                  {isRecording && (
                    <div className="absolute -inset-4 border-4 border-destructive rounded-full animate-ping opacity-20"></div>
                  )}
                </div>
                <p className="text-center text-sm text-muted-foreground max-w-md">
                  {isRecording 
                    ? "Recording... Speak clearly and naturally. Your speech is being analyzed in real-time."
                    : "Click the microphone to start your practice session. We'll provide instant feedback as you speak."
                  }
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Corrections Display */}
          <div>
            <Card className="h-[600px] flex flex-col">
              <CardHeader>
                <CardTitle>Real-Time Corrections</CardTitle>
                <CardDescription>
                  Your speech and AI feedback will appear here
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto space-y-4">
                {transcripts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Mic className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Start recording to see your transcriptions and corrections
                    </p>
                  </div>
                ) : (
                  transcripts.map((transcript) => (
                    <div key={transcript.id} className="p-4 rounded-xl bg-muted/50 space-y-3">
                      <div className="space-y-2">
                        <p className="text-sm font-mono text-muted-foreground line-through">
                          {transcript.originalText}
                        </p>
                        {transcript.correctedText && (
                          <p className="text-sm font-medium">
                            ✓ {transcript.correctedText}
                          </p>
                        )}
                        {transcript.professionalText && (
                          <p className="text-sm text-primary">
                            💎 {transcript.professionalText}
                          </p>
                        )}
                      </div>
                      {transcript.grammarIssues && transcript.grammarIssues.length > 0 && (
                        <div className="pt-2 border-t space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Issues Found:</p>
                          {transcript.grammarIssues.map((issue, idx) => (
                            <p key={idx} className="text-xs text-muted-foreground">
                              • {issue.type}: "{issue.original}" → "{issue.suggestion}"
                            </p>
                          ))}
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
