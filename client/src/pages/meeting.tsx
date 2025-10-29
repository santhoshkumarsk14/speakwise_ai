import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Users, Copy, Check } from "lucide-react";
import { Link } from "wouter";

export default function Meeting() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [roomId, setRoomId] = useState("");
  const [copied, setCopied] = useState(false);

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

  const generateRoomId = () => {
    const id = Math.random().toString(36).substring(2, 10).toUpperCase();
    setRoomId(id);
  };

  const copyRoomLink = () => {
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast({
      title: "Link Copied",
      description: "Meeting room link copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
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
            <h1 className="text-xl font-semibold">Meeting Room</h1>
          </div>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold mb-4">
              Create a Meeting Room
            </h1>
            <p className="text-lg text-muted-foreground">
              Practice English with your team or friends. Each participant gets individual AI feedback.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Room Setup</CardTitle>
              <CardDescription>
                Generate a room ID and share the link with participants
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!roomId ? (
                <div className="text-center py-8">
                  <Button 
                    size="lg" 
                    onClick={generateRoomId}
                    data-testid="button-generate-room"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Generate Room ID
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="room-id">Room ID</Label>
                    <div className="flex gap-2">
                      <Input
                        id="room-id"
                        value={roomId}
                        readOnly
                        className="font-mono text-lg"
                        data-testid="input-room-id"
                      />
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={copyRoomLink}
                        data-testid="button-copy-link"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-primary" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                    <p className="text-sm font-medium">Share this link with participants:</p>
                    <p className="text-sm font-mono text-muted-foreground break-all">
                      {window.location.origin}/room/{roomId}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold">How it works:</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-primary font-bold mt-0.5">1.</span>
                        <span>Share the room link with up to 10 participants</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary font-bold mt-0.5">2.</span>
                        <span>Each person speaks and receives individual AI corrections</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary font-bold mt-0.5">3.</span>
                        <span>After the session, everyone gets their own detailed report</span>
                      </li>
                    </ul>
                  </div>

                  <Link href={`/room/${roomId}`}>
                    <Button className="w-full" data-testid="button-join-room">
                      Join Room
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mt-6 border-primary/50 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Pro Feature</h3>
                  <p className="text-sm text-muted-foreground">
                    Meeting rooms are available for Pro and Team subscribers. Free users can only use solo practice mode.
                  </p>
                  {user?.subscriptionTier === "free" && (
                    <Link href="/subscribe">
                      <Button variant="outline" size="sm" className="mt-4" data-testid="button-upgrade-for-meetings">
                        Upgrade to Pro
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
