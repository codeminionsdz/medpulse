import { StatsOverview } from '../stats-overview';

export default function StatsOverviewExample() {
  return (
    <div className="p-4">
      <StatsOverview
        totalQuizzes={15}
        completedQuizzes={12}
        averageScore={82}
        totalExams={8}
        completedExams={6}
        favoriteItems={7}
      />
    </div>
  );
}