import { Clock, Lock, Users, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface QuizCardProps {
  id: string;
  title: string;
  description?: string;
  questionsCount: number;
  timeLimit?: number;
  isPaid: boolean;
  isLocked?: boolean;
  isFavorite?: boolean;
  completedAttempts?: number;
  bestScore?: number;
  onStart?: () => void;
  onToggleFavorite?: () => void;
}

export function QuizCard({
  id,
  title,
  description,
  questionsCount,
  timeLimit,
  isPaid,
  isLocked = false,
  isFavorite = false,
  completedAttempts = 0,
  bestScore,
  onStart,
  onToggleFavorite,
}: QuizCardProps) {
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
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{questionsCount} questions</span>
          </div>
          {timeLimit && (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{timeLimit} min</span>
            </div>
          )}
        </div>
        
        {completedAttempts > 0 && (
          <div className="mt-3 p-2 bg-muted rounded-md">
            <div className="flex justify-between text-sm">
              <span>Attempts: {completedAttempts}</span>
              {bestScore !== undefined && (
                <span className="font-medium">Best: {bestScore}%</span>
              )}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Button 
          className="w-full" 
          onClick={onStart}
          disabled={isLocked}
          data-testid={`button-start-quiz-${id}`}
        >
          {completedAttempts > 0 ? 'Retry Quiz' : 'Start Quiz'}
        </Button>
      </CardFooter>
    </Card>
  );
}