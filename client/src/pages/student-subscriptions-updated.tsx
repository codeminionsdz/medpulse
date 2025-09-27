import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { SubscriptionCard } from "@/components/subscription-card";
import { PaymentUpload } from "@/components/payment-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle, Clock, XCircle } from "lucide-react";

export default function StudentSubscriptions() {
  const [showPaymentUpload, setShowPaymentUpload] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);

  const { data: subscriptionOffers } = useQuery({
    queryKey: ["subscription-offers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscription_offers")
        .select("*");
      if (error) throw error;
      return data;
    },
  });

  const { data: currentSubscriptions } = useQuery({
    queryKey: ["current-subscriptions"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          subscription_offers (*)
        `)
        .eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
  });

  const handleSelectSubscription = (subscription: any) => {
    setSelectedSubscription(subscription);
    setShowPaymentUpload(true);
  };

  const handleUploadPayment = async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const paymentUrl = await uploadToCloudinary(file);

      // Create subscription record
      const { error } = await supabase
        .from("subscriptions")
        .insert({
          user_id: user.id,
          offer_id: selectedSubscription.id,
          payment_proof_url: paymentUrl,
          status: "pending",
        });

      if (error) throw error;

      setShowPaymentUpload(false);
      setSelectedSubscription(null);
      // Refresh data
      window.location.reload();
    } catch (error: any) {
      console.error("Upload failed:", error);
      alert("Upload failed: " + error.message);
    }
  };

  const handleCancelUpload = () => {
    setShowPaymentUpload(false);
    setSelectedSubscription(null);
  };

  const handleUploadProof = (subscriptionId: string) => {
    const subscription = subscriptionOffers?.find((s: any) => s.id === subscriptionId);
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
      {currentSubscriptions && currentSubscriptions.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Subscriptions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSubscriptions.map((subscription: any) => (
              <Card key={subscription.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{subscription.subscription_offers?.name}</CardTitle>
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
                  <div className="text-2xl font-bold mb-2">{subscription.subscription_offers?.price}</div>
                  {subscription.status === "approved" && subscription.approved_at && (
                    <p className="text-sm text-muted-foreground">
                      Approved on {new Date(subscription.approved_at).toLocaleDateString()}
                    </p>
                  )}
                  {subscription.status === "pending" && subscription.created_at && (
                    <p className="text-sm text-muted-foreground">
                      Submitted on {new Date(subscription.created_at).toLocaleDateString()}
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
          {subscriptionOffers && subscriptionOffers.length > 0 ? (
            subscriptionOffers.map((subscription: any) => (
              <SubscriptionCard
                key={subscription.id}
                {...subscription}
                onSelect={() => handleSelectSubscription(subscription)}
                onUploadProof={() => handleUploadProof(subscription.id)}
              />
            ))
          ) : (
            <p className="text-muted-foreground col-span-full text-center py-8">
              No subscription plans available.
            </p>
          )}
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
              <p className="mb-2 font-semibold mt-4">CCP Account Details:</p>
              <div className="space-y-1 text-sm">
                <p><strong>Account Number:</strong> 0027920238</p>
                <p><strong>Key:</strong> 59</p>
                <p><strong>Name:</strong> M. YAHOUM MOHAMED AMINE</p>
                <p><strong>Address:</strong> HAY BOUNAAMA AMOURAH</p>
                <p className="text-red-600 font-medium">Please send the payment amount to this account only.</p>
              </div>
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
