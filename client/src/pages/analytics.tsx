import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, TrendingUp, Award, Target, Calendar } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { PracticeSession, SessionReport } from "@shared/schema";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Analytics() {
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

  const { data: sessions = [] } = useQuery<(PracticeSession & { report?: SessionReport })[]>({
    queryKey: ["/api/sessions"],
    enabled: isAuthenticated,
  });

  const { data: aggregateStats } = useQuery<{
    totalSessions: number;
    totalMinutes: number;
    averageFluency: number;
    averageGrammarAccuracy: number;
    topMistakes: Array<{ type: string; count: number }>;
    improvementTrend: Array<{ date: string; fluency: number; grammar: number }>;
  }>({
    queryKey: ["/api/analytics/aggregate"],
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

  const improvementData = aggregateStats?.improvementTrend || [];
  const topMistakes = aggregateStats?.topMistakes || [];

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
            <h1 className="text-xl font-semibold">Analytics & Progress</h1>
          </div>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8 md:py-12">
        {/* Overall Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-sessions">
                {aggregateStats?.totalSessions || 0}
              </div>
              <p className="text-xs text-muted-foreground">Practice sessions completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Minutes</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-minutes">
                {aggregateStats?.totalMinutes || 0}
              </div>
              <p className="text-xs text-muted-foreground">Time spent practicing</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Fluency</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-avg-fluency">
                {aggregateStats?.averageFluency ? aggregateStats.averageFluency.toFixed(1) : '0.0'}/10
              </div>
              <p className="text-xs text-muted-foreground">Overall fluency score</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Grammar Accuracy</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-grammar-accuracy">
                {aggregateStats?.averageGrammarAccuracy ? `${aggregateStats.averageGrammarAccuracy.toFixed(1)}%` : '0%'}
              </div>
              <p className="text-xs text-muted-foreground">Correct grammar usage</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-8 lg:grid-cols-2 mb-8">
          {/* Improvement Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Improvement Trend</CardTitle>
              <CardDescription>Your fluency and grammar scores over time</CardDescription>
            </CardHeader>
            <CardContent>
              {improvementData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={improvementData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="fluency" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      name="Fluency"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="grammar" 
                      stroke="hsl(var(--chart-2))" 
                      strokeWidth={2}
                      name="Grammar"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  Complete more sessions to see your improvement trend
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Mistakes */}
          <Card>
            <CardHeader>
              <CardTitle>Common Mistakes</CardTitle>
              <CardDescription>Grammar issues you encounter most often</CardDescription>
            </CardHeader>
            <CardContent>
              {topMistakes.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topMistakes.slice(0, 5)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  Complete more sessions to see common mistakes
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Session History */}
        <Card>
          <CardHeader>
            <CardTitle>Session History</CardTitle>
            <CardDescription>All your practice sessions with detailed reports</CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Award className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No sessions yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start practicing to build your session history
                </p>
                <Link href="/practice">
                  <Button data-testid="button-start-practice">Start Practice</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {sessions.map((session) => (
                  <div 
                    key={session.id} 
                    className="p-6 rounded-xl border bg-card hover-elevate"
                    data-testid={`session-${session.id}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold capitalize text-lg mb-1">
                          {session.type} Practice Session
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(session.startedAt!).toLocaleDateString()} • {Math.floor(session.duration / 60)} min {session.duration % 60} sec
                        </p>
                      </div>
                      {session.fluencyScore && (
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">
                            {session.fluencyScore.toFixed(1)}/10
                          </div>
                          <p className="text-xs text-muted-foreground">Fluency Score</p>
                        </div>
                      )}
                    </div>

                    {session.report && (
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Grammar Accuracy</h4>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full" 
                                style={{ width: `${session.report.grammarAccuracy}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{session.report.grammarAccuracy.toFixed(1)}%</span>
                          </div>
                        </div>

                        {session.report.topMistakes && session.report.topMistakes.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-medium">Top Mistakes</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {session.report.topMistakes.slice(0, 3).map((mistake, idx) => (
                                <li key={idx}>• {mistake.type} ({mistake.count}x)</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
