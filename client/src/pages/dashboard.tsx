import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Users, TrendingUp, Crown, Clock, Target, Award } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { PracticeSession, SessionReport } from "@shared/schema";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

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

  const { data: recentSessions = [] } = useQuery<PracticeSession[]>({
    queryKey: ["/api/sessions/recent"],
    enabled: isAuthenticated,
  });

  const { data: stats } = useQuery<{
    totalSessions: number;
    totalMinutes: number;
    averageFluency: number;
    monthlyMinutesUsed: number;
    monthlyMinutesLimit: number;
  }>({
    queryKey: ["/api/stats"],
    enabled: isAuthenticated,
  });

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

  const subscriptionTier = user?.subscriptionTier || "free";
  const minutesUsed = stats?.monthlyMinutesUsed || 0;
  const minutesLimit = stats?.monthlyMinutesLimit || 20;
  const usagePercent = (minutesUsed / minutesLimit) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
              <Mic className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">SpeakWise AI</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/analytics">
              <Button variant="ghost" size="sm" data-testid="button-analytics">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analytics
              </Button>
            </Link>
            {subscriptionTier === "free" && (
              <Link href="/subscribe">
                <Button size="sm" data-testid="button-upgrade">
                  <Crown className="h-4 w-4 mr-2" />
                  Upgrade
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" asChild data-testid="button-logout">
              <a href="/api/logout">Log Out</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8 md:py-12">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold mb-2" data-testid="text-welcome">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
          </h1>
          <p className="text-muted-foreground">
            Ready to practice and improve your English speaking skills?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-sessions">{stats?.totalSessions || 0}</div>
              <p className="text-xs text-muted-foreground">Practice sessions completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Minutes Practiced</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-minutes">{stats?.totalMinutes || 0}</div>
              <p className="text-xs text-muted-foreground">All time practice time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Fluency</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-avg-fluency">
                {stats?.averageFluency ? stats.averageFluency.toFixed(1) : '0.0'}/10
              </div>
              <p className="text-xs text-muted-foreground">Your fluency score</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plan</CardTitle>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize" data-testid="text-subscription-tier">{subscriptionTier}</div>
              <p className="text-xs text-muted-foreground">Subscription tier</p>
            </CardContent>
          </Card>
        </div>

        {/* Usage Warning for Free Tier */}
        {subscriptionTier === "free" && usagePercent >= 75 && (
          <Card className="mb-8 border-primary/50 bg-primary/5">
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex-1">
                <h3 className="font-semibold mb-2">You've used {minutesUsed} of {minutesLimit} minutes this month</h3>
                <Progress value={usagePercent} className="mb-2" />
                <p className="text-sm text-muted-foreground">
                  {usagePercent >= 100 
                    ? "You've reached your free quota. Upgrade to Pro for unlimited practice."
                    : "Upgrade to Pro for unlimited practice time and advanced features."
                  }
                </p>
              </div>
              <Link href="/subscribe">
                <Button className="ml-6" data-testid="button-upgrade-from-warning">
                  Upgrade to Pro
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 mb-12">
          <Card className="hover-elevate cursor-pointer" data-testid="card-solo-practice">
            <Link href="/practice">
              <CardHeader className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Mic className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl mb-2">Start Solo Practice</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    Practice speaking on your own and get instant AI feedback on grammar, vocabulary, and fluency.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" data-testid="button-start-solo">
                  <Mic className="h-4 w-4 mr-2" />
                  Start Practice
                </Button>
              </CardContent>
            </Link>
          </Card>

          <Card className="hover-elevate cursor-pointer" data-testid="card-meeting-room">
            <Link href="/meeting">
              <CardHeader className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl mb-2">Create Meeting Room</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    Practice with friends or team members. Each person gets individual AI feedback.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline" data-testid="button-create-meeting">
                  <Users className="h-4 w-4 mr-2" />
                  Create Room
                </Button>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* Recent Sessions */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Recent Sessions</h2>
            <Link href="/analytics">
              <Button variant="ghost" size="sm" data-testid="button-view-all">
                View All
              </Button>
            </Link>
          </div>

          {recentSessions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Mic className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No practice sessions yet</h3>
                <p className="text-muted-foreground text-center mb-6">
                  Start your first practice session to see your progress here
                </p>
                <Link href="/practice">
                  <Button data-testid="button-first-practice">Start Practicing</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {recentSessions.slice(0, 5).map((session) => (
                <Card key={session.id} className="hover-elevate">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        {session.type === 'solo' ? (
                          <Mic className="h-5 w-5 text-primary" />
                        ) : (
                          <Users className="h-5 w-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold capitalize">{session.type} Practice</h3>
                        <p className="text-sm text-muted-foreground">
                          {Math.floor(session.duration / 60)} min {session.duration % 60} sec
                          {session.fluencyScore && ` • Fluency: ${session.fluencyScore.toFixed(1)}/10`}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(session.startedAt!).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
