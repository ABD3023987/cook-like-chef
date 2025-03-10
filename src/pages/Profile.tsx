
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { ChefHat, Save, Loader2, LogOut, Menu, Mail, Phone, Key, User } from "lucide-react";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const avatarOptions = [
  "/lovable-uploads/90bd5643-2987-431a-aa61-e9892e7b08fc.png", // Remy
  "/lovable-uploads/bd6a367f-aeaa-4f59-8b5d-a9c5a5b20e38.png", // Linguini
  "/lovable-uploads/dbeac14e-6069-4ea9-bfdc-dd11f5c898ce.png", // Chef Skinner
  "/lovable-uploads/6658ae14-fb9b-4035-bcbb-a78112e6342b.png", // Colette
  "/lovable-uploads/a296be5e-6754-4e8c-8129-2829a06a35c7.png", // Chef Gusteau
];

interface AvatarOptionProps {
  src: string;
  alt: string;
  onClick: () => void;
  isSelected: boolean;
}

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetPasswordEmail, setResetPasswordEmail] = useState("");
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchProfile();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      toast.error("Please login to view profile");
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        return;
      }
      
      // Get user data from Supabase Auth
      const { data: userData } = await supabase.auth.getUser();
      
      // Get profile data from profiles table
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      setUser(data);
      setUsername(data?.username || "");
      setEmail(userData?.user?.email || "");
      setPhoneNumber(data?.phone_number || "");
      setSelectedAvatar(data?.avatar_url || null);
      setResetPasswordEmail(userData?.user?.email || "");
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSelect = (avatarUrl: string) => {
    setSelectedAvatar(avatarUrl);
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhoneNumber(e.target.value);
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        return;
      }
      
      const updates = {
        id: session.user.id,
        username: username,
        avatar_url: selectedAvatar,
        phone_number: phoneNumber,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('profiles').upsert(updates);

      if (error) throw error;
      toast.success("Profile updated successfully!");
      fetchProfile();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      setResetPasswordLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(resetPasswordEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) throw error;
      
      toast.success("Password reset email sent! Check your inbox.");
      setResetPasswordOpen(false);
    } catch (error) {
      console.error("Error sending reset password email:", error);
      toast.error("Failed to send reset password email");
    } finally {
      setResetPasswordLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/auth");
      toast.success("Signed out successfully!");
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Failed to sign out");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">Cook Book</span>
            </div>
            
            <div className="hidden md:flex space-x-8">
              <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
              <Button variant="ghost" onClick={() => navigate("/explore")}>Explore</Button>
              <Button variant="ghost" onClick={() => navigate("/saved")}>Saved</Button>
              <Button variant="ghost" onClick={() => navigate("/about")}>About</Button>
              <Button variant="ghost" onClick={() => navigate("/contact")}>Contact</Button>
            </div>

            <div className="flex md:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col space-y-4 mt-6">
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/");
                        setMobileMenuOpen(false);
                      }}
                    >
                      Home
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/explore");
                        setMobileMenuOpen(false);
                      }}
                    >
                      Explore
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/saved");
                        setMobileMenuOpen(false);
                      }}
                    >
                      Saved
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/about");
                        setMobileMenuOpen(false);
                      }}
                    >
                      About
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/contact");
                        setMobileMenuOpen(false);
                      }}
                    >
                      Contact
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start" 
                      onClick={() => {
                        navigate("/profile");
                        setMobileMenuOpen(false);
                      }}
                    >
                      Profile
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            
            <ProfileDropdown />
          </div>
        </div>
      </nav>

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
            Your Profile
          </h1>

          {loading ? (
            <div className="text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto" />
              <p className="text-gray-500 dark:text-gray-400">Loading profile...</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="text-lg dark:text-gray-100">Profile Information</CardTitle>
                  <CardDescription className="dark:text-gray-400">Update your profile details here.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-16 h-16">
                      {selectedAvatar ? (
                        <AvatarImage src={selectedAvatar} alt={username || "Avatar"} />
                      ) : (
                        <AvatarFallback>{username ? username[0].toUpperCase() : "U"}</AvatarFallback>
                      )}
                    </Avatar>
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-100">Select Avatar</h4>
                      <div className="flex space-x-2 mt-1">
                        {avatarOptions.map((avatar, index) => (
                          <Avatar
                            key={index}
                            className={`w-8 h-8 cursor-pointer hover:opacity-75 transition-opacity ${selectedAvatar === avatar ? 'ring-2 ring-orange-500' : ''}`}
                            onClick={() => handleAvatarSelect(avatar)}
                          >
                            <AvatarImage src={avatar} alt={`Avatar ${index + 1}`} />
                            <AvatarFallback>{username ? username[0].toUpperCase() : "U"}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-gray-100 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Username
                    </label>
                    <Input
                      type="text"
                      id="username"
                      placeholder="Enter your username"
                      value={username}
                      onChange={handleUsernameChange}
                      className="dark:bg-gray-700 dark:text-gray-50"
                    />
                  </div>

                  <div className="grid gap-2">
                    <label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-100 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email Address
                    </label>
                    <Input
                      type="email"
                      id="email"
                      value={email}
                      readOnly
                      className="bg-gray-100 dark:bg-gray-600 dark:text-gray-300 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">Email cannot be changed. Contact support if needed.</p>
                  </div>

                  <div className="grid gap-2">
                    <label htmlFor="phone" className="text-sm font-medium text-gray-700 dark:text-gray-100 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </label>
                    <Input
                      type="tel"
                      id="phone"
                      placeholder="Enter your phone number"
                      value={phoneNumber}
                      onChange={handlePhoneNumberChange}
                      className="dark:bg-gray-700 dark:text-gray-50"
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <Button variant="destructive" onClick={signOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                  <Button onClick={saveProfile} disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>

              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="text-lg dark:text-gray-100">Security Settings</CardTitle>
                  <CardDescription className="dark:text-gray-400">Manage your account security.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid gap-2">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-100 flex items-center gap-2">
                      <Key className="h-4 w-4" />
                      Password Management
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Change your password to keep your account secure.
                    </p>
                    <Dialog open={resetPasswordOpen} onOpenChange={setResetPasswordOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="mt-2 w-full">
                          Reset Password
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reset your password</DialogTitle>
                          <DialogDescription>
                            We'll send a password reset link to your email.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <label htmlFor="resetEmail" className="text-sm font-medium">
                              Email
                            </label>
                            <Input
                              id="resetEmail"
                              type="email"
                              value={resetPasswordEmail}
                              onChange={(e) => setResetPasswordEmail(e.target.value)}
                              readOnly
                              className="bg-gray-100 cursor-not-allowed"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setResetPasswordOpen(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleResetPassword} disabled={resetPasswordLoading}>
                            {resetPasswordLoading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              "Send Reset Link"
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="grid gap-2 mt-4">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-100">Account Information</h4>
                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-md grid gap-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Account created:</span>
                        <span className="text-sm font-medium dark:text-gray-200">
                          {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Last updated:</span>
                        <span className="text-sm font-medium dark:text-gray-200">
                          {user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t dark:border-gray-700 pt-4 mt-2">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-100 mb-2">Quick Links</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" onClick={() => navigate("/saved")}>
                        Saved Recipes
                      </Button>
                      <Button variant="outline" onClick={() => navigate("/")}>
                        Explore Recipes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
