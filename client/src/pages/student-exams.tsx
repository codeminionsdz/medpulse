import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { ExamCard } from "@/components/exam-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, FileText, Clock, CheckCircle } from "lucide-react";

export default function StudentExams() {
  const { data: exams } = useQuery({
    queryKey: ["exams"],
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
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const handleStartExam = (examId: string) => {
    console.log("Starting exam:", examId);
  };

  const handleDownloadExam = (examId: string) => {
    console.log("Downloading exam:", examId);
  };

  const handleUploadAnswer = async (examId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Create file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const answerUrl = await uploadToCloudinary(file);

        // Save attempt to database
        const { error } = await supabase
          .from("exam_attempts")
          .insert({
            user_id: user.id,
            exam_id: examId,
            answer_file_url: answerUrl,
            status: "submitted",
          });

        if (error) throw error;

        // Refresh data
        window.location.reload();
      } catch (error: any) {
        console.error("Upload failed:", error);
        alert("Upload failed: " + error.message);
      }
    };
    input.click();
  };

  const handleToggleFavorite = (examId: string) => {
    console.log("Toggling favorite for exam:", examId);
  };

  const completedExams = exams?.filter((exam: any) => exam.status === "graded").length || 0;
  const submittedExams = exams?.filter((exam: any) => exam.status === "submitted").length || 0;
  const favoriteExams = exams?.filter((exam: any) => exam.isFavorite).length || 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Exams</h1>
        <p className="text-muted-foreground mt-2">
          Download, complete, and submit your medical examinations
        </p>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exams..."
                className="pl-10"
                data-testid="input-search-exams"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-filter-exams">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Exams
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{exams?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedExams}</div>
            <div className="text-xs text-muted-foreground">
              {submittedExams} pending review
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Time
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">132m</div>
            <div className="text-xs text-muted-foreground">
              Average completion
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Favorites
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{favoriteExams}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tags */}
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="cursor-pointer hover-elevate">
          <FileText className="h-3 w-3 mr-1" />
          All Exams
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Not Started
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          In Progress
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Submitted
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Graded
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover-elevate">
          Favorites
        </Badge>
      </div>

      {/* Exam Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams && exams.length > 0 ? (
          exams.map((exam: any) => (
            <ExamCard
              key={exam.id}
              {...exam}
              onStart={() => handleStartExam(exam.id)}
              onDownload={() => handleDownloadExam(exam.id)}
              onUpload={() => handleUploadAnswer(exam.id)}
              onToggleFavorite={() => handleToggleFavorite(exam.id)}
            />
          ))
        ) : (
          <p className="text-muted-foreground col-span-full text-center py-8">
            No exams available.
          </p>
        )}
      </div>
    </div>
  );
}
