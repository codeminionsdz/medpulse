import { SubscriptionCard } from '../subscription-card';

export default function SubscriptionCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
      <SubscriptionCard
        id="year1"
        name="Year 1 Only"
        description="Access to all Year 1 content"
        price="$99"
        duration="year"
        features={[
          "All Year 1 quizzes",
          "All Year 1 exams",
          "Progress tracking",
          "Favorites system",
          "Email support"
        ]}
        currentStatus="none"
        onSelect={() => console.log('Selected Year 1 plan')}
        onUploadProof={() => console.log('Upload payment proof')}
      />
      
      <SubscriptionCard
        id="allyears"
        name="All Years"
        description="Complete access to all content"
        price="$199"
        duration="year"
        features={[
          "All years content",
          "All quizzes & exams",
          "Priority support",
          "Advanced analytics",
          "Study recommendations",
          "Offline downloads"
        ]}
        isPopular={true}
        currentStatus="pending"
        onSelect={() => console.log('Selected All Years plan')}
        onUploadProof={() => console.log('Upload payment proof')}
      />
      
      <SubscriptionCard
        id="year2"
        name="Year 2 Only"
        description="Access to all Year 2 content"
        price="$119"
        duration="year"
        features={[
          "All Year 2 quizzes",
          "All Year 2 exams",
          "Progress tracking",
          "Favorites system",
          "Email support"
        ]}
        currentStatus="approved"
        onSelect={() => console.log('Selected Year 2 plan')}
        onUploadProof={() => console.log('Upload payment proof')}
      />
    </div>
  );
}