import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  BookOpen,
  FileText,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings
} from "lucide-react";

interface Activity {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  status: string;
}

interface Subscription {
  id: string;
  user_id: string;
  module_id: string;
  status: string;
  created_at: string;
  user: {
    email: string;
    name: string | null;
  };
  module: {
    name: string;
  };
}

interface Stats {
  totalStudents: number;
  activeSubscriptions: number;
  pendingPayments: number;
  totalQuizzes: number;
  totalExams: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  // Stats queries
  const { data: stats } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [studentsRes, activeSubsRes, pendingSubsRes, quizzesRes, examsRes] = await Promise.all([
        supabase.from("users").select("id", { count: "exact", head: true }),
        supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "approved"),
        supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("quizzes").select("id", { count: "exact", head: true }),
        supabase.from("exams").select("id", { count: "exact", head: true }),
      ]);

      return {
        totalStudents: studentsRes.count || 0,
        activeSubscriptions: activeSubsRes.count || 0,
        pendingPayments: pendingSubsRes.count || 0,
        totalQuizzes: quizzesRes.count || 0,
        totalExams: examsRes.count || 0,
        totalRevenue: 0, // TODO: calculate based on approved subscriptions
      };
    },
  });

  // Recent activities
  const { data: recentActivities } = useQuery<Activity[]>({
    queryKey: ["recent-activities"],
    queryFn: async () => {
      const [recentSubs, recentQuizzes, recentExams] = await Promise.all([
        supabase
          .from("subscriptions")
          .select("*, user:users(email, name), module:modules(name)")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("quizzes")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(3),
        supabase
          .from("exams")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(3),
      ]);

      const activities: Activity[] = [];

      recentSubs.data?.forEach((sub: Subscription) => {
        activities.push({
          id: `sub-${sub.id}`,
          type: "subscription",
          message: `${sub.user.name || sub.user.email} subscribed to ${sub.module.name}`,
          timestamp: new Date(sub.created_at).toLocaleString(),
          status: sub.status === "approved" ? "success" : sub.status === "pending" ? "pending" : "info",
        });
      });

      recentQuizzes.data?.forEach((quiz: any) => {
        activities.push({
          id: `quiz-${quiz.id}`,
          type: "quiz",
          message: `New quiz "${quiz.title}" created`,
          timestamp: new Date(quiz.created_at).toLocaleString(),
          status: "info",
        });
      });

      recentExams.data?.forEach((exam: any) => {
        activities.push({
          id: `exam-${exam.id}`,
          type: "exam",
          message: `New exam "${exam.title}" created`,
          timestamp: new Date(exam.created_at).toLocaleString(),
          status: "info",
        });
      });

      return activities.slice(0, 8).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },
  });

  // Pending payments
  const { data: pendingPayments } = useQuery<Subscription[]>({
    queryKey: ["pending-payments-dashboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*, user:users(email, name), module:modules(name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "payment": return <CreditCard className="h-4 w-4" />;
      case "subscription": return <CheckCircle className="h-4 w-4" />;
      case "quiz": return <BookOpen className="h-4 w-4" />;
      case "exam": return <FileText className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case "success": return "text-green-600";
      case "pending": return "text-yellow-600";
      case "error": return "text-red-600";
      default: return "text-blue-600";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Manage your medical education platform
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Students
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStudents || 0}</div>
            <div className="text-xs text-muted-foreground">
              +12% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Subscriptions
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
            <div className="text-xs text-muted-foreground">
              {stats?.totalStudents ? Math.round((stats.activeSubscriptions / stats.totalStudents) * 100) : 0}% of students
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Payments
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pendingPayments || 0}</div>
            <div className="text-xs text-muted-foreground">
              Requires review
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Quizzes
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalQuizzes || 0}</div>
            <div className="text-xs text-muted-foreground">
              Across all years
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Exams
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalExams || 0}</div>
            <div className="text-xs text-muted-foreground">
              Across all years
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(stats?.totalRevenue || 0).toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">
              This year
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities?.map((activity: Activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50">
                  <div className={`mt-0.5 ${getActivityColor(activity.status)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {activity.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.timestamp}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {activity.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Payments */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Pending Payments</CardTitle>
              <Badge variant="secondary">{pendingPayments?.length || 0} pending</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingPayments?.map((payment: Subscription) => (
                <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex-1">
                    <div className="font-medium">{payment.user.name || payment.user.email}</div>
                    <div className="text-sm text-muted-foreground">
                      {payment.module.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Requested {new Date(payment.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" data-testid={`button-view-subscription-${payment.id}`}>
                      View Details
                    </Button>
                    <Button size="sm" variant="outline" data-testid={`button-approve-${payment.id}`}>
                      Approve
                    </Button>
                    <Button size="sm" variant="destructive" data-testid={`button-reject-${payment.id}`}>
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col" data-testid="button-manage-years">
              <Settings className="h-6 w-6 mb-2" />
              Manage Years
            </Button>
            <Button variant="outline" className="h-20 flex-col" data-testid="button-create-quiz">
              <BookOpen className="h-6 w-6 mb-2" />
              Create Quiz
            </Button>
            <Button variant="outline" className="h-20 flex-col" data-testid="button-create-exam">
              <FileText className="h-6 w-6 mb-2" />
              Create Exam
            </Button>
            <Button variant="outline" className="h-20 flex-col" data-testid="button-view-analytics">
              <TrendingUp className="h-6 w-6 mb-2" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}