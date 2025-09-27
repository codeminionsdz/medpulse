import { useState } from "react";
import { SubscriptionCard } from "@/components/subscription-card";
import { PaymentUpload } from "@/components/payment-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle, Clock, XCircle } from "lucide-react";

export default function StudentSubscriptions() {
  const [showPaymentUpload, setShowPaymentUpload] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);

  // Mock data - TODO: remove mock functionality
  const mockSubscriptions = [
    {
      id: "year1",
      name: "Year 1 Only",
      description: "Access to all Year 1 content",
      price: "$99",
      duration: "year",
      features: [
        "All Year 1 quizzes",
        "All Year 1 exams",
        "Progress tracking",
        "Favorites system",
        "Email support"
      ],
      currentStatus: "none" as const,
    },
    {
      id: "allyears",
      name: "All Years",
      description: "Complete access to all content",
      price: "$199",
      duration: "year",
      features: [
        "All years content",
        "All quizzes & exams",
        "Priority support",
        "Advanced analytics",
        "Study recommendations",
        "Offline downloads"
      ],
      isPopular: true,
      currentStatus: "pending" as const,
    },
    {
      id: "year2",
      name: "Year 2 Only",
      description: "Access to all Year 2 content",
      price: "$119",
      duration: "year",
      features: [
        "All Year 2 quizzes",
        "All Year 2 exams",
        "Progress tracking",
        "Favorites system",
        "Email support"
      ],
      currentStatus: "approved" as const,
    },
  ];

  const mockCurrentSubscriptions = [
    {
      id: "current-1",
      name: "Year 2 Only",
      status: "approved",
      expiresAt: "2024-12-31",
      price: "$119",
    },
    {
      id: "current-2",
      name: "All Years",
      status: "pending",
      submittedAt: "2024-01-15",
      price: "$199",
    },
  ];

  const handleSelectSubscription = (subscription: any) => {
    setSelectedSubscription(subscription);
    setShowPaymentUpload(true);
  };

  const handleUploadPayment = (file: File) => {
    console.log("Uploading payment proof:", file.name);
    setShowPaymentUpload(false);
    setSelectedSubscription(null);
    // Show success message
  };

  const handleCancelUpload = () => {
    setShowPaymentUpload(false);
    setSelectedSubscription(null);
  };

  const handleUploadProof = (subscriptionId: string) => {
    const subscription = mockSubscriptions.find(s => s.id === subscriptionId);
    if (subscription) {
      setSelectedSubscription(subscription);
      setShowPaymentUpload(true);
    }
  };

  if (showPaymentUpload && selectedSubscription) {
    return (
      <div className="p-6">
        <PaymentUpload
          subscriptionName={selectedSubscription.name}
          amount={selectedSubscription.price}
          onUpload={handleUploadPayment}
          onCancel={handleCancelUpload}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Subscriptions</h1>
        <p className="text-muted-foreground mt-2">
          Choose your subscription plan to unlock premium content
        </p>
      </div>

      {/* Current Subscriptions */}
      {mockCurrentSubscriptions.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Subscriptions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockCurrentSubscriptions.map((subscription) => (
              <Card key={subscription.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{subscription.name}</CardTitle>
                    <Badge 
                      className={
                        subscription.status === "approved" 
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : subscription.status === "pending"
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }
                    >
                      {subscription.status === "approved" && <CheckCircle className="h-3 w-3 mr-1" />}
                      {subscription.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                      {subscription.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                      {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">{subscription.price}</div>
                  {subscription.status === "approved" && subscription.expiresAt && (
                    <p className="text-sm text-muted-foreground">
                      Expires on {new Date(subscription.expiresAt).toLocaleDateString()}
                    </p>
                  )}
                  {subscription.status === "pending" && subscription.submittedAt && (
                    <p className="text-sm text-muted-foreground">
                      Submitted on {new Date(subscription.submittedAt).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockSubscriptions.map((subscription) => (
            <SubscriptionCard
              key={subscription.id}
              {...subscription}
              onSelect={() => handleSelectSubscription(subscription)}
              onUploadProof={() => handleUploadProof(subscription.id)}
            />
          ))}
        </div>
      </div>

      {/* Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">To complete your subscription:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Select your preferred plan</li>
                <li>Make payment via bank transfer or mobile money</li>
                <li>Upload payment receipt/screenshot</li>
                <li>Wait for admin approval (24-48 hours)</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Benefits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">With your subscription you get:</p>
              <ul className="space-y-1">
                <li>• Unlimited access to premium content</li>
                <li>• Detailed progress analytics</li>
                <li>• Priority customer support</li>
                <li>• Regular content updates</li>
                <li>• Mobile app access</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}