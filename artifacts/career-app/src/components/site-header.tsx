import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Compass, LayoutDashboard, LogIn, LogOut, UserPlus } from "lucide-react";

/**
 * Top navigation bar shown on every page.
 *  - Logo + product name link to home.
 *  - Dashboard link only shown when logged in.
 *  - When logged out: Sign up (primary) + Log in (ghost) — sign up first.
 *  - When logged in: avatar + Log out.
 */
export function SiteHeader() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">PathFinder</span>
        </Link>

        <nav className="flex items-center gap-2">
          {isAuthenticated && (
            <Link href="/dashboard">
              <Button
                variant={location === "/dashboard" ? "secondary" : "ghost"}
                size="sm"
                data-testid="link-dashboard"
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          )}

          {isLoading ? (
            <div className="h-8 w-20 rounded-md bg-muted animate-pulse" />
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                {user.profileImageUrl ? (
                  <AvatarImage src={user.profileImageUrl} alt={user.firstName ?? "User"} />
                ) : null}
                <AvatarFallback className="text-xs">
                  {(user.firstName?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void logout()}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/signup">
                <Button size="sm" data-testid="button-signup">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign up
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" variant="ghost" data-testid="button-login">
                  <LogIn className="w-4 h-4 mr-2" />
                  Log in
                </Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
