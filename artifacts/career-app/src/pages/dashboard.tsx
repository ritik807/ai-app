import { useListRecommendationHistory, getListRecommendationHistoryQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Loader2,
  History,
  TrendingUp,
  Target,
  LogIn,
  UserPlus,
} from "lucide-react";
import { Link } from "wouter";

/**
 * Dashboard page.
 *
 * Shows a logged-in user's saved recommendation history. The most recent run's
 * top recommendations are highlighted at the top with a big match-percent
 * progress bar; below that is a chronological list of every run with the
 * inputs they used and the top-3 careers each produced.
 */
export default function Dashboard() {
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const { data: history, isLoading: historyLoading } = useListRecommendationHistory({
    query: {
      queryKey: getListRecommendationHistoryQueryKey(),
      enabled: isAuthenticated,
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5 text-primary" />
              Your Dashboard
            </CardTitle>
            <CardDescription>
              Create an account first, then log in to save your recommendations
              and track your progress over time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/signup">
              <Button className="w-full" data-testid="button-signup-cta">
                <UserPlus className="w-4 h-4 mr-2" />
                Sign up to continue
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="ghost"
                className="w-full"
                data-testid="button-login-cta"
              >
                <LogIn className="w-4 h-4 mr-2" />
                I already have an account — Log in
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const items = history ?? [];
  const latest = items[0];

  return (
    <div className="min-h-screen bg-background">
      <main className="container max-w-5xl mx-auto px-4 py-12 space-y-10">
        {/* Header */}
        <section className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-xs uppercase tracking-wider font-semibold">
              Dashboard
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="text-muted-foreground">
            Your saved recommendations and skill match progress.
          </p>
        </section>

        {historyLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center space-y-4">
              <History className="w-10 h-10 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">No recommendations yet</h3>
                <p className="text-sm text-muted-foreground">
                  Run your first recommendation to see it here.
                </p>
              </div>
              <Link href="/">
                <Button data-testid="button-go-home">Get started</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Top recommended careers from most recent run */}
            {latest && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <h2 className="text-xl font-semibold">Top recommended careers</h2>
                  <span className="text-xs text-muted-foreground">
                    from your latest run
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {latest.results.recommendations.map((rec) => (
                    <Card
                      key={rec.career.id}
                      className="border-primary/10"
                      data-testid={`card-top-${rec.career.id}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-base leading-tight">
                            {rec.career.name}
                          </CardTitle>
                          <span className="text-2xl font-bold text-primary">
                            {rec.scorePercent}%
                          </span>
                        </div>
                        <Progress value={rec.scorePercent} className="h-2 mt-2" />
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-xs text-muted-foreground italic">
                          {rec.explanation}
                        </p>
                        {rec.missingSkills.length > 0 && (
                          <div className="pt-1">
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                              Next to learn
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {rec.missingSkills.slice(0, 4).map((s) => (
                                <Badge
                                  key={s}
                                  variant="outline"
                                  className="text-[10px] border-amber-200 text-amber-800 bg-amber-50"
                                >
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Full history */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-primary" />
                <h2 className="text-xl font-semibold">History</h2>
                <span className="text-xs text-muted-foreground">
                  {items.length} run{items.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const date = new Date(item.createdAt);
                  return (
                    <Card key={item.id} data-testid={`card-history-${item.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start gap-4 flex-wrap">
                          <div>
                            <CardTitle className="text-sm font-medium">
                              {date.toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                              <span className="text-muted-foreground font-normal ml-2">
                                {date.toLocaleTimeString(undefined, {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </span>
                            </CardTitle>
                            {item.rawInput && (
                              <CardDescription className="italic mt-1 line-clamp-2">
                                "{item.rawInput}"
                              </CardDescription>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 max-w-md justify-end">
                            {item.skills.slice(0, 5).map((s) => (
                              <Badge key={s} variant="secondary" className="text-[10px]">
                                {s}
                              </Badge>
                            ))}
                            {item.skills.length > 5 && (
                              <Badge variant="secondary" className="text-[10px] opacity-60">
                                +{item.skills.length - 5}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {item.results.recommendations.map((rec) => (
                            <div
                              key={rec.career.id}
                              className="flex items-center gap-3"
                            >
                              <Target className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                              <span className="text-sm font-medium w-44 flex-shrink-0 truncate">
                                {rec.career.name}
                              </span>
                              <Progress
                                value={rec.scorePercent}
                                className="h-2 flex-1"
                              />
                              <span className="text-xs font-semibold text-primary w-10 text-right">
                                {rec.scorePercent}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
