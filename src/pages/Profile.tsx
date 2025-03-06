
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Phone, Check, ArrowLeft, PencilLine } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ProfileData {
  id: string;
  username?: string | null;
  email?: string | null;
  phone_number?: string | null;
  avatar_url?: string | null;
  full_name?: string | null;
}

const avatarOptions = [
  { id: "ratatouille", url: "/avatars/ratatouille.png", alt: "Ratatouille" },
  { id: "tom-jerry", url: "/avatars/tom-jerry.png", alt: "Tom and Jerry" },
  { id: "chef-bear", url: "/avatars/chef-bear.png", alt: "Chef Bear" },
  { id: "cooking-cat", url: "/avatars/cooking-cat.png", alt: "Cooking Cat" },
  { id: "pizza-dog", url: "/avatars/pizza-dog.png", alt: "Pizza Dog" },
];

// Mock avatars for now - these would be real images in production
const mockAvatars = {
  "ratatouille": "https://api.dicebear.com/7.x/bottts/svg?seed=ratatouille&backgroundColor=ffb300",
  "tom-jerry": "https://api.dicebear.com/7.x/bottts/svg?seed=tomjerry&backgroundColor=b71c1c",
  "chef-bear": "https://api.dicebear.com/7.x/bottts/svg?seed=bear&backgroundColor=4caf50",
  "cooking-cat": "https://api.dicebear.com/7.x/bottts/svg?seed=cat&backgroundColor=2196f3",
  "pizza-dog": "https://api.dicebear.com/7.x/bottts/svg?seed=dog&backgroundColor=9c27b0",
};

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [showEmailOTP, setShowEmailOTP] = useState(false);
  const [showPhoneOTP, setShowPhoneOTP] = useState(false);
  const [verifyingWhat, setVerifyingWhat] = useState<"email" | "phone" | null>(null);

  useEffect(() => {
    checkAuth();
    fetchProfile();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/auth?mode=signin');
      toast.error("Please sign in to view your profile");
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        return;
      }
      
      // Get user from auth
      const { data: userData } = await supabase.auth.getUser();
      const userMetadata = userData?.user?.user_metadata;
      
      // Get profile from profiles table
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      const combinedProfile = {
        id: session.user.id,
        email: session.user.email,
        phone_number: profileData?.phone_number || userMetadata?.phone_number,
        avatar_url: profileData?.avatar_url || null,
        username: profileData?.username || null,
        full_name: userMetadata?.full_name || null,
      };
      
      setProfile(combinedProfile);
      setFullName(combinedProfile.full_name || "");
      setUsername(combinedProfile.username || "");
      setEmail(combinedProfile.email || "");
      setPhone(combinedProfile.phone_number || "");
      
      // If they have an avatar_url that matches one of our options, select it
      if (combinedProfile.avatar_url) {
        const avatarId = Object.entries(mockAvatars).find(
          ([_, url]) => url === combinedProfile.avatar_url
        )?.[0];
        if (avatarId) {
          setSelectedAvatar(avatarId);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async () => {
    try {
      if (!profile) return;
      
      setLoading(true);
      
      // Update profile in Supabase
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          username: username,
          phone_number: phone,
          avatar_url: selectedAvatar ? mockAvatars[selectedAvatar as keyof typeof mockAvatars] : null
        })
        .eq('id', profile.id);
      
      if (profileError) throw profileError;
      
      // Update metadata in auth
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          full_name: fullName
        }
      });
      
      if (metadataError) throw metadataError;
      
      toast.success("Profile updated successfully");
      await fetchProfile();
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast.error(error.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const sendEmailVerification = async () => {
    try {
      if (!newEmail) {
        toast.error("Please enter a new email address");
        return;
      }
      
      setLoading(true);
      setVerifyingWhat("email");
      
      // In a real app, you would send a verification code to the new email
      // For this demo, we'll simulate it
      const { error } = await supabase.auth.signInWithOtp({
        email: newEmail,
      });
      
      if (error) throw error;
      
      setShowEmailOTP(true);
      toast.success("Verification code sent to your new email");
    } catch (error: any) {
      console.error("Error sending email verification:", error);
      toast.error(error.message || "Failed to send verification");
    } finally {
      setLoading(false);
    }
  };

  const sendPhoneVerification = async () => {
    try {
      if (!newPhone) {
        toast.error("Please enter a new phone number");
        return;
      }
      
      setLoading(true);
      setVerifyingWhat("phone");
      
      // In a real app, you would send a verification code to the new phone
      // For this demo, we'll simulate it
      const { error } = await supabase.auth.signInWithOtp({
        phone: newPhone,
      });
      
      if (error) throw error;
      
      setShowPhoneOTP(true);
      toast.success("Verification code sent to your new phone number");
    } catch (error: any) {
      console.error("Error sending phone verification:", error);
      toast.error(error.message || "Failed to send verification");
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    try {
      if (!verificationCode) {
        toast.error("Please enter the verification code");
        return;
      }
      
      setLoading(true);
      
      if (verifyingWhat === "email") {
        // Verify email OTP
        const { error } = await supabase.auth.verifyOtp({
          email: newEmail,
          token: verificationCode,
          type: "email",
        });
        
        if (error) throw error;
        
        // Update email in auth
        const { error: updateError } = await supabase.auth.updateUser({
          email: newEmail,
        });
        
        if (updateError) throw updateError;
        
        setEmail(newEmail);
        setNewEmail("");
        setShowEmailOTP(false);
        toast.success("Email updated successfully");
      } else if (verifyingWhat === "phone") {
        // Verify phone OTP
        const { error } = await supabase.auth.verifyOtp({
          phone: newPhone,
          token: verificationCode,
          type: "sms",
        });
        
        if (error) throw error;
        
        // Update phone in profile
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ phone_number: newPhone })
          .eq("id", profile?.id);
        
        if (updateError) throw updateError;
        
        setPhone(newPhone);
        setNewPhone("");
        setShowPhoneOTP(false);
        toast.success("Phone number updated successfully");
      }
      
      setVerificationCode("");
      setVerifyingWhat(null);
      await fetchProfile();
    } catch (error: any) {
      console.error("Error verifying code:", error);
      toast.error(error.message || "Failed to verify code");
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordResetEmail = async () => {
    try {
      if (!profile?.email) {
        toast.error("No email address found");
        return;
      }
      
      setLoading(true);
      
      const { error } = await supabase.auth.resetPasswordForEmail(profile.email, {
        redirectTo: `${window.location.origin}/auth?mode=reset`,
      });
      
      if (error) throw error;
      
      toast.success("Password reset link sent to your email");
    } catch (error: any) {
      console.error("Error sending reset email:", error);
      toast.error(error.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  // Function to display display name
  const getDisplayName = () => {
    return profile?.full_name || profile?.username || profile?.email?.split('@')[0] || 'User';
  };

  if (loading && !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-center flex items-center">
            Hello, {getDisplayName()} 👋
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Avatar Section */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Profile Picture</CardTitle>
              <CardDescription>Choose your cooking avatar</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <Avatar className="h-32 w-32 mb-6">
                <AvatarImage
                  src={selectedAvatar ? mockAvatars[selectedAvatar as keyof typeof mockAvatars] : undefined}
                  alt={getDisplayName()}
                />
                <AvatarFallback className="text-4xl">
                  <User className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>

              <div className="grid grid-cols-3 gap-4 w-full">
                {Object.entries(mockAvatars).map(([id, url]) => (
                  <div
                    key={id}
                    className={`cursor-pointer p-1 rounded-full border-2 ${
                      selectedAvatar === id ? "border-primary" : "border-transparent"
                    }`}
                    onClick={() => setSelectedAvatar(id)}
                  >
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={url} alt={id} />
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Profile Info Section */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your account details</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="details">
                <TabsList className="mb-4 w-full">
                  <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
                  <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
                  <TabsTrigger value="phone" className="flex-1">Phone</TabsTrigger>
                  <TabsTrigger value="password" className="flex-1">Password</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                      Username
                    </label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Your username"
                    />
                  </div>
                  
                  <Button onClick={updateProfile} disabled={loading} className="w-full">
                    {loading ? "Updating..." : "Save Changes"}
                  </Button>
                </TabsContent>

                <TabsContent value="email" className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Email
                    </label>
                    <div className="flex items-center">
                      <Input value={email} disabled className="bg-gray-100" />
                      <Mail className="ml-2 h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                  
                  {!showEmailOTP ? (
                    <>
                      <div>
                        <label htmlFor="newEmail" className="block text-sm font-medium text-gray-700 mb-1">
                          New Email
                        </label>
                        <Input
                          id="newEmail"
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="Enter new email"
                        />
                      </div>
                      
                      <Button onClick={sendEmailVerification} disabled={loading} className="w-full">
                        {loading ? "Sending..." : "Send Verification Code"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <div>
                        <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-1">
                          Verification Code
                        </label>
                        <Input
                          id="verificationCode"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value)}
                          placeholder="Enter verification code"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Check your email ({newEmail}) for the verification code
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          onClick={() => {
                            setShowEmailOTP(false);
                            setVerificationCode("");
                          }} 
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button onClick={verifyCode} disabled={loading} className="flex-1">
                          {loading ? "Verifying..." : "Verify Code"}
                        </Button>
                      </div>
                    </>
                  )}
                </TabsContent>

                <TabsContent value="phone" className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Phone
                    </label>
                    <div className="flex items-center">
                      <Input value={phone || "Not set"} disabled className="bg-gray-100" />
                      <Phone className="ml-2 h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                  
                  {!showPhoneOTP ? (
                    <>
                      <div>
                        <label htmlFor="newPhone" className="block text-sm font-medium text-gray-700 mb-1">
                          New Phone Number
                        </label>
                        <Input
                          id="newPhone"
                          type="tel"
                          value={newPhone}
                          onChange={(e) => setNewPhone(e.target.value)}
                          placeholder="+1234567890"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Include your country code (e.g., +1 for US)
                        </p>
                      </div>
                      
                      <Button onClick={sendPhoneVerification} disabled={loading} className="w-full">
                        {loading ? "Sending..." : "Send Verification Code"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <div>
                        <label htmlFor="phoneVerificationCode" className="block text-sm font-medium text-gray-700 mb-1">
                          Verification Code
                        </label>
                        <Input
                          id="phoneVerificationCode"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value)}
                          placeholder="Enter verification code"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Check your phone ({newPhone}) for the verification code
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          onClick={() => {
                            setShowPhoneOTP(false);
                            setVerificationCode("");
                          }} 
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button onClick={verifyCode} disabled={loading} className="flex-1">
                          {loading ? "Verifying..." : "Verify Code"}
                        </Button>
                      </div>
                    </>
                  )}
                </TabsContent>

                <TabsContent value="password" className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <p className="mb-4">
                      To change your password, we'll send a password reset link to your email.
                    </p>
                    <Button onClick={sendPasswordResetEmail} disabled={loading}>
                      {loading ? "Sending..." : "Send Password Reset Link"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
