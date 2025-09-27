import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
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

  // Fetch stats (TODO: use actual user ID from auth)
  const { data: stats } = useQuery({
    queryKey: ["student-stats"],
    queryFn: async () => {
      // For now, return mock stats; later calculate from quiz_attempts, etc.
      const { data: attempts, error } = await supabase
        .from("quiz_attempts")
        .select("score");

      if (error) throw error;

      const totalQuizzes = attempts.length;
      const completedQuizzes = attempts.length;
      const averageScore = attempts.length > 0
        ? attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length
        : 0;

      return {
        totalQuizzes,
        completedQuizzes,
        averageScore: Math.round(averageScore),
        totalExams: 0, // TODO: from exam_attempts
        completedExams: 0,
        favoriteItems: 0 // TODO: from favorites
      };
    },
  });

  // Fetch years with modules and counts
  const { data: years } = useQuery({
    queryKey: ["years"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("years")
        .select(`
          *,
          modules (
            id,
            name,
            description,
            quizzes (id),
            exams (id)
          )
        `)
        .order("order");

      if (error) throw error;

      // Transform data to match component expectations
      return data.map(year => ({
        id: year.id,
        name: year.name,
        description: year.description,
        modules: year.modules.map(module => ({
          id: module.id,
          name: module.name,
          description: module.description,
          quizCount: module.quizzes.length,
          examCount: module.exams.length,
          isLocked: false // TODO: implement subscription logic
        }))
      }));
    },
  });

  // Fetch recent quizzes
  const { data: recentQuizzes } = useQuery({
    queryKey: ["recent-quizzes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select(`
          *,
          modules (
            name,
            years (name)
          )
        `)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;

      // Transform to match component expectations
      return data.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        moduleName: quiz.modules?.name,
        yearName: quiz.modules?.years?.name,
        questionCount: 0, // TODO: count questions
        completedAttempts: 0, // TODO: from attempts
        isFavorite: false, // TODO: check favorites
        timeLimit: quiz.time_limit,
        isPaid: quiz.is_paid
      }));
    },
  });

  // Fetch recent exams
  const { data: recentExams } = useQuery({
    queryKey: ["recent-exams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams")
        .select(`
          *,
          modules (
            name,
            years (name)
          )
        `)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;

      // Transform to match component expectations
      return data.map(exam => ({
        id: exam.id,
        title: exam.title,
        description: exam.description,
        moduleName: exam.modules?.name,
        yearName: exam.modules?.years?.name,
        timeLimit: exam.time_limit,
        isPaid: exam.is_paid,
        examFileUrl: exam.exam_file_url,
        completedAttempts: 0, // TODO: from attempts
        isFavorite: false // TODO: check favorites
      }));
    },
  });

  if (!selectedYearId) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome to MedPulse</h1>
          <p className="text-muted-foreground mt-2">
            Your comprehensive medical education platform
          </p>
        </div>

        {stats && <StatsOverview {...stats} />}

        {years && (
          <YearModuleSelector
            years={years}
            selectedYearId={selectedYearId}
            onSelectYear={setSelectedYearId}
            onSelectModule={setSelectedModuleId}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Recent Quizzes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentQuizzes && recentQuizzes.length > 0 ? (
                recentQuizzes.map((quiz: any) => (
                  <QuizCard
                    key={quiz.id}
                    {...quiz}
                    onStart={() => console.log("Starting quiz:", quiz.id)}
                    onToggleFavorite={() => console.log("Toggling favorite:", quiz.id)}
                  />
                ))
              ) : (
                <p className="text-muted-foreground">No recent quizzes available.</p>
              )}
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
              {recentExams && recentExams.length > 0 ? (
                recentExams.map((exam: any) => (
                  <ExamCard
                    key={exam.id}
                    {...exam}
                    onStart={() => console.log("Starting exam:", exam.id)}
                    onDownload={() => console.log("Downloading exam:", exam.id)}
                    onUpload={() => console.log("Uploading answer:", exam.id)}
                    onToggleFavorite={() => console.log("Toggling favorite:", exam.id)}
                  />
                ))
              ) : (
                <p className="text-muted-foreground">No recent exams available.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {years && (
        <YearModuleSelector
          years={years}
          selectedYearId={selectedYearId}
          onSelectYear={setSelectedYearId}
          onSelectModule={(moduleId) => {
            setSelectedModuleId(moduleId);
            console.log("Selected module:", moduleId);
          }}
        />
      )}
    </div>
  );
}