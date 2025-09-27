import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  BookOpen,
  Calendar,
  Check,
  X 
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

export default function AdminPayments() {
  const queryClient = useQueryClient();

  // Fetch pending subscriptions
  const { data: pendingSubscriptions, isLoading, error } = useQuery<Subscription[]>({
    queryKey: ["pending-subscriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          user:users(email, name),
          module:modules(name, year:years(name))
        `)
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("subscriptions")
        .update({ status: "approved" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("subscriptions")
        .update({ status: "rejected" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });

  const handleApprove = (id: string) => {
    if (confirm("Approve this subscription?")) {
      approveMutation.mutate(id);
    }
  };

  const handleReject = (id: string) => {
    if (confirm("Reject this subscription?")) {
      rejectMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-6">Loading pending payments...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Payments</h1>
        <p className="text-muted-foreground">Review and approve/reject pending subscriptions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingSubscriptions && pendingSubscriptions.length > 0 ? (
            <div className="space-y-4">
              {pendingSubscriptions.map((sub) => (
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
                        <span className="text-xs text-muted-foreground">Requested: {new Date(sub.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">Pending</Badge>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleApprove(sub.id)}
                      disabled={approveMutation.isPending}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleReject(sub.id)}
                      disabled={rejectMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No pending payments.</p>
          )}
        </CardContent>
      </Card>

      {(approveMutation.error || rejectMutation.error) && (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          Error: {approveMutation.error?.message || rejectMutation.error?.message}
        </div>
      )}
    </div>
  );
}
