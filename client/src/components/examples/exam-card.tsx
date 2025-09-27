import { ExamCard } from '../exam-card';

export default function ExamCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      <ExamCard
        id="exam-1"
        title="Midterm Anatomy Exam"
        description="Comprehensive exam covering all anatomy modules from the first half of the semester"
        timeLimit={120}
        isPaid={false}
        isLocked={false}
        isFavorite={true}
        hasAttempted={true}
        lastScore={78}
        status="graded"
        onStart={() => console.log('Starting anatomy exam')}
        onDownload={() => console.log('Downloading exam')}
        onUpload={() => console.log('Uploading answer')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
      
      <ExamCard
        id="exam-2"
        title="Advanced Cardiology Assessment"
        description="In-depth evaluation of cardiovascular system knowledge and clinical applications"
        timeLimit={180}
        isPaid={true}
        isLocked={true}
        isFavorite={false}
        hasAttempted={false}
        status="not_started"
        onStart={() => console.log('Starting cardiology exam')}
        onDownload={() => console.log('Downloading exam')}
        onUpload={() => console.log('Uploading answer')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
      
      <ExamCard
        id="exam-3"
        title="Pharmacology Final"
        description="Final examination covering drug interactions and clinical pharmacology"
        timeLimit={150}
        isPaid={false}
        isLocked={false}
        isFavorite={false}
        hasAttempted={true}
        status="submitted"
        onStart={() => console.log('Starting pharmacology exam')}
        onDownload={() => console.log('Downloading exam')}
        onUpload={() => console.log('Uploading answer')}
        onToggleFavorite={() => console.log('Toggled favorite')}
      />
    </div>
  );
}