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

export default function AdminDashboard() {
  // Mock data - TODO: remove mock functionality
  const mockStats = {
    totalStudents: 1247,
    activeSubscriptions: 892,
    pendingPayments: 23,
    totalQuizzes: 156,
    totalExams: 67,
    totalRevenue: 89450,
  };

  const mockRecentActivities = [
    {
      id: "1",
      type: "payment",
      message: "New payment proof submitted by John Doe",
      timestamp: "2 minutes ago",
      status: "pending",
    },
    {
      id: "2", 
      type: "subscription",
      message: "Sarah Johnson's subscription approved",
      timestamp: "15 minutes ago",
      status: "success",
    },
    {
      id: "3",
      type: "quiz",
      message: "New quiz 'Cardiology Basics' created",
      timestamp: "1 hour ago",
      status: "info",
    },
    {
      id: "4",
      type: "exam",
      message: "Exam 'Anatomy Final' submitted by 15 students",
      timestamp: "2 hours ago",
      status: "info",
    },
  ];

  const mockPendingPayments = [
    {
      id: "1",
      studentName: "Alice Smith",
      subscription: "All Years Access",
      amount: "$199",
      submittedAt: "2024-01-15",
      proofUrl: "/payment-proof-1.jpg",
    },
    {
      id: "2",
      studentName: "Bob Johnson", 
      subscription: "Year 1 Only",
      amount: "$99",
      submittedAt: "2024-01-14",
      proofUrl: "/payment-proof-2.jpg",
    },
    {
      id: "3",
      studentName: "Carol Davis",
      subscription: "Year 2 Only", 
      amount: "$119",
      submittedAt: "2024-01-13",
      proofUrl: "/payment-proof-3.jpg",
    },
  ];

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
            <div className="text-2xl font-bold">{mockStats.totalStudents}</div>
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
            <div className="text-2xl font-bold">{mockStats.activeSubscriptions}</div>
            <div className="text-xs text-muted-foreground">
              {Math.round((mockStats.activeSubscriptions / mockStats.totalStudents) * 100)}% of students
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
            <div className="text-2xl font-bold">{mockStats.pendingPayments}</div>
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
            <div className="text-2xl font-bold">{mockStats.totalQuizzes}</div>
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
            <div className="text-2xl font-bold">{mockStats.totalExams}</div>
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
            <div className="text-2xl font-bold">${mockStats.totalRevenue.toLocaleString()}</div>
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
              {mockRecentActivities.map((activity) => (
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
              <Badge variant="secondary">{mockPendingPayments.length} pending</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockPendingPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex-1">
                    <div className="font-medium">{payment.studentName}</div>
                    <div className="text-sm text-muted-foreground">
                      {payment.subscription} - {payment.amount}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Submitted {payment.submittedAt}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" data-testid={`button-view-proof-${payment.id}`}>
                      View Proof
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