import { useState } from "react";
import { ChevronRight, Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Choice {
  id: string;
  text: string;
}

interface QuizQuestionProps {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  imageUrl?: string;
  choices: Choice[];
  correctAnswers: string[];
  explanation?: string;
  onNext: () => void;
  onAnswer: (selectedChoices: string[], isCorrect: boolean) => void;
}

export function QuizQuestion({
  questionNumber,
  totalQuestions,
  questionText,
  imageUrl,
  choices,
  correctAnswers,
  explanation,
  onNext,
  onAnswer,
}: QuizQuestionProps) {
  const [selectedChoice, setSelectedChoice] = useState<string>("");
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleSubmitAnswer = () => {
    if (!selectedChoice) return;
    
    const isCorrect = correctAnswers.includes(selectedChoice);
    setHasAnswered(true);
    setShowResult(true);
    onAnswer([selectedChoice], isCorrect);
  };

  const getChoiceStyle = (choiceId: string) => {
    if (!showResult) return "";
    
    if (correctAnswers.includes(choiceId)) {
      return "border-green-500 bg-green-50 dark:bg-green-900/20";
    }
    
    if (selectedChoice === choiceId && !correctAnswers.includes(choiceId)) {
      return "border-red-500 bg-red-50 dark:bg-red-900/20";
    }
    
    return "opacity-60";
  };

  const getChoiceIcon = (choiceId: string) => {
    if (!showResult) return null;
    
    if (correctAnswers.includes(choiceId)) {
      return <Check className="h-4 w-4 text-green-600" />;
    }
    
    if (selectedChoice === choiceId && !correctAnswers.includes(choiceId)) {
      return <X className="h-4 w-4 text-red-600" />;
    }
    
    return null;
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Question {questionNumber} of {totalQuestions}
          </span>
          <div className="w-32 bg-secondary rounded-full h-2">
            <div
              className="bg-sidebar-accent h-2 rounded-full transition-all duration-300"
              style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
            />
          </div>
        </div>
        <CardTitle className="text-xl leading-relaxed">{questionText}</CardTitle>
        {imageUrl && (
          <div className="mt-4">
            <img
              src={imageUrl}
              alt="Question illustration"
              className="max-w-full h-auto rounded-lg border"
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <RadioGroup
          value={selectedChoice}
          onValueChange={setSelectedChoice}
          disabled={hasAnswered}
        >
          {choices.map((choice) => (
            <div
              key={choice.id}
              className={`flex items-center space-x-3 p-4 rounded-lg border transition-all ${getChoiceStyle(choice.id)}`}
            >
              <RadioGroupItem
                value={choice.id}
                id={choice.id}
                data-testid={`choice-${choice.id}`}
              />
              <Label
                htmlFor={choice.id}
                className="flex-1 cursor-pointer font-medium"
              >
                {choice.text}
              </Label>
              {getChoiceIcon(choice.id)}
            </div>
          ))}
        </RadioGroup>

        {showResult && explanation && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Explanation:</h4>
            <p className="text-sm text-muted-foreground">{explanation}</p>
          </div>
        )}

        <div className="flex justify-between pt-4">
          <div className="flex-1" />
          {!hasAnswered ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={!selectedChoice}
              data-testid="button-submit-answer"
            >
              Submit Answer
            </Button>
          ) : (
            <Button
              onClick={onNext}
              data-testid="button-next-question"
            >
              Next Question
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}