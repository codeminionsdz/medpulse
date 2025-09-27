import { BookOpen, FileText, Star, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsOverviewProps {
  totalQuizzes: number;
  completedQuizzes: number;
  averageScore: number;
  totalExams: number;
  completedExams: number;
  favoriteItems: number;
}

export function StatsOverview({
  totalQuizzes,
  completedQuizzes,
  averageScore,
  totalExams,
  completedExams,
  favoriteItems,
}: StatsOverviewProps) {
  const stats = [
    {
      title: "Quizzes Completed",
      value: `${completedQuizzes}/${totalQuizzes}`,
      icon: BookOpen,
      percentage: totalQuizzes > 0 ? Math.round((completedQuizzes / totalQuizzes) * 100) : 0,
    },
    {
      title: "Average Score",
      value: `${averageScore}%`,
      icon: TrendingUp,
      percentage: averageScore,
    },
    {
      title: "Exams Completed",
      value: `${completedExams}/${totalExams}`,
      icon: FileText,
      percentage: totalExams > 0 ? Math.round((completedExams / totalExams) * 100) : 0,
    },
    {
      title: "Favorites",
      value: favoriteItems.toString(),
      icon: Star,
      percentage: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
              {stat.value}
            </div>
            {stat.percentage !== null && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-secondary rounded-full h-2">
                    <div
                      className="bg-sidebar-accent h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{stat.percentage}%</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}