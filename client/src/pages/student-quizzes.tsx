import { QuizCard } from "@/components/quiz-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, BookOpen } from "lucide-react";

export default function StudentQuizzes() {
  // Mock data - TODO: remove mock functionality
  const mockQuizzes = [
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
      id: "quiz-2",
      title: "Advanced Cardiology",
      description: "Complex cardiovascular conditions and treatment protocols",
      questionsCount: 40,
      timeLimit: 45,
      isPaid: true,
      isLocked: true,
      isFavorite: false,
      completedAttempts: 0,
    },
    {
      id: "quiz-3",
      title: "Pharmacology Basics",
      description: "Introduction to drug classifications and mechanisms",
      questionsCount: 30,
      timeLimit: 25,
      isPaid: false,
      isLocked: false,
      isFavorite: false,
      completedAttempts: 1,
      bestScore: 92,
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
    {
      id: "quiz-5",
      title: "Biochemistry Pathways",
      description: "Metabolic pathways and cellular processes",
      questionsCount: 28,
      timeLimit: 35,
      isPaid: false,
      isLocked: false,
      isFavorite: false,
      completedAttempts: 3,
      bestScore: 78,
    },
    {
      id: "quiz-6",
      title: "Immunology Concepts",
      description: "Immune system function and disorders",
      questionsCount: 22,
      timeLimit: 30,
      isPaid: true,
      isLocked: true,
      isFavorite: false,
      completedAttempts: 0,
    },
  ];

  const handleStartQuiz = (quizId: string) => {
    console.log("Starting quiz:", quizId);
    // Navigate to quiz taking page
  };

  const handleToggleFavorite = (quizId: string) => {
    console.log("Toggling favorite for quiz:", quizId);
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
            <div className="text-2xl font-bold">{mockQuizzes.length}</div>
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
              {mockQuizzes.filter(q => q.completedAttempts > 0).length}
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
              {mockQuizzes.filter(q => q.isFavorite).length}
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
        {mockQuizzes.map((quiz) => (
          <QuizCard
            key={quiz.id}
            {...quiz}
            onStart={() => handleStartQuiz(quiz.id)}
            onToggleFavorite={() => handleToggleFavorite(quiz.id)}
          />
        ))}
      </div>
    </div>
  );
}