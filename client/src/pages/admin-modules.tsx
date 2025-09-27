import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Plus, 
  Edit, 
  Trash2,
  Book 
} from "lucide-react";

interface Year {
  id: string;
  name: string;
}

interface Module {
  id: string;
  year_id: string;
  name: string;
  description: string | null;
  order: number;
  created_at: string;
  year: Year;
}

export default function AdminModules() {
  const queryClient = useQueryClient();
  const [newModuleName, setNewModuleName] = useState("");
  const [newModuleDescription, setNewModuleDescription] = useState("");
  const [selectedYearId, setSelectedYearId] = useState("");
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editYearId, setEditYearId] = useState("");

  // Fetch all years for select
  const { data: years } = useQuery<Year[]>({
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

  // Fetch all modules with year join
  const { data: modules, isLoading, error } = useQuery<Module[]>({
    queryKey: ["modules"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("modules")
        .select(`
          *,
          year:years(name)
        `)
        .order("year.order, order");
      if (error) throw error;
      return data || [];
    },
  });

  // Create module mutation
  const createMutation = useMutation({
    mutationFn: async (moduleData: { year_id: string; name: string; description?: string | null; order: number }) => {
      const { data, error } = await supabase
        .from("modules")
        .insert([moduleData])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
      setNewModuleName("");
      setNewModuleDescription("");
      setSelectedYearId("");
    },
  });

  // Update module mutation
  const updateMutation = useMutation({
    mutationFn: async (moduleData: { id: string; year_id: string; name: string; description?: string | null }) => {
      const { data, error } = await supabase
        .from("modules")
        .update(moduleData)
        .eq("id", moduleData.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
      setEditingModule(null);
      setEditName("");
      setEditDescription("");
      setEditYearId("");
    },
  });

  // Delete module mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("modules")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });

  const handleCreate = () => {
    if (!newModuleName.trim() || !selectedYearId) return;
    const yearModules = modules?.filter(m => m.year_id === selectedYearId) || [];
    createMutation.mutate({
      year_id: selectedYearId,
      name: newModuleName.trim(),
      description: newModuleDescription.trim() || null,
      order: yearModules.length ? Math.max(...yearModules.map(m => m.order)) + 1 : 1,
    });
  };

  const handleEdit = (module: Module) => {
    setEditingModule(module);
    setEditName(module.name);
    setEditDescription(module.description || "");
    setEditYearId(module.year_id);
  };

  const handleUpdate = () => {
    if (!editingModule || !editName.trim() || !editYearId) return;
    updateMutation.mutate({
      id: editingModule.id,
      year_id: editYearId,
      name: editName.trim(),
      description: editDescription.trim() || null,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this module?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-6">Loading modules...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Modules</h1>
          <p className="text-muted-foreground">Create, edit, and delete modules for each year</p>
        </div>
        <Button onClick={handleCreate} disabled={createMutation.isPending}>
          <Plus className="h-4 w-4 mr-2" />
          Add Module
        </Button>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Module</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={selectedYearId} onValueChange={setSelectedYearId}>
              <SelectTrigger>
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent>
                {years?.map(year => (
                  <SelectItem key={year.id} value={year.id}>{year.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Module name (e.g., Anatomy)"
              value={newModuleName}
              onChange={(e) => setNewModuleName(e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              value={newModuleDescription}
              onChange={(e) => setNewModuleDescription(e.target.value)}
            />
            <div className="flex items-end">
              <Button
                onClick={handleCreate}
                disabled={!newModuleName.trim() || !selectedYearId || createMutation.isPending}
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

      {/* Modules List */}
      <Card>
        <CardHeader>
          <CardTitle>Modules</CardTitle>
        </CardHeader>
        <CardContent>
          {modules && modules.length > 0 ? (
            <div className="space-y-4">
              {modules.map((module) => (
                <div key={module.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Book className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h3 className="font-semibold">{module.name}</h3>
                      <p className="text-sm text-muted-foreground">Year: {module.year.name}</p>
                      {module.description && <p className="text-sm text-muted-foreground">{module.description}</p>}
                      <p className="text-xs text-muted-foreground">Order: {module.order} | Created: {new Date(module.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(module)}
                      disabled={updateMutation.isPending}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(module.id)}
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
            <p className="text-muted-foreground">No modules created yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editingModule && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Module: {editingModule.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select value={editYearId} onValueChange={setEditYearId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {years?.map(year => (
                    <SelectItem key={year.id} value={year.id}>{year.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Module name"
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
                  disabled={!editName.trim() || !editYearId || updateMutation.isPending}
                  className="flex-1"
                >
                  Update
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingModule(null);
                    setEditName("");
                    setEditDescription("");
                    setEditYearId("");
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
