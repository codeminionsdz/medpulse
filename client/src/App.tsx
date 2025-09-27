import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-sidebar";
import { AdminLogin } from "@/components/admin-login";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

// Import pages
import StudentDashboard from "@/pages/student-dashboard";
import StudentQuizzes from "@/pages/student-quizzes";
import StudentExams from "@/pages/student-exams";
import StudentFavorites from "@/pages/student-favorites";
import StudentSubscriptions from "@/pages/student-subscriptions";
import QuizTaking from "@/pages/quiz-taking";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminYears from "@/pages/admin-years";
import AdminModules from "@/pages/admin-modules";
import AdminQuizzes from "@/pages/admin-quizzes";
import AdminExams from "@/pages/admin-exams";
import AdminSubscriptions from "@/pages/admin-subscriptions";
import AdminPayments from "@/pages/admin-payments";
import NotFound from "@/pages/not-found";
import Auth from "@/pages/Auth";

function Router({ user }: { user: any }) {
  if (!user) {
    return (
      <Switch>
        <Route path="/admin/*" component={AdminPanel} />
        <Route path="/auth" component={Auth} />
        <Route path="*" component={Auth} />
      </Switch>
    );
  }

  return (
    <Switch>
      {/* Student Routes */}
      <Route path="/" component={StudentDashboard} />
      <Route path="/quizzes" component={StudentQuizzes} />
      <Route path="/exams" component={StudentExams} />
      <Route path="/favorites" component={StudentFavorites} />
      <Route path="/subscriptions" component={StudentSubscriptions} />
      <Route path="/quiz/:id" component={QuizTaking} />

      {/* Admin Routes - All under AdminPanel */}
      <Route path="/admin/*" component={AdminPanel} />

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    const savedAuth = localStorage.getItem('adminAuthenticated');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleAdminLogin = (password: string) => {
    if (password === "medpulsecoming") {
      setIsAuthenticated(true);
      setLoginError("");
      localStorage.setItem('adminAuthenticated', 'true');
    } else {
      setLoginError("Invalid password. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleAdminLogin} error={loginError} />;
  }

  // Custom sidebar width for admin
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar userRole="admin" userName="Admin" />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b bg-card">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <span className="text-sm font-bold">A</span>
                </div>
                <div className="hidden md:block">
                  <h1 className="text-lg font-semibold text-foreground">MedPulse Admin</h1>
                  <p className="text-xs text-muted-foreground">Management Panel</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsAuthenticated(false);
                  localStorage.removeItem('adminAuthenticated');
                }}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-background">
            <Switch>
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin/years" component={AdminYears} />
              <Route path="/admin/modules" component={AdminModules} />
              <Route path="/admin/quizzes" component={AdminQuizzes} />
              <Route path="/admin/exams" component={AdminExams} />
              <Route path="/admin/subscriptions" component={AdminSubscriptions} />
              <Route path="/admin/payments" component={AdminPayments} />
              <Route path="/admin/*" component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading MedPulse...</p>
        </div>
      </div>
    );
  }

  // Custom sidebar width for the medical education platform
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (!user) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="light" storageKey="medpulse-ui-theme">
          <TooltipProvider>
            <div className="min-h-screen bg-background">
              <Router user={user} />
            </div>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="medpulse-ui-theme">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar userRole="student" userName={user.email || "Medical Student"} />
              <div className="flex flex-col flex-1">
                <header className="flex items-center justify-between p-4 border-b bg-card">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                        <span className="text-sm font-bold">M</span>
                      </div>
                      <div className="hidden md:block">
                        <h1 className="text-lg font-semibold text-foreground">MedPulse</h1>
                        <p className="text-xs text-muted-foreground">Medical Academy & Wellness Platform</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSignOut}
                      className="flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router user={user} />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
