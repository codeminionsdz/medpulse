import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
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
  BookOpen 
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

interface Question {
  text: string;
  options: string[];
  correct_answer: number; // index of correct option
}

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  module_id: string;
  created_at: string;
  module: Module;
  questions: Question[];
}

export default function AdminQuizzes() {
  const queryClient = useQueryClient();
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizDescription, setNewQuizDescription] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [newQuestions, setNewQuestions] = useState<Question[]>([{ text: "", options: ["", "", "", ""], correct_answer: 0 }]);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editModuleId, setEditModuleId] = useState("");
  const [editQuestions, setEditQuestions] = useState<Question[]>([]);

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

  // Fetch all quizzes with module and questions join
  const { data: quizzes, isLoading, error } = useQuery<Quiz[]>({
    queryKey: ["quizzes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select(`
          *,
          module:modules(name, year_id),
          questions:questions!inner(text, options, correct_answer)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Create quiz mutation
  const createMutation = useMutation({
    mutationFn: async (quizData: { title: string; description?: string | null; module_id: string }) => {
      // Insert quiz
      const { data: quiz, error: quizError } = await supabase
        .from("quizzes")
        .insert([quizData])
        .select()
        .single();
      if (quizError) throw quizError;

      // Batch insert questions
      if (newQuestions.length > 0 && newQuestions.some(q => q.text.trim())) {
        const questionsData = newQuestions.map(q => ({
          quiz_id: quiz.id,
          text: q.text.trim(),
          options: q.options,
          correct_answer: q.correct_answer,
        }));
        const { error: questionsError } = await supabase
          .from("questions")
          .insert(questionsData);
        if (questionsError) throw questionsError;
      }

      return { ...quiz, questions: newQuestions };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      setNewQuizTitle("");
      setNewQuizDescription("");
      setSelectedModuleId("");
      setNewQuestions([{ text: "", options: ["", "", "", ""], correct_answer: 0 }]);
    },
  });

  // Update quiz mutation
  const updateMutation = useMutation({
    mutationFn: async (quizData: { id: string; title: string; description?: string | null; module_id: string }) => {
      // Update quiz
      const { data: quiz, error: quizError } = await supabase
        .from("quizzes")
        .update(quizData)
        .eq("id", quizData.id)
        .select()
        .single();
      if (quizError) throw quizError;

      // Delete old questions
      const { error: deleteError } = await supabase
        .from("questions")
        .delete()
        .eq("quiz_id", quizData.id);
      if (deleteError) throw deleteError;

      // Insert new questions
      if (editQuestions.length > 0 && editQuestions.some(q => q.text.trim())) {
        const questionsData = editQuestions.map(q => ({
          quiz_id: quizData.id,
          text: q.text.trim(),
          options: q.options,
          correct_answer: q.correct_answer,
        }));
        const { error: questionsError } = await supabase
          .from("questions")
          .insert(questionsData);
        if (questionsError) throw questionsError;
      }

      return { ...quiz, questions: editQuestions };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      setEditingQuiz(null);
      setEditTitle("");
      setEditDescription("");
      setEditModuleId("");
      setEditQuestions([]);
    },
  });

  // Delete quiz mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // Delete questions first
      const { error: deleteQuestionsError } = await supabase
        .from("questions")
        .delete()
        .eq("quiz_id", id);
      if (deleteQuestionsError) throw deleteQuestionsError;

      // Delete quiz
      const { error } = await supabase
        .from("quizzes")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
    },
  });

  const handleCreate = () => {
    if (!newQuizTitle.trim() || !selectedModuleId || newQuestions.length === 0) return;
    createMutation.mutate({
      title: newQuizTitle.trim(),
      description: newQuizDescription.trim() || null,
      module_id: selectedModuleId,
    });
  };

  const handleEdit = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setEditTitle(quiz.title);
    setEditDescription(quiz.description || "");
    setEditModuleId(quiz.module_id);
    setEditQuestions(quiz.questions || []);
  };

  const handleUpdate = () => {
    if (!editingQuiz || !editTitle.trim() || !editModuleId || editQuestions.length === 0) return;
    updateMutation.mutate({
      id: editingQuiz.id,
      title: editTitle.trim(),
      description: editDescription.trim() || null,
      module_id: editModuleId,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this quiz and its questions?")) {
      deleteMutation.mutate(id);
    }
  };

  const addQuestion = (isEdit = false) => {
    const questions = isEdit ? [...editQuestions] : [...newQuestions];
    questions.push({ text: "", options: ["", "", "", ""], correct_answer: 0 });
    if (isEdit) setEditQuestions(questions);
    else setNewQuestions(questions);
  };

  const updateQuestion = (index: number, field: keyof Question, value: any, isEdit = false) => {
    const questions = isEdit ? [...editQuestions] : [...newQuestions];
    if (field === "options") {
      questions[index].options = value;
    } else {
      (questions[index] as any)[field] = value;
    }
    if (isEdit) setEditQuestions(questions);
    else setNewQuestions(questions);
  };

  const removeQuestion = (index: number, isEdit = false) => {
    const questions = isEdit ? [...editQuestions] : [...newQuestions];
    questions.splice(index, 1);
    if (isEdit) setEditQuestions(questions);
    else setNewQuestions(questions);
  };

  const renderQuestionForm = (questions: Question[], setQuestions: (q: Question[]) => void, isEdit: boolean) => (
    <div className="space-y-4">
      {questions.map((q, index) => (
        <div key={index} className="border p-4 rounded-lg space-y-2">
          <Input
            placeholder={`Question ${index + 1} text`}
            value={q.text}
            onChange={(e) => updateQuestion(index, "text", e.target.value, isEdit)}
          />
          <div className="grid grid-cols-4 gap-2">
            {q.options.map((opt, optIndex) => (
              <Input
                key={optIndex}
                placeholder={`Option ${optIndex + 1}`}
                value={opt}
                onChange={(e) => {
                  const newOptions = [...q.options];
                  newOptions[optIndex] = e.target.value;
                  updateQuestion(index, "options", newOptions, isEdit);
                }}
              />
            ))}
          </div>
          <Select value={q.correct_answer.toString()} onValueChange={(val) => updateQuestion(index, "correct_answer", parseInt(val), isEdit)}>
            <SelectTrigger>
              <SelectValue placeholder="Correct answer" />
            </SelectTrigger>
            <SelectContent>
              {q.options.map((_, i) => (
                <SelectItem key={i} value={i.toString()}>Option {i + 1}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => removeQuestion(index, isEdit)}
          >
            Remove Question
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => addQuestion(isEdit)}>
        Add Question
      </Button>
    </div>
  );

  if (isLoading) return <div className="p-6">Loading quizzes...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error.message}</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Quizzes</h1>
          <p className="text-muted-foreground">Create, edit, and delete quizzes with questions</p>
        </div>
        <Button onClick={handleCreate} disabled={createMutation.isPending}>
          <Plus className="h-4 w-4 mr-2" />
          Add Quiz
        </Button>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Quiz</CardTitle>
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
              placeholder="Quiz title"
              value={newQuizTitle}
              onChange={(e) => setNewQuizTitle(e.target.value)}
            />
            <Textarea
              placeholder="Description (optional)"
              value={newQuizDescription}
              onChange={(e) => setNewQuizDescription(e.target.value)}
            />
          </div>
          {renderQuestionForm(newQuestions, setNewQuestions, false)}
          <Button
            onClick={handleCreate}
            disabled={!newQuizTitle.trim() || !selectedModuleId || createMutation.isPending}
          >
            Create Quiz
          </Button>
          {createMutation.error && (
            <p className="text-red-500 text-sm">{createMutation.error.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Quizzes List */}
      <Card>
        <CardHeader>
          <CardTitle>Quizzes</CardTitle>
        </CardHeader>
        <CardContent>
          {quizzes && quizzes.length > 0 ? (
            <div className="space-y-4">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="flex items-start justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold">{quiz.title}</h3>
                      <Badge variant="secondary">{quiz.questions.length} questions</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Module: {quiz.module.name} ({quiz.module.year.name})</p>
                    {quiz.description && <p className="text-sm text-muted-foreground">{quiz.description}</p>}
                    <p className="text-xs text-muted-foreground">Created: {new Date(quiz.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(quiz)}
                      disabled={updateMutation.isPending}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(quiz.id)}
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
            <p className="text-muted-foreground">No quizzes created yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editingQuiz && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Quiz: {editingQuiz.title}</CardTitle>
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
                placeholder="Quiz title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <Textarea
                placeholder="Description (optional)"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            {renderQuestionForm(editQuestions, setEditQuestions, true)}
            <div className="flex space-x-2">
              <Button
                onClick={handleUpdate}
                disabled={!editTitle.trim() || !editModuleId || updateMutation.isPending}
              >
                Update Quiz
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEditingQuiz(null);
                  setEditTitle("");
                  setEditDescription("");
                  setEditModuleId("");
                  setEditQuestions([]);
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
