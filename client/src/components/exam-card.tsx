import { Clock, Download, Lock, Star, FileText, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ExamCardProps {
  id: string;
  title: string;
  description?: string;
  timeLimit: number;
  isPaid: boolean;
  isLocked?: boolean;
  isFavorite?: boolean;
  hasAttempted?: boolean;
  lastScore?: number;
  status?: 'not_started' | 'in_progress' | 'submitted' | 'graded';
  onStart?: () => void;
  onDownload?: () => void;
  onUpload?: () => void;
  onToggleFavorite?: () => void;
}

export function ExamCard({
  id,
  title,
  description,
  timeLimit,
  isPaid,
  isLocked = false,
  isFavorite = false,
  hasAttempted = false,
  lastScore,
  status = 'not_started',
  onStart,
  onDownload,
  onUpload,
  onToggleFavorite,
}: ExamCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'graded': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'submitted': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'graded': return 'Graded';
      case 'submitted': return 'Submitted';
      case 'in_progress': return 'In Progress';
      default: return 'Not Started';
    }
  };

  return (
    <Card className={`relative ${isLocked ? 'opacity-60' : ''} hover-elevate`}>
      {isLocked && (
        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <Lock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">Subscription Required</p>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight">{title}</CardTitle>
            {description && (
              <CardDescription className="mt-1 line-clamp-2">{description}</CardDescription>
            )}
          </div>
          <div className="flex items-center gap-1 ml-2">
            {isPaid && <Badge variant="secondary" className="text-xs">Pro</Badge>}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={onToggleFavorite}
              data-testid={`button-favorite-${id}`}
            >
              <Star className={`h-3 w-3 ${isFavorite ? 'fill-current text-yellow-500' : 'text-muted-foreground'}`} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{timeLimit} minutes</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            <span>Written Exam</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Badge className={`text-xs ${getStatusColor()}`}>
            {getStatusText()}
          </Badge>
          {lastScore !== undefined && (
            <span className="text-sm font-medium">Score: {lastScore}%</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        {status === 'not_started' ? (
          <Button 
            className="flex-1" 
            onClick={onStart}
            disabled={isLocked}
            data-testid={`button-start-exam-${id}`}
          >
            <Download className="h-4 w-4 mr-2" />
            Start Exam
          </Button>
        ) : status === 'in_progress' ? (
          <Button 
            className="flex-1" 
            onClick={onUpload}
            variant="secondary"
            data-testid={`button-upload-exam-${id}`}
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Answer
          </Button>
        ) : (
          <div className="flex gap-2 w-full">
            <Button 
              variant="outline" 
              onClick={onDownload}
              data-testid={`button-download-exam-${id}`}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button 
              className="flex-1" 
              onClick={onStart}
              data-testid={`button-retake-exam-${id}`}
            >
              Retake
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}