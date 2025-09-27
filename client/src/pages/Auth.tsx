import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, HeartPulse, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("signup");
  const [currentImage, setCurrentImage] = useState(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const medicalImages = [
    "https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % medicalImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [medicalImages.length]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x - rect.width / 2);
    mouseY.set(y - rect.height / 2);
  };

  const springX = useSpring(mouseX, { stiffness: 50, damping: 15 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 15 });

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Create user profile in users table
        const { error: profileError } = await supabase
          .from('users')
          .insert([
            {
              id: data.user.id,
              email: email,
              username: email.split('@')[0], // Use email prefix as username
              role: 'student'
            }
          ]);

        if (profileError) {
          console.error('Error creating user profile:', profileError);
          throw new Error('Profile creation failed');
        }

        setSuccess(true);
        toast({ title: "Account created successfully!", description: "Welcome to MedPulse Academy!" });
        setTimeout(() => setLocation("/"), 2000);
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        setSuccess(true);
        toast({ title: "Signed in successfully!", description: "Welcome back!" });
        setTimeout(() => setLocation("/"), 2000);
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const tabVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        {/* Left Side - Hero with Logo and Image */}
        <motion.div
          className="lg:w-1/2 lg:pr-8 mb-8 lg:mb-0"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          onMouseMove={handleMouseMove}
          style={{ transform: `translate(${springX.get() * 0.1}px, ${springY.get() * 0.1}px)` }}
        >
          <div className="text-center lg:text-left">
            {/* Logo */}
            <motion.img
              src="/images/medpulse-logo.png" // Replace with your logo path after saving the image
              alt="MedPulse Logo"
              className="mx-auto lg:mx-0 h-16 w-auto mb-6"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              onError={(e) => {
                // Fallback placeholder if logo not found
                e.currentTarget.src = "https://via.placeholder.com/200x80/007BFF/FFFFFF?text=MedPulse";
              }}
            />
            
            {/* Medical Icon */}
            <motion.div
              className="flex justify-center lg:justify-start mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <HeartPulse className="h-12 w-12 text-emerald-500 mx-auto lg:mx-0" />
            </motion.div>
            
            {/* Hero Title */}
            <motion.h1 
              className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              MedPulse Academy
            </motion.h1>
            
            {/* Subtitle */}
            <motion.p 
              className="text-xl text-gray-600 mb-6 leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              Your Gateway to Medical Excellence
            </motion.p>
            
            {/* Description */}
            <motion.p 
              className="text-lg text-gray-500 mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              Join thousands of aspiring doctors in our vibrant medical community. 
              Learn, practice, and excel with expert-curated content designed for future healthcare professionals.
            </motion.p>
            
            {/* Cartoon Image */}
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImage}
                src={medicalImages[currentImage]}
                alt="Medical Community"
                className="mx-auto lg:mx-0 rounded-lg shadow-lg w-full max-w-md"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.8, delay: 1.2 }}
              />
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Right Side - Form */}
        <motion.div 
          className="lg:w-1/2 lg:pl-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div whileHover={{ rotateX: 5, rotateY: 5, scale: 1.02 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <Card className="w-full max-w-md shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-1">
              <motion.div variants={itemVariants}>
                <CardTitle className="text-2xl text-center text-gray-900">Welcome Back</CardTitle>
                <CardDescription className="text-center text-gray-600">
                  Empowering Future Doctors – Join MedPulse Today
                </CardDescription>
              </motion.div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-lg p-1">
                  <TabsTrigger 
                    value="signin" 
                    className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm rounded-md"
                  >
                    Sign In
                  </TabsTrigger>
                  <TabsTrigger 
                    value="signup" 
                    className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm rounded-md"
                  >
                    Sign Up
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="signin" className="mt-6">
                  <motion.form 
                    onSubmit={handleSignIn} 
                    className="space-y-4"
                    variants={tabVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label htmlFor="signin-email">Email Address</Label>
                      <Input
                        id="signin-email"
                        name="email"
                        type="email"
                        required
                        placeholder="Enter your medical email"
                        className="hover:border-emerald-400 focus:border-emerald-500 transition-colors input-glow"
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label htmlFor="signin-password">Password</Label>
                      <Input
                        id="signin-password"
                        name="password"
                        type="password"
                        required
                        placeholder="Enter your password"
                        className="hover:border-emerald-400 focus:border-emerald-500 transition-colors input-glow"
                      />
                    </motion.div>

                    {error && (
                      <motion.div variants={itemVariants}>
                        <Alert variant="destructive" className="border-red-200 bg-red-50">
                          <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </Alert>
                      </motion.div>
                    )}

                    <motion.div variants={itemVariants}>
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 transition-all duration-300 shadow-lg" 
                        disabled={isLoading}
                      >
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isLoading ? "Processing..." : "Sign In to MedPulse"}
                      </Button>
                    </motion.div>
                  </motion.form>
                </TabsContent>

                <TabsContent value="signup" className="mt-6">
                  <motion.form 
                    onSubmit={handleSignUp} 
                    className="space-y-4"
                    variants={tabVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label htmlFor="signup-email">Email Address</Label>
                      <Input
                        id="signup-email"
                        name="email"
                        type="email"
                        required
                        placeholder="Enter your medical email"
                        className="hover:border-emerald-400 focus:border-emerald-500 transition-colors input-glow"
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input
                        id="signup-password"
                        name="password"
                        type="password"
                        required
                        placeholder="Create a secure password (min 6 chars)"
                        className="hover:border-emerald-400 focus:border-emerald-500 transition-colors input-glow"
                      />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label htmlFor="signup-confirmPassword">Confirm Password</Label>
                      <Input
                        id="signup-confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        placeholder="Confirm your password"
                        className="hover:border-emerald-400 focus:border-emerald-500 transition-colors input-glow"
                      />
                    </motion.div>

                    {error && (
                      <motion.div variants={itemVariants}>
                        <Alert variant="destructive" className="border-red-200 bg-red-50">
                          <AlertDescription className="text-red-700">{error}</AlertDescription>
                        </Alert>
                      </motion.div>
                    )}

                    <motion.div variants={itemVariants}>
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 transition-all duration-300 shadow-lg" 
                        disabled={isLoading}
                      >
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isLoading ? "Processing..." : "Join the Medical Community"}
                      </Button>
                    </motion.div>
                  </motion.form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
            </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
