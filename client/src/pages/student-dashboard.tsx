import { useState } from "react";
import { StatsOverview } from "@/components/stats-overview";
import { QuizCard } from "@/components/quiz-card";
import { ExamCard } from "@/components/exam-card";
import { YearModuleSelector } from "@/components/year-module-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, FileText, Star, TrendingUp } from "lucide-react";

export default function StudentDashboard() {
  const [selectedYearId, setSelectedYearId] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");

  // Mock data - TODO: remove mock functionality
  const mockStats = {
    totalQuizzes: 24,
    completedQuizzes: 18,
    averageScore: 85,
    totalExams: 12,
    completedExams: 9,
    favoriteItems: 6,
  };

  const mockYears = [
    {
      id: "year1",
      name: "Year 1",
      description: "Foundation courses in basic medical sciences",
      modules: [
        {
          id: "anatomy",
          name: "Human Anatomy",
          description: "Study of the structure of the human body",
          quizCount: 12,
          examCount: 3,
          isLocked: false,
        },
        {
          id: "physiology", 
          name: "Physiology",
          description: "Understanding how the body functions",
          quizCount: 15,
          examCount: 4,
          isLocked: false,
        },
        {
          id: "biochemistry",
          name: "Biochemistry", 
          description: "Chemical processes within living organisms",
          quizCount: 10,
          examCount: 2,
          isLocked: true,
        },
      ],
    },
    {
      id: "year2",
      name: "Year 2", 
      description: "Advanced medical sciences and pathology",
      modules: [
        {
          id: "pathology",
          name: "Pathology",
          description: "Study of disease and its causes",
          quizCount: 18,
          examCount: 5,
          isLocked: true,
        },
      ],
    },
  ];

  const mockRecentQuizzes = [
    {
      id: "quiz-1",
      title: "Anatomy Fundamentals",
      description: "Basic concepts of human anatomy",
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
      title: "Cardiovascular System",
      description: "Heart and blood vessel anatomy",
      questionsCount: 20,
      timeLimit: 25,
      isPaid: false,
      isLocked: false,
      isFavorite: false,
      completedAttempts: 1,
      bestScore: 92,
    },
  ];

  const mockRecentExams = [
    {
      id: "exam-1",
      title: "Midterm Anatomy Exam",
      description: "Comprehensive anatomy assessment",
      timeLimit: 120,
      isPaid: false,
      isLocked: false,
      isFavorite: true,
      hasAttempted: true,
      lastScore: 78,
      status: "graded" as const,
    },
  ];

  if (!selectedYearId) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome to MedPulse</h1>
          <p className="text-muted-foreground mt-2">
            Your comprehensive medical education platform
          </p>
        </div>

        <StatsOverview {...mockStats} />

        <YearModuleSelector
          years={mockYears}
          selectedYearId={selectedYearId}
          onSelectYear={setSelectedYearId}
          onSelectModule={setSelectedModuleId}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Recent Quizzes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockRecentQuizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  {...quiz}
                  onStart={() => console.log("Starting quiz:", quiz.id)}
                  onToggleFavorite={() => console.log("Toggling favorite:", quiz.id)}
                />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Exams
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockRecentExams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  {...exam}
                  onStart={() => console.log("Starting exam:", exam.id)}
                  onDownload={() => console.log("Downloading exam:", exam.id)}
                  onUpload={() => console.log("Uploading answer:", exam.id)}
                  onToggleFavorite={() => console.log("Toggling favorite:", exam.id)}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <YearModuleSelector
        years={mockYears}
        selectedYearId={selectedYearId}
        onSelectYear={setSelectedYearId}
        onSelectModule={(moduleId) => {
          setSelectedModuleId(moduleId);
          console.log("Selected module:", moduleId);
        }}
      />
    </div>
  );
}