
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChefHat, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  
  // Email login states
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  
  // Phone login states
  const [loginPhoneNumber, setLoginPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [showOTPInput, setShowOTPInput] = useState(false);
  
  const mode = searchParams.get("mode") || "signin";
  const [authMethod, setAuthMethod] = useState("email");
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  const validatePhone = (phone: string) => {
    // Basic international phone format validation
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phone) {
      setPhoneError("Phone number is required");
      return false;
    } else if (!phoneRegex.test(phone)) {
      setPhoneError("Please enter a valid phone number with country code (e.g., +1234567890)");
      return false;
    } else {
      setPhoneError("");
      return true;
    }
  };

  // Add real-time email validation
  useEffect(() => {
    if (email) {
      validateEmail(email);
    }
  }, [email]);

  // Add real-time phone validation
  useEffect(() => {
    if (loginPhoneNumber) {
      validatePhone(loginPhoneNumber);
    }
  }, [loginPhoneNumber]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!validateEmail(email)) {
      setIsLoading(false);
      return;
    }

    try {
      if (mode === "signup") {
        // For signup, include phone_number in the metadata
        const { data: signUpData, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone_number: phoneNumber,
            },
          },
        });
        
        if (error) throw error;
        
        // After successful signup, explicitly update the profiles table
        // This is needed to ensure phone_number is saved correctly
        if (signUpData.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: signUpData.user.id,
              username: fullName,
              phone_number: phoneNumber
            }, { onConflict: 'id' });
            
          if (profileError) {
            console.error("Error updating profile:", profileError);
            toast.error("Failed to save your profile information");
          } else {
            console.log("Profile updated successfully with phone number:", phoneNumber);
          }
        }
        
        toast.success("Registration successful! Please check your email to verify your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Successfully logged in!");
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!validatePhone(loginPhoneNumber)) {
      setIsLoading(false);
      return;
    }

    try {
      if (!showOTPInput) {
        // Send OTP
        const { error } = await supabase.auth.signInWithOtp({
          phone: loginPhoneNumber,
        });
        
        if (error) throw error;
        
        setShowOTPInput(true);
        toast.success("Verification code sent to your phone number");
      } else {
        // Verify OTP
        const { error } = await supabase.auth.verifyOtp({
          phone: loginPhoneNumber,
          token: verificationCode,
          type: 'sms',
        });
        
        if (error) throw error;
        
        toast.success("Successfully logged in!");
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?mode=reset`,
      });
      if (error) throw error;
      toast.success("Password reset instructions have been sent to your email");
      setShowForgotPassword(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to send reset instructions");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Button
                variant="ghost"
                className="mr-2"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
                <ChefHat className="w-8 h-8 text-orange-500" />
                <span className="ml-2 text-2xl font-semibold text-gray-900">Cook Book</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-md mx-auto px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>
              {showForgotPassword 
                ? "Reset Password"
                : mode === "signup" 
                  ? "Create Account" 
                  : "Welcome Back"}
            </CardTitle>
            <CardDescription>
              {showForgotPassword 
                ? "Enter your email to receive password reset instructions"
                : mode === "signup" 
                  ? "Sign up to save your favorite recipes and create your own cookbook." 
                  : "Sign in to access your saved recipes and preferences."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showForgotPassword ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <Input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={emailError ? "border-red-500" : ""}
                    required
                  />
                  {emailError && (
                    <p className="mt-1 text-sm text-red-500">{emailError}</p>
                  )}
                </div>
                
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Loading..." : "Send Reset Instructions"}
                </Button>
                
                <Button
                  variant="link"
                  type="button"
                  onClick={() => setShowForgotPassword(false)}
                  className="w-full"
                >
                  Back to Sign In
                </Button>
              </form>
            ) : (
              <Tabs defaultValue={authMethod} onValueChange={setAuthMethod}>
                <TabsList className="grid grid-cols-2 w-full mb-4">
                  <TabsTrigger value="email">Email</TabsTrigger>
                  <TabsTrigger value="phone">Phone</TabsTrigger>
                </TabsList>
                
                <TabsContent value="email">
                  <form onSubmit={handleEmailAuth} className="space-y-4">
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <Input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={emailError ? "border-red-500" : ""}
                        required
                      />
                      {emailError && (
                        <p className="mt-1 text-sm text-red-500">{emailError}</p>
                      )}
                    </div>
                    
                    {mode === "signup" && (
                      <>
                        <div>
                          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                            Full Name
                          </label>
                          <Input
                            type="text"
                            id="fullName"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                            Phone Number
                          </label>
                          <Input
                            type="tel"
                            id="phoneNumber"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="e.g. +1234567890"
                            required
                          />
                          <p className="mt-1 text-xs text-gray-500">
                            Please include your country code (e.g., +1 for US)
                          </p>
                        </div>
                      </>
                    )}
                    
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <Input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading 
                        ? "Loading..." 
                        : mode === "signup" 
                          ? "Sign Up" 
                          : "Sign In"}
                    </Button>
                    
                    {mode === "signin" && (
                      <Button
                        variant="link"
                        type="button"
                        onClick={() => setShowForgotPassword(true)}
                        className="w-full"
                      >
                        Forgot your password?
                      </Button>
                    )}
                    
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => navigate(`/auth?mode=${mode === "signup" ? "signin" : "signup"}`)}
                      className="w-full"
                    >
                      {mode === "signup" ? "Already have an account? Sign In" : "Need an account? Sign Up"}
                    </Button>
                  </form>
                </TabsContent>
                
                <TabsContent value="phone">
                  <form onSubmit={handlePhoneAuth} className="space-y-4">
                    <div>
                      <label htmlFor="phoneLogin" className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <Input
                        type="tel"
                        id="phoneLogin"
                        value={loginPhoneNumber}
                        onChange={(e) => setLoginPhoneNumber(e.target.value)}
                        className={phoneError ? "border-red-500" : ""}
                        placeholder="+1234567890"
                        disabled={showOTPInput}
                        required
                      />
                      {phoneError && (
                        <p className="mt-1 text-sm text-red-500">{phoneError}</p>
                      )}
                      <p className="mt-1 text-xs text-gray-500">
                        Please include your country code (e.g., +1 for US)
                      </p>
                    </div>
                    
                    {showOTPInput && (
                      <div>
                        <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                          Verification Code
                        </label>
                        <Input
                          type="text"
                          id="otp"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value)}
                          placeholder="Enter code"
                          required
                        />
                      </div>
                    )}
                    
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading 
                        ? "Loading..." 
                        : showOTPInput 
                          ? "Verify Code" 
                          : "Send Verification Code"}
                    </Button>
                    
                    {showOTPInput && (
                      <Button
                        variant="link"
                        type="button"
                        onClick={() => {
                          setShowOTPInput(false);
                          setVerificationCode("");
                        }}
                        className="w-full"
                      >
                        Use a different phone number
                      </Button>
                    )}
                    
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => navigate(`/auth?mode=${mode === "signup" ? "signin" : "signup"}`)}
                      className="w-full"
                    >
                      {mode === "signup" ? "Already have an account? Sign In" : "Need an account? Sign Up"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
