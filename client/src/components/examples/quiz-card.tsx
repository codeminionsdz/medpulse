import { QuizCard } from '../quiz-card';

export default function QuizCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      <QuizCard
        id="quiz-1"
        title="Anatomy Fundamentals"
        description="Basic concepts of human anatomy including skeletal and muscular systems"
        questionsCount={25}
        timeLimit={30}
        isPaid={false}
        isLocked={false}
        isFavorite={true}
        completedAttempts={2}
        bestScore={85}
        onStart={() => console.log('Starting anatomy quiz')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
      
      <QuizCard
        id="quiz-2"
        title="Advanced Cardiology"
        description="Complex cardiovascular conditions and treatment protocols"
        questionsCount={40}
        timeLimit={45}
        isPaid={true}
        isLocked={true}
        isFavorite={false}
        onStart={() => console.log('Starting cardiology quiz')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
      
      <QuizCard
        id="quiz-3"
        title="Pharmacology Basics"
        description="Introduction to drug classifications and mechanisms"
        questionsCount={30}
        timeLimit={25}
        isPaid={false}
        isLocked={false}
        isFavorite={false}
        completedAttempts={0}
        onStart={() => console.log('Starting pharmacology quiz')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
    </div>
  );
}