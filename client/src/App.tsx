import { useState } from "react";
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

// Import pages
import StudentDashboard from "@/pages/student-dashboard";
import StudentQuizzes from "@/pages/student-quizzes";
import StudentExams from "@/pages/student-exams";
import StudentFavorites from "@/pages/student-favorites";
import StudentSubscriptions from "@/pages/student-subscriptions";
import QuizTaking from "@/pages/quiz-taking";
import AdminDashboard from "@/pages/admin-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Student Routes */}
      <Route path="/" component={StudentDashboard} />
      <Route path="/quizzes" component={StudentQuizzes} />
      <Route path="/exams" component={StudentExams} />
      <Route path="/favorites" component={StudentFavorites} />
      <Route path="/subscriptions" component={StudentSubscriptions} />
      <Route path="/quiz/:id" component={QuizTaking} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminPanel} />
      <Route path="/admin/*" component={AdminPanel} />
      
      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleAdminLogin = (password: string) => {
    if (password === "medpulsecoming") {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("Invalid password. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleAdminLogin} error={loginError} />;
  }

  return <AdminDashboard />;
}

function App() {
  // Custom sidebar width for the medical education platform
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="medpulse-ui-theme">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar userRole="student" userName="Medical Student" />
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
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router />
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