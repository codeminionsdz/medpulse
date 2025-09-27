import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit, 
  Trash2,
  Calendar 
} from "lucide-react";

interface Year {
  id: string;
  name: string;
  description: string | null;
  order: number;
  created_at: string;
}

export default function AdminYears() {
  const queryClient = useQueryClient();
  const [newYearName, setNewYearName] = useState("");
  const [newYearDescription, setNewYearDescription] = useState("");
  const [editingYear, setEditingYear] = useState<Year | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Fetch all years
  const { data: years, isLoading, error } = useQuery<Year[]>({
    queryKey: ["years"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("years")
        .select("*")
        .order("order");
      if (error) throw error;
      return data || [];
    },
  });

  // Create year mutation
  const createMutation = useMutation({
    mutationFn: async (yearData: { name: string; description?: string | null; order: number }) => {
      const { data, error } = await supabase
        .from("years")
        .insert([yearData])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["years"] });
      setNewYearName("");
      setNewYearDescription("");
    },
  });

  // Update year mutation
  const updateMutation = useMutation({
    mutationFn: async (yearData: { id: string; name: string; description?: string | null }) => {
      const { data, error } = await supabase
        .from("years")
        .update(yearData)
        .eq("id", yearData.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["years"] });
      setEditingYear(null);
      setEditName("");
      setEditDescription("");
    },
  });

  // Delete year mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("years")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["years"] });
    },
  });

  const handleCreate = () => {
    if (!newYearName.trim()) return;
    createMutation.mutate({
      name: newYearName.trim(),
      description: newYearDescription.trim() || null,
      order: years?.length ? Math.max(...years.map(y => y.order)) + 1 : 1,
    });
  };

  const handleEdit = (year: Year) => {
    setEditingYear(year);
    setEditName(year.name);
    setEditDescription(year.description || "");
  };

  const handleUpdate = () => {
    if (!editingYear || !editName.trim()) return;
    updateMutation.mutate({
      id: editingYear.id,
      name: editName.trim(),
      description: editDescription.trim() || null,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this year? This will also delete associated modules.")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-6">Loading years...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Years</h1>
          <p className="text-muted-foreground">Create, edit, and delete academic years</p>
        </div>
        <Button onClick={handleCreate} disabled={createMutation.isPending}>
          <Plus className="h-4 w-4 mr-2" />
          Add Year
        </Button>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Year</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Year name (e.g., Year 1)"
              value={newYearName}
              onChange={(e) => setNewYearName(e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              value={newYearDescription}
              onChange={(e) => setNewYearDescription(e.target.value)}
            />
            <div className="flex items-end space-x-2">
              <Button
                onClick={handleCreate}
                disabled={!newYearName.trim() || createMutation.isPending}
                className="flex-1"
              >
                Create
              </Button>
            </div>
          </div>
          {createMutation.error && (
            <p className="text-red-500 text-sm">{createMutation.error.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Years List */}
      <Card>
        <CardHeader>
          <CardTitle>Academic Years</CardTitle>
        </CardHeader>
        <CardContent>
          {years && years.length > 0 ? (
            <div className="space-y-4">
              {years.map((year) => (
                <div key={year.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h3 className="font-semibold">{year.name}</h3>
                      {year.description && <p className="text-sm text-muted-foreground">{year.description}</p>}
                      <p className="text-xs text-muted-foreground">Order: {year.order} | Created: {new Date(year.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(year)}
                      disabled={updateMutation.isPending}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(year.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No years created yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editingYear && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Year: {editingYear.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Year name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <Input
                placeholder="Description (optional)"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
              <div className="flex items-end space-x-2">
                <Button
                  onClick={handleUpdate}
                  disabled={!editName.trim() || updateMutation.isPending}
                  className="flex-1"
                >
                  Update
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingYear(null);
                    setEditName("");
                    setEditDescription("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
            {updateMutation.error && (
              <p className="text-red-500 text-sm">{updateMutation.error.message}</p>
            )}
          </CardContent>
        </Card>
      )}

      {deleteMutation.error && (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          Delete error: {deleteMutation.error.message}
        </div>
      )}
    </div>
  );
}
