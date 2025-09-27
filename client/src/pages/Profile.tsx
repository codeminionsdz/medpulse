import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Upload, User } from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    avatarUrl: ""
  });
  const [stats, setStats] = useState({ quizzesCompleted: 0, examsTaken: 0, favorites: 0 });

  useEffect(() => {
    getProfile();
    getUserStats();
  }, []);

  const getProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);

        // Get profile data from users table
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setFormData({
            fullName: profile.username || "",
            email: user.email || "",
            avatarUrl: profile.avatar_url || ""
          });
        }
      }
    } catch (error: any) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserStats = async () => {
    if (!user) return;
    try {
      // Fetch quizzes completed (assuming a quizzes_results table)
      const { count: quizzesCount } = await supabase
        .from('quizzes_results')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Fetch exams taken (assuming exams_results table)
      const { count: examsCount } = await supabase
        .from('exams_results')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Fetch favorites (assuming favorites table)
      const { count: favoritesCount } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setStats({
        quizzesCompleted: quizzesCount || 0,
        examsTaken: examsCount || 0,
        favorites: favoritesCount || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    try {
      setUpdating(true);

      const avatarUrl = await uploadToCloudinary(file);

      // Update users table
      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: avatarUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setFormData(prev => ({ ...prev, avatarUrl }));
      setMessage("Avatar updated successfully!");
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setUpdating(true);

      // Update auth email if changed
      if (formData.email !== user.email) {
        const { error } = await supabase.auth.updateUser({
          email: formData.email
        });
        if (error) throw error;
      }

      // Update profile in users table
      const { error } = await supabase
        .from('users')
        .update({
          username: formData.fullName,
          avatar_url: formData.avatarUrl
        })
        .eq('id', user.id);

      if (error) throw error;

      setMessage("Profile updated successfully!");
      await getProfile(); // Refresh data
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Background with Real Image */}
      <section className="relative h-64 bg-gradient-to-r from-emerald-500 to-teal-600 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1920&h=400&fit=crop"
          alt="Medical professional background"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 flex items-end h-full px-4 py-8">
          <div className="text-white">
            <h1 className="text-4xl font-bold">My Profile</h1>
            <p className="mt-2 text-lg">Manage your medical learning journey</p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8 -mt-16 relative z-10">
        {/* Avatar and Stats */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="flex flex-col items-center md:items-start">
              <Avatar className="w-32 h-32 border-4 border-emerald-500 shadow-lg">
                <AvatarImage src={formData.avatarUrl} alt="Profile" />
                <AvatarFallback className="text-3xl bg-emerald-100 text-emerald-600">
                  <User className="w-16 h-16" />
                </AvatarFallback>
              </Avatar>
              <div className="relative mt-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={updating}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="flex items-center gap-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                  disabled={updating}
                >
                  {updating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  Update Avatar
                </Button>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{formData.fullName || 'Medical Student'}</h2>
              <p className="text-gray-600 mb-6">{formData.email}</p>

              {/* Stats Cards */}
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <Card className="p-4 bg-emerald-50 border-emerald-200">
                  <CardTitle className="text-sm font-medium text-emerald-700">Quizzes Completed</CardTitle>
                  <CardDescription className="text-2xl font-bold text-emerald-600">{stats.quizzesCompleted}</CardDescription>
                </Card>
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <CardTitle className="text-sm font-medium text-blue-700">Exams Taken</CardTitle>
                  <CardDescription className="text-2xl font-bold text-blue-600">{stats.examsTaken}</CardDescription>
                </Card>
                <Card className="p-4 bg-purple-50 border-purple-200">
                  <CardTitle className="text-sm font-medium text-purple-700">Favorites</CardTitle>
                  <CardDescription className="text-2xl font-bold text-purple-600">{stats.favorites}</CardDescription>
                </Card>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <Card className="shadow-lg rounded-xl">
          <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50">
            <CardTitle className="text-xl font-bold text-gray-900">Account Settings</CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name"
                  className="border-emerald-300 focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email"
                  className="border-emerald-300 focus:border-emerald-500"
                  required
                />
              </div>

              {message && (
                <Alert className={message.includes("successfully") ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}>
                  <AlertDescription>{message}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                disabled={updating}
              >
                {updating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
