import { QuizQuestion } from '../quiz-question';

export default function QuizQuestionExample() {
  const choices = [
    { id: "A", text: "The heart has 3 chambers" },
    { id: "B", text: "The heart has 4 chambers" },
    { id: "C", text: "The heart has 5 chambers" },
    { id: "D", text: "The heart has 2 chambers" }
  ];

  return (
    <div className="p-4">
      <QuizQuestion
        questionNumber={1}
        totalQuestions={10}
        questionText="How many chambers does the human heart have?"
        choices={choices}
        correctAnswers={["B"]}
        explanation="The human heart has 4 chambers: two atria (left and right) and two ventricles (left and right). This four-chamber structure allows for efficient separation of oxygenated and deoxygenated blood."
        onNext={() => console.log('Next question')}
        onAnswer={(choices, isCorrect) => console.log('Answer submitted:', choices, isCorrect)}
      />
    </div>
  );
}