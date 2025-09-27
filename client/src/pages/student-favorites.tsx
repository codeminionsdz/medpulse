import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { QuizCard } from "@/components/quiz-card";
import { ExamCard } from "@/components/exam-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, BookOpen, FileText, Heart } from "lucide-react";

export default function StudentFavorites() {
  const queryClient = useQueryClient();

  // Get current user
  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    },
  });

  // Fetch favorites
  const { data: favorites } = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("favorites")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  // Fetch favorite quizzes with details
  const { data: favoriteQuizzes } = useQuery({
    queryKey: ["favorite-quizzes", favorites],
    queryFn: async () => {
      if (!favorites?.length) return [];
      const quizIds = favorites.filter(f => f.item_type === "quiz").map(f => f.item_id);
      if (!quizIds.length) return [];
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
        .in("id", quizIds);
      if (error) throw error;
      return data?.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        moduleName: quiz.modules?.name,
        yearName: quiz.modules?.years?.name,
        questionCount: quiz.questions_count || 0,
        completedAttempts: 0, // TODO: fetch per user
        isFavorite: true,
        timeLimit: quiz.time_limit,
        isPaid: quiz.is_paid
      })) || [];
    },
    enabled: !!favorites?.length,
  });

  // Fetch favorite exams with details
  const { data: favoriteExams } = useQuery({
    queryKey: ["favorite-exams", favorites],
    queryFn: async () => {
      if (!favorites?.length) return [];
      const examIds = favorites.filter(f => f.item_type === "exam").map(f => f.item_id);
      if (!examIds.length) return [];
      const { data, error } = await supabase
        .from("exams")
        .select(`
          *,
          modules (
            name,
            years (name)
          )
        `)
        .in("id", examIds);
      if (error) throw error;
      return data?.map(exam => ({
        id: exam.id,
        title: exam.title,
        description: exam.description,
        moduleName: exam.modules?.name,
        yearName: exam.modules?.years?.name,
        isPaid: exam.is_paid,
        timeLimit: exam.time_limit,
        examFileUrl: exam.exam_file_url,
        isFavorite: true
      })) || [];
    },
    enabled: !!favorites?.length,
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ itemId, itemType }: { itemId: string; itemType: "quiz" | "exam" }) => {
      if (!user?.id) throw new Error("User not authenticated");

      // Check if already favorite
      const { data: existing } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("item_type", itemType)
        .eq("item_id", itemId)
        .single();

      if (existing) {
        // Remove favorite
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        // Add favorite
        const { error } = await supabase
          .from("favorites")
          .insert({
            user_id: user.id,
            item_type: itemType,
            item_id: itemId
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["favorite-quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["favorite-exams"] });
    },
  });

  const handleStartQuiz = (quizId: string) => {
    console.log("Starting quiz:", quizId);
    // TODO: Navigate to quiz taking page
  };

  const handleStartExam = (examId: string) => {
    console.log("Starting exam:", examId);
    // TODO: Navigate to exam taking page
  };

  const handleDownloadExam = (examId: string) => {
    console.log("Downloading exam:", examId);
    // TODO: Implement download
  };

  const handleUploadAnswer = (examId: string) => {
    console.log("Uploading answer for exam:", examId);
    // TODO: Implement upload
  };

  const handleToggleFavorite = (itemId: string, itemType: "quiz" | "exam") => {
    toggleFavoriteMutation.mutate({ itemId, itemType });
  };

  const totalFavorites = (favoriteQuizzes?.length || 0) + (favoriteExams?.length || 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Heart className="h-8 w-8 text-red-500" />
          Favorites
        </h1>
        <p className="text-muted-foreground mt-2">
          Your saved quizzes and exams for quick access
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Favorites
            </CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFavorites}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Favorite Quizzes
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{favoriteQuizzes?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Favorite Exams
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{favoriteExams?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      {totalFavorites === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Heart className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">No favorites yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start adding quizzes and exams to your favorites for quick access
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" data-testid="button-browse-quizzes">
                <BookOpen className="h-4 w-4 mr-2" />
                Browse Quizzes
              </Button>
              <Button variant="outline" data-testid="button-browse-exams">
                <FileText className="h-4 w-4 mr-2" />
                Browse Exams
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all" data-testid="tab-all-favorites">
              All Favorites
            </TabsTrigger>
            <TabsTrigger value="quizzes" data-testid="tab-quiz-favorites">
              Quizzes ({favoriteQuizzes?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="exams" data-testid="tab-exam-favorites">
              Exams ({favoriteExams?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            <div className="space-y-6">
              {(favoriteQuizzes?.length || 0) > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Favorite Quizzes
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteQuizzes?.map((quiz: any) => (
                      <QuizCard
                        key={quiz.id}
                        {...quiz}
                        onStart={() => handleStartQuiz(quiz.id)}
                        onToggleFavorite={() => handleToggleFavorite(quiz.id, "quiz")}
                      />
                    ))}
                  </div>
                </div>
              )}

              {(favoriteExams?.length || 0) > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Favorite Exams
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteExams?.map((exam: any) => (
                      <ExamCard
                        key={exam.id}
                        {...exam}
                        onStart={() => handleStartExam(exam.id)}
                        onDownload={() => handleDownloadExam(exam.id)}
                        onUpload={() => handleUploadAnswer(exam.id)}
                        onToggleFavorite={() => handleToggleFavorite(exam.id, "exam")}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="quizzes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteQuizzes?.map((quiz: any) => (
                <QuizCard
                  key={quiz.id}
                  {...quiz}
                  onStart={() => handleStartQuiz(quiz.id)}
                  onToggleFavorite={() => handleToggleFavorite(quiz.id, "quiz")}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="exams" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteExams?.map((exam: any) => (
                <ExamCard
                  key={exam.id}
                  {...exam}
                  onStart={() => handleStartExam(exam.id)}
                  onDownload={() => handleDownloadExam(exam.id)}
                  onUpload={() => handleUploadAnswer(exam.id)}
                  onToggleFavorite={() => handleToggleFavorite(exam.id, "exam")}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}