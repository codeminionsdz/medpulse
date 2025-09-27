import { QuizCard } from "@/components/quiz-card";
import { ExamCard } from "@/components/exam-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, BookOpen, FileText, Heart } from "lucide-react";

export default function StudentFavorites() {
  // Mock data - TODO: remove mock functionality
  const mockFavoriteQuizzes = [
    {
      id: "quiz-1",
      title: "Anatomy Fundamentals",
      description: "Basic concepts of human anatomy including skeletal and muscular systems",
      questionsCount: 25,
      timeLimit: 30,
      isPaid: false,
      isLocked: false,
      isFavorite: true,
      completedAttempts: 2,
      bestScore: 85,
    },
    {
      id: "quiz-4",
      title: "Neuroanatomy",
      description: "Structure and function of the nervous system",
      questionsCount: 35,
      timeLimit: 40,
      isPaid: true,
      isLocked: true,
      isFavorite: true,
      completedAttempts: 0,
    },
  ];

  const mockFavoriteExams = [
    {
      id: "exam-1",
      title: "Midterm Anatomy Exam",
      description: "Comprehensive exam covering all anatomy modules from the first half of the semester",
      timeLimit: 120,
      isPaid: false,
      isLocked: false,
      isFavorite: true,
      hasAttempted: true,
      lastScore: 78,
      status: "graded" as const,
    },
    {
      id: "exam-4",
      title: "Neuroanatomy Practical",
      description: "Practical examination of nervous system structures and functions",
      timeLimit: 90,
      isPaid: true,
      isLocked: true,
      isFavorite: true,
      hasAttempted: false,
      status: "not_started" as const,
    },
  ];

  const handleStartQuiz = (quizId: string) => {
    console.log("Starting quiz:", quizId);
  };

  const handleStartExam = (examId: string) => {
    console.log("Starting exam:", examId);
  };

  const handleDownloadExam = (examId: string) => {
    console.log("Downloading exam:", examId);
  };

  const handleUploadAnswer = (examId: string) => {
    console.log("Uploading answer for exam:", examId);
  };

  const handleToggleFavorite = (itemId: string) => {
    console.log("Removing from favorites:", itemId);
  };

  const totalFavorites = mockFavoriteQuizzes.length + mockFavoriteExams.length;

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
            <div className="text-2xl font-bold">{mockFavoriteQuizzes.length}</div>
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
            <div className="text-2xl font-bold">{mockFavoriteExams.length}</div>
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
              Quizzes ({mockFavoriteQuizzes.length})
            </TabsTrigger>
            <TabsTrigger value="exams" data-testid="tab-exam-favorites">
              Exams ({mockFavoriteExams.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="space-y-6">
            <div className="space-y-6">
              {mockFavoriteQuizzes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Favorite Quizzes
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mockFavoriteQuizzes.map((quiz) => (
                      <QuizCard
                        key={quiz.id}
                        {...quiz}
                        onStart={() => handleStartQuiz(quiz.id)}
                        onToggleFavorite={() => handleToggleFavorite(quiz.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {mockFavoriteExams.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Favorite Exams
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mockFavoriteExams.map((exam) => (
                      <ExamCard
                        key={exam.id}
                        {...exam}
                        onStart={() => handleStartExam(exam.id)}
                        onDownload={() => handleDownloadExam(exam.id)}
                        onUpload={() => handleUploadAnswer(exam.id)}
                        onToggleFavorite={() => handleToggleFavorite(exam.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="quizzes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockFavoriteQuizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  {...quiz}
                  onStart={() => handleStartQuiz(quiz.id)}
                  onToggleFavorite={() => handleToggleFavorite(quiz.id)}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="exams" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockFavoriteExams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  {...exam}
                  onStart={() => handleStartExam(exam.id)}
                  onDownload={() => handleDownloadExam(exam.id)}
                  onUpload={() => handleUploadAnswer(exam.id)}
                  onToggleFavorite={() => handleToggleFavorite(exam.id)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}