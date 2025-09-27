import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit, 
  Trash2,
  FileText 
} from "lucide-react";

interface Year {
  id: string;
  name: string;
}

interface Module {
  id: string;
  name: string;
  year_id: string;
  year: Year;
}

interface Exam {
  id: string;
  title: string;
  description: string | null;
  module_id: string;
  exam_file_url: string | null;
  created_at: string;
  module: Module;
}

export default function AdminExams() {
  const queryClient = useQueryClient();
  const [newExamTitle, setNewExamTitle] = useState("");
  const [newExamDescription, setNewExamDescription] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [newExamFile, setNewExamFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [newFileUrl, setNewFileUrl] = useState("");
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editModuleId, setEditModuleId] = useState("");
  const [editExamFile, setEditExamFile] = useState<File | null>(null);
  const [editFileUrl, setEditFileUrl] = useState("");

  // Fetch modules with year join
  const { data: modules } = useQuery<Module[]>({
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

  // Fetch all exams with module join
  const { data: exams, isLoading, error } = useQuery<Exam[]>({
    queryKey: ["exams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams")
        .select(`
          *,
          module:modules(name, year_id),
          year:modules!year_id(year:name)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Create exam mutation
  const createMutation = useMutation({
    mutationFn: async (examData: { title: string; description?: string | null; module_id: string; exam_file_url?: string | null }) => {
      const { data, error } = await supabase
        .from("exams")
        .insert([examData])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exams"] });
      setNewExamTitle("");
      setNewExamDescription("");
      setSelectedModuleId("");
      setNewExamFile(null);
      setNewFileUrl("");
    },
  });

  // Update exam mutation
  const updateMutation = useMutation({
    mutationFn: async (examData: { id: string; title: string; description?: string | null; module_id: string; exam_file_url?: string | null }) => {
      const { data, error } = await supabase
        .from("exams")
        .update(examData)
        .eq("id", examData.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exams"] });
      setEditingExam(null);
      setEditTitle("");
      setEditDescription("");
      setEditModuleId("");
      setEditExamFile(null);
      setEditFileUrl("");
    },
  });

  // Delete exam mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("exams")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
  });

  const handleFileUpload = async (file: File, isEdit = false) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      if (isEdit) setEditFileUrl(url);
      else setNewFileUrl(url);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = () => {
    if (!newExamTitle.trim() || !selectedModuleId) return;
    createMutation.mutate({
      title: newExamTitle.trim(),
      description: newExamDescription.trim() || null,
      module_id: selectedModuleId,
      exam_file_url: newFileUrl || null,
    });
  };

  const handleEdit = (exam: Exam) => {
    setEditingExam(exam);
    setEditTitle(exam.title);
    setEditDescription(exam.description || "");
    setEditModuleId(exam.module_id);
    setEditFileUrl(exam.exam_file_url || "");
  };

  const handleUpdate = () => {
    if (!editingExam || !editTitle.trim() || !editModuleId) return;
    updateMutation.mutate({
      id: editingExam.id,
      title: editTitle.trim(),
      description: editDescription.trim() || null,
      module_id: editModuleId,
      exam_file_url: editFileUrl || null,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this exam?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="p-6">Loading exams...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Exams</h1>
          <p className="text-muted-foreground">Create, edit, and delete exams with file uploads</p>
        </div>
        <Button onClick={handleCreate} disabled={createMutation.isPending}>
          <Plus className="h-4 w-4 mr-2" />
          Add Exam
        </Button>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Exam</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select value={selectedModuleId} onValueChange={setSelectedModuleId}>
              <SelectTrigger>
                <SelectValue placeholder="Select Module" />
              </SelectTrigger>
              <SelectContent>
                {modules?.map(module => (
                  <SelectItem key={module.id} value={module.id}>{module.year.name} - {module.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Exam title"
              value={newExamTitle}
              onChange={(e) => setNewExamTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description (optional)"
              value={newExamDescription}
              onChange={(e) => setNewExamDescription(e.target.value)}
            />
            <Input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setNewExamFile(file);
                  handleFileUpload(file, false);
                }
              }}
              disabled={uploading}
            />
            {newFileUrl && (
              <a href={newFileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                Uploaded: {newFileUrl.split('/').pop()}
              </a>
            )}
          </div>
          <Button
            onClick={handleCreate}
            disabled={!newExamTitle.trim() || !selectedModuleId || createMutation.isPending || uploading}
          >
            Create Exam
          </Button>
          {createMutation.error && (
            <p className="text-red-500 text-sm">{createMutation.error.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Exams List */}
      <Card>
        <CardHeader>
          <CardTitle>Exams</CardTitle>
        </CardHeader>
        <CardContent>
          {exams && exams.length > 0 ? (
            <div className="space-y-4">
              {exams.map((exam) => (
                <div key={exam.id} className="flex items-start justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold">{exam.title}</h3>
                      {exam.exam_file_url && <Badge variant="secondary">File Attached</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">Module: {exam.module.name} ({exam.module.year.name})</p>
                    {exam.description && <p className="text-sm text-muted-foreground">{exam.description}</p>}
                    {exam.exam_file_url && (
                      <a href={exam.exam_file_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline text-sm">
                        View File
                      </a>
                    )}
                    <p className="text-xs text-muted-foreground">Created: {new Date(exam.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(exam)}
                      disabled={updateMutation.isPending}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(exam.id)}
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
            <p className="text-muted-foreground">No exams created yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editingExam && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Exam: {editingExam.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select value={editModuleId} onValueChange={setEditModuleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Module" />
                </SelectTrigger>
                <SelectContent>
                  {modules?.map(module => (
                    <SelectItem key={module.id} value={module.id}>{module.year.name} - {module.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Exam title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <Textarea
                placeholder="Description (optional)"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
              <Input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setEditExamFile(file);
                    handleFileUpload(file, true);
                  }
                }}
                disabled={uploading}
              />
              {editFileUrl && (
                <a href={editFileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                  Uploaded: {editFileUrl.split('/').pop()}
                </a>
              )}
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={handleUpdate}
                disabled={!editTitle.trim() || !editModuleId || updateMutation.isPending || uploading}
              >
                Update Exam
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEditingExam(null);
                  setEditTitle("");
                  setEditDescription("");
                  setEditModuleId("");
                  setEditExamFile(null);
                  setEditFileUrl("");
                }}
              >
                Cancel
              </Button>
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
