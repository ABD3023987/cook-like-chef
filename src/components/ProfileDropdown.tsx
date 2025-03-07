import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut, Moon, Sun, Phone, UserCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTheme } from "next-themes";

interface Profile {
  username: string | null;
  id: string;
  email?: string | null;
  avatar_url?: string | null;
  phone_number?: string | null;
  full_name?: string | null;
}

const avatarOptions = {
  "ratatouille": "/lovable-uploads/90bd5643-2987-431a-aa61-e9892e7b08fc.png", // Remy
  "linguini": "/lovable-uploads/bd6a367f-aeaa-4f59-8b5d-a9c5a5b20e38.png", // Linguini
  "skinner": "/lovable-uploads/dbeac14e-6069-4ea9-bfdc-dd11f5c898ce.png", // Chef Skinner
  "colette": "/lovable-uploads/6658ae14-fb9b-4035-bcbb-a78112e6342b.png", // Colette
  "gusteau": "/lovable-uploads/a296be5e-6754-4e8c-8129-2829a06a35c7.png", // Chef Gusteau
};

export function ProfileDropdown() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: userData } = await supabase.auth.getUser();
      const userMetadata = userData?.user?.user_metadata;
      
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (error) throw error;
      
      const updatedProfile: Profile = {
        id: session.user.id,
        username: profileData?.username || null,
        email: session.user.email,
        avatar_url: profileData?.avatar_url || null,
        phone_number: profileData?.phone_number || userMetadata?.phone_number || null,
        full_name: userMetadata?.full_name || null,
      };
      
      setProfile(updatedProfile);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Successfully logged out');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (!mounted) return null;

  const displayName = profile?.full_name || profile?.username || profile?.email?.split('@')[0] || 'User';

  const getAvatarUrl = () => {
    if (profile?.avatar_url) {
      return profile.avatar_url;
    } else if (profile?.id) {
      const avatarKeys = Object.keys(avatarOptions);
      const index = profile.id.charCodeAt(0) % avatarKeys.length;
      const randomAvatar = avatarKeys[index];
      return avatarOptions[randomAvatar as keyof typeof avatarOptions];
    }
    return "";
  };

  return (
    <div className="flex items-center gap-2">
      <div className="hidden md:block">
        <p className="text-sm font-medium dark:text-gray-100">Hello, {displayName}!</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
            <Avatar className="h-10 w-10">
              <AvatarImage src={getAvatarUrl()} alt={displayName} />
              <AvatarFallback>
                <User className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{displayName}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {profile?.email || ''}
              </p>
              {profile?.phone_number && (
                <div className="flex items-center text-xs text-muted-foreground gap-1 mt-1">
                  <Phone className="h-3 w-3" />
                  {profile.phone_number}
                </div>
              )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate('/profile')}>
            <UserCircle className="mr-2 h-4 w-4" />
            <span>My Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? (
              <>
                <Sun className="mr-2 h-4 w-4" />
                <span>Light Theme</span>
              </>
            ) : (
              <>
                <Moon className="mr-2 h-4 w-4" />
                <span>Dark Theme</span>
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-600" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
