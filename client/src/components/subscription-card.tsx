import { Check, Crown, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SubscriptionCardProps {
  id: string;
  name: string;
  description: string;
  price: string;
  duration: string;
  features: string[];
  isPopular?: boolean;
  currentStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  onSelect?: () => void;
  onUploadProof?: () => void;
}

export function SubscriptionCard({
  id,
  name,
  description,
  price,
  duration,
  features,
  isPopular = false,
  currentStatus = 'none',
  onSelect,
  onUploadProof,
}: SubscriptionCardProps) {
  const getStatusBadge = () => {
    switch (currentStatus) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Pending Review</Badge>;
      case 'approved':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Active</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return null;
    }
  };

  const getActionButton = () => {
    switch (currentStatus) {
      case 'pending':
        return (
          <Button
            variant="outline"
            className="w-full"
            onClick={onUploadProof}
            data-testid={`button-upload-proof-${id}`}
          >
            <Upload className="h-4 w-4 mr-2" />
            Update Payment Proof
          </Button>
        );
      case 'approved':
        return (
          <Button
            variant="secondary"
            className="w-full"
            disabled
            data-testid={`button-active-${id}`}
          >
            <Check className="h-4 w-4 mr-2" />
            Active Subscription
          </Button>
        );
      case 'rejected':
        return (
          <Button
            className="w-full"
            onClick={onSelect}
            data-testid={`button-resubscribe-${id}`}
          >
            Try Again
          </Button>
        );
      default:
        return (
          <Button
            className="w-full"
            onClick={onSelect}
            data-testid={`button-subscribe-${id}`}
          >
            Select Plan
          </Button>
        );
    }
  };

  return (
    <Card className={`relative ${isPopular ? 'border-sidebar-accent shadow-lg' : ''} hover-elevate`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-sidebar-accent text-sidebar-accent-foreground">
            <Crown className="h-3 w-3 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}
      
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{name}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
          {getStatusBadge()}
        </div>
        
        <div className="mt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{price}</span>
            <span className="text-muted-foreground">/ {duration}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-3">
              <Check className="h-4 w-4 text-sidebar-accent flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter>
        {getActionButton()}
      </CardFooter>
    </Card>
  );
}