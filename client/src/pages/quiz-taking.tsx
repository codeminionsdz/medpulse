import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { QuizQuestion } from "@/components/quiz-question";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, Trophy, RotateCcw, Home } from "lucide-react";

export default function QuizTaking() {
  const [, params] = useRoute("/quiz/:id");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [correctAnswers, setCorrectAnswers] = useState<Record<string, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes in seconds

  // Mock quiz data - TODO: remove mock functionality
  const mockQuiz = {
    id: params?.id || "quiz-1",
    title: "Anatomy Fundamentals",
    description: "Basic concepts of human anatomy",
    timeLimit: 30,
    questions: [
      {
        id: "q1",
        questionText: "How many chambers does the human heart have?",
        imageUrl: undefined,
        choices: [
          { id: "A", text: "The heart has 3 chambers" },
          { id: "B", text: "The heart has 4 chambers" },
          { id: "C", text: "The heart has 5 chambers" },
          { id: "D", text: "The heart has 2 chambers" }
        ],
        correctAnswers: ["B"],
        explanation: "The human heart has 4 chambers: two atria (left and right) and two ventricles (left and right). This four-chamber structure allows for efficient separation of oxygenated and deoxygenated blood.",
      },
      {
        id: "q2",
        questionText: "Which bone is the longest in the human body?",
        imageUrl: undefined,
        choices: [
          { id: "A", text: "Tibia" },
          { id: "B", text: "Humerus" },
          { id: "C", text: "Femur" },
          { id: "D", text: "Radius" }
        ],
        correctAnswers: ["C"],
        explanation: "The femur (thigh bone) is the longest and strongest bone in the human body, extending from the hip to the knee.",
      },
      {
        id: "q3",
        questionText: "What is the largest organ in the human body?",
        imageUrl: undefined,
        choices: [
          { id: "A", text: "Brain" },
          { id: "B", text: "Liver" },
          { id: "C", text: "Skin" },
          { id: "D", text: "Lungs" }
        ],
        correctAnswers: ["C"],
        explanation: "The skin is the largest organ of the human body, accounting for about 16% of total body weight and covering the entire external surface.",
      },
    ],
  };

  const currentQuestion = mockQuiz.questions[currentQuestionIndex];
  const totalQuestions = mockQuiz.questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  // Timer effect
  useEffect(() => {
    if (timeRemaining > 0 && !isCompleted) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0) {
      handleCompleteQuiz();
    }
  }, [timeRemaining, isCompleted]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (questionId: string, selectedChoices: string[], isCorrect: boolean) => {
    setAnswers(prev => ({ ...prev, [questionId]: selectedChoices }));
    setCorrectAnswers(prev => ({ ...prev, [questionId]: isCorrect }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleCompleteQuiz();
    }
  };

  const handleCompleteQuiz = () => {
    setIsCompleted(true);
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setCorrectAnswers({});
    setIsCompleted(false);
    setTimeRemaining(mockQuiz.timeLimit * 60);
  };

  const calculateScore = () => {
    const correctCount = Object.values(correctAnswers).filter(Boolean).length;
    return Math.round((correctCount / totalQuestions) * 100);
  };

  if (isCompleted) {
    const score = calculateScore();
    const passed = score >= 70;

    return (
      <div className="p-6">
        <Card className="max-w-2xl mx-auto text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className={`flex h-16 w-16 items-center justify-center rounded-full ${passed ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
                <Trophy className={`h-8 w-8 ${passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
              </div>
            </div>
            <CardTitle className="text-2xl">Quiz Completed!</CardTitle>
            <div className="mt-4">
              <div className={`text-4xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {score}%
              </div>
              <p className="text-muted-foreground mt-2">
                You got {Object.values(correctAnswers).filter(Boolean).length} out of {totalQuestions} questions correct
              </p>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <Badge 
              className={`text-sm px-3 py-1 ${passed ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}
            >
              {passed ? 'Passed' : 'Failed'} (70% required to pass)
            </Badge>
            
            <div className="flex gap-3 justify-center">
              <Button 
                variant="outline" 
                onClick={handleRetakeQuiz}
                data-testid="button-retake-quiz"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake Quiz
              </Button>
              <Button data-testid="button-back-home">
                <Home className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Quiz Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">{mockQuiz.title}</CardTitle>
              <p className="text-muted-foreground">{mockQuiz.description}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Question {currentQuestionIndex + 1} of {totalQuestions}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>
      </Card>

      {/* Question */}
      <QuizQuestion
        questionNumber={currentQuestionIndex + 1}
        totalQuestions={totalQuestions}
        questionText={currentQuestion.questionText}
        imageUrl={currentQuestion.imageUrl}
        choices={currentQuestion.choices}
        correctAnswers={currentQuestion.correctAnswers}
        explanation={currentQuestion.explanation}
        onNext={handleNextQuestion}
        onAnswer={(choices, isCorrect) => handleAnswer(currentQuestion.id, choices, isCorrect)}
      />
    </div>
  );
}