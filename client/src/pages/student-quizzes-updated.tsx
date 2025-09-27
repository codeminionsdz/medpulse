import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { QuizCard } from "@/components/quiz-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, BookOpen } from "lucide-react";

export default function StudentQuizzes() {
  const { data: quizzes } = useQuery({
    queryKey: ["quizzes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select(`
          *,
          modules (
            name,
            years (name)
          ),
          questions (count)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Transform to match component expectations
      return data.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        moduleName: quiz.modules?.name,
        yearName: quiz.modules?.years?.name,
        questionCount: quiz.questions_count || 0,
        completedAttempts: 0, // TODO: from quiz_attempts for current user
        isFavorite: false, // TODO: check if in favorites for current user
        timeLimit: quiz.time_limit,
        isPaid: quiz.is_paid
      }));
    },
  });

  const handleStartQuiz = (quizId: string) => {
    console.log("Starting quiz:", quizId);
    // Navigate to quiz taking page
  };

  const handleToggleFavorite = async (quizId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Check if already favorite
    const { data: existing } = await supabase
      .from("favorites")
      .select("id")
      .eq("user_id", user.id)
      .eq("item_type", "quiz")
      .eq("item_id", quizId)
      .single();

    if (existing) {
      // Remove favorite
      await supabase
        .from("favorites")
        .delete()
        .eq("id", existing.id);
    } else {
      // Add favorite
      await supabase
        .from("favorites")
        .insert({
          user_id: user.id,
          item_type: "quiz",
          item_id: quizId
        });
    }

    // Refresh data
    window.location.reload();
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Quizzes</h1>
        <p className="text-muted-foreground mt-2">
          Test your knowledge with interactive medical quizzes
        </p>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search quizzes..."
                className="pl-10"
                data-testid="input-search-quizzes"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-filter-quizzes">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Quizzes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quizzes?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {quizzes?.filter((q: any) => q.completedAttempts > 0).length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Favorites
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {quizzes?.filter((q: any) => q.isFavorite).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tags */}
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="cursor-pointer hover-elevate">
          <BookOpen className="h-3 w-3 mr-1" />
          All Subjects
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Free Only
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Completed
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Favorites
        </Badge>
      </div>

      {/* Quiz Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes && quizzes.length > 0 ? (
          quizzes.map((quiz: any) => (
            <QuizCard
              key={quiz.id}
              {...quiz}
              onStart={() => handleStartQuiz(quiz.id)}
              onToggleFavorite={() => handleToggleFavorite(quiz.id)}
            />
          ))
        ) : (
          <p className="text-muted-foreground col-span-full text-center py-8">
            No quizzes available.
          </p>
        )}
      </div>
    </div>
  );
}
