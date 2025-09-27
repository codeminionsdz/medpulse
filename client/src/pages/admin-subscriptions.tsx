import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  BookOpen,
  Calendar 
} from "lucide-react";

interface Subscription {
  id: string;
  user_id: string;
  module_id: string;
  status: string;
  created_at: string;
  user: {
    email: string;
    name: string | null;
  };
  module: {
    name: string;
    year: {
      name: string;
    };
  };
}

export default function AdminSubscriptions() {
  // Fetch all subscriptions with user and module joins
  const { data: subscriptions, isLoading, error } = useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          user:users(email, name),
          module:modules(name, year:years(name))
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "approved":
        return <Badge variant="default">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) return <div className="p-6">Loading subscriptions...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Subscriptions</h1>
        <p className="text-muted-foreground">View all student subscriptions to modules</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {subscriptions && subscriptions.length > 0 ? (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h3 className="font-semibold">{sub.user.name || sub.user.email}</h3>
                      <p className="text-sm text-muted-foreground">{sub.user.email}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <BookOpen className="h-4 w-4" />
                        <span className="text-sm">{sub.module.year.name} - {sub.module.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        <span className="text-xs text-muted-foreground">Subscribed: {new Date(sub.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(sub.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No subscriptions yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
