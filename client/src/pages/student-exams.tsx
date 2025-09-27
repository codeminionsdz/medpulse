import { ExamCard } from "@/components/exam-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, FileText, Clock, CheckCircle } from "lucide-react";

export default function StudentExams() {
  // Mock data - TODO: remove mock functionality
  const mockExams = [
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
      id: "exam-2",
      title: "Advanced Cardiology Assessment",
      description: "In-depth evaluation of cardiovascular system knowledge and clinical applications",
      timeLimit: 180,
      isPaid: true,
      isLocked: true,
      isFavorite: false,
      hasAttempted: false,
      status: "not_started" as const,
    },
    {
      id: "exam-3",
      title: "Pharmacology Final",
      description: "Final examination covering drug interactions and clinical pharmacology",
      timeLimit: 150,
      isPaid: false,
      isLocked: false,
      isFavorite: false,
      hasAttempted: true,
      status: "submitted" as const,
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
    {
      id: "exam-5",
      title: "Biochemistry Comprehensive",
      description: "Comprehensive assessment of metabolic pathways and cellular processes",
      timeLimit: 135,
      isPaid: false,
      isLocked: false,
      isFavorite: false,
      hasAttempted: true,
      lastScore: 85,
      status: "graded" as const,
    },
  ];

  const handleStartExam = (examId: string) => {
    console.log("Starting exam:", examId);
  };

  const handleDownloadExam = (examId: string) => {
    console.log("Downloading exam:", examId);
  };

  const handleUploadAnswer = (examId: string) => {
    console.log("Uploading answer for exam:", examId);
  };

  const handleToggleFavorite = (examId: string) => {
    console.log("Toggling favorite for exam:", examId);
  };

  const completedExams = mockExams.filter(exam => exam.status === "graded").length;
  const submittedExams = mockExams.filter(exam => exam.status === "submitted").length;
  const favoriteExams = mockExams.filter(exam => exam.isFavorite).length;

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
            <div className="text-2xl font-bold">{mockExams.length}</div>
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
        {mockExams.map((exam) => (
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
  );
}