import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  ChefHat, 
  ArrowLeft, 
  Share2, 
  Instagram, 
  Send,
  MessageCircle,
  Play
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";
import { SaveButton, LikeAnimation } from "@/components/LikeAnimation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

interface NutritionalInfo {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  [key: string]: string | number;
}

interface Recipe {
  id: string;
  title: string;
  description: string;
  cooking_time: number;
  image_url: string;
  category: string;
  ingredients: string[];
  instructions: string;
  nutritional_info: NutritionalInfo;
  author_id: string;
  created_at: string;
}

interface RecipeVideo {
  recipe_id: string;
  video_url: string | null;
  title: string;
  description: string | null;
}

const extractYouTubeVideoId = (url: string): string | null => {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");
    let videoId: string | null = null;

    if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(hostname)) {
      if (parsedUrl.pathname === "/watch") {
        videoId = parsedUrl.searchParams.get("v");
      } else {
        videoId = parsedUrl.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)?.[1] ?? null;
      }
    }

    return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
};

const isValidNutritionalInfo = (info: Json): info is NutritionalInfo => {
  if (typeof info !== 'object' || info === null || Array.isArray(info)) {
    return false;
  }
  
  const requiredKeys = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
  return requiredKeys.every(key => key in info) &&
    typeof (info as any).calories === 'number' &&
    typeof (info as any).protein === 'string' &&
    typeof (info as any).carbs === 'string' &&
    typeof (info as any).fat === 'string' &&
    typeof (info as any).fiber === 'string';
};

const defaultVideos: Record<string, string> = {
  "default": "k5fAPM52PJs",
  "vegetarian": "k5fAPM52PJs",
  "non_vegetarian": "iTZKKdUoY7w",
  "desserts": "jHkSIqm_Occ",
  "beverages": "ZcRSfBYg4No",
  "snacks": "QENG7kwXxUc",
  "pasta": "k5fAPM52PJs",
  "breakfast": "MuajFTgkoHw",
  "dinner": "OvQ-NOR5bQE",
  "lunch": "DGXkaYYf04M",
  "salad": "k5fAPM52PJs",
  "soup": "DGXkaYYf04M",
  "healthy": "ZcRSfBYg4No",
};

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeVideo, setRecipeVideo] = useState<RecipeVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoOpen, setVideoOpen] = useState(false);
  const [isLikeAnimationVisible, setIsLikeAnimationVisible] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRecipe();
      fetchRecipeVideo();
    } else {
      setLoading(false);
      setVideoLoading(false);
    }
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        toast.error("Recipe not found");
        return;
      }

      const defaultNutritionalInfo: NutritionalInfo = {
        calories: 0,
        protein: "0g",
        carbs: "0g",
        fat: "0g",
        fiber: "0g"
      };

      const nutritionalInfo = isValidNutritionalInfo(data.nutritional_info)
        ? data.nutritional_info
        : defaultNutritionalInfo;

      const typedRecipe = {
        ...data,
        nutritional_info: nutritionalInfo
      };
      
      setRecipe(typedRecipe);
    } catch (error) {
      console.error("Error fetching recipe:", error);
      toast.error("Failed to load recipe");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipeVideo = async () => {
    if (!id) return;
    
    try {
      const { data, error } = await supabase
        .from('recipe_videos')
        .select('*')
        .eq('recipe_id', id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching recipe video:", error);
        return;
      }
      
      if (data) {
        setRecipeVideo(data as RecipeVideo);
      }
    } catch (error) {
      console.error("Error fetching recipe video:", error);
      // Don't show error toast here, as we'll fall back to default videos
    } finally {
      setVideoLoading(false);
    }
  };

  const getVideoId = (): string => {
    if (recipeVideo && recipeVideo.video_url) {
      const videoId = extractYouTubeVideoId(recipeVideo.video_url);
      if (videoId) {
        return videoId;
      }
    }
    
    if (recipe && recipe.category && defaultVideos[recipe.category.toLowerCase()]) {
      return defaultVideos[recipe.category.toLowerCase()];
    }
    
    return defaultVideos.default;
  };

  const shareRecipe = async (platform: string) => {
    if (!recipe) return;

    const recipeUrl = window.location.href;
    const text = `Check out this amazing recipe: ${recipe.title}`;
    
    switch (platform) {
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + recipeUrl)}`, '_blank');
        break;
      case 'instagram':
        navigator.clipboard.writeText(text + ' ' + recipeUrl);
        toast.success('Recipe link copied! You can now share it on Instagram');
        break;
      case 'telegram':
        window.open(`https://t.me/share/url?url=${encodeURIComponent(recipeUrl)}&text=${encodeURIComponent(text)}`, '_blank');
        break;
      default:
        if (navigator.share) {
          try {
            await navigator.share({
              title: recipe.title,
              text: text,
              url: recipeUrl,
            });
          } catch (error) {
            console.error('Error sharing:', error);
          }
        } else {
          navigator.clipboard.writeText(text + ' ' + recipeUrl);
          toast.success('Recipe link copied to clipboard!');
        }
    }
  };

  const saveRecipe = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please login to save recipes");
      return;
    }

    try {
      setIsLikeAnimationVisible(true);
      
      const { error } = await supabase
        .from("saved_recipes")
        .insert([
          { recipe_id: id, user_id: session.user.id }
        ]);

      if (error) throw error;
      toast.success("Recipe saved successfully!");
      
      setTimeout(() => {
        setIsLikeAnimationVisible(false);
      }, 1000);
    } catch (error) {
      console.error("Error saving recipe:", error);
      toast.error("Failed to save recipe");
      setIsLikeAnimationVisible(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!recipe) {
    return <div className="text-center py-10">Recipe not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900 dark:text-white">Cook Book</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <Button 
                variant="ghost" 
                onClick={() => navigate("/")}
                className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Home
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => navigate("/about")}
                className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                About
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => navigate("/contact")}
                className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Contact
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6 text-gray-900 dark:text-white"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="overflow-hidden bg-white dark:bg-gray-800 relative">
          {isLikeAnimationVisible && (
            <div className="absolute inset-0 z-10 pointer-events-none">
              <LikeAnimation />
            </div>
          )}
          
          <div className="relative">
            {recipe.image_url && (
              <img
                src={recipe.image_url}
                alt={recipe.title}
                className="w-full h-96 object-cover"
              />
            )}
            <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="absolute bottom-4 right-4 bg-red-600 hover:bg-red-700 text-white"
                  size="sm"
                  disabled={videoLoading}
                >
                  <Play className="mr-2 h-4 w-4" /> How to Make
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px]">
                <DialogHeader>
                  <DialogTitle>
                    {recipeVideo?.title || `How to Make: ${recipe.title}`}
                  </DialogTitle>
                  {recipeVideo?.description && (
                    <DialogDescription>
                      {recipeVideo.description}
                    </DialogDescription>
                  )}
                </DialogHeader>
                <div className="aspect-video mt-2">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${getVideoId()}`}
                    title={`How to make ${recipe.title}`}
                    frameBorder="0"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl text-gray-900 dark:text-white">{recipe.title}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={saveRecipe}
                  className="text-gray-900 dark:text-white"
                >
                  <Heart className="h-4 w-4" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="text-gray-900 dark:text-white"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 bg-white dark:bg-gray-800">
                    <DropdownMenuItem onClick={() => shareRecipe('whatsapp')} className="cursor-pointer">
                      <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('instagram')} className="cursor-pointer">
                      <Instagram className="mr-2 h-4 w-4" /> Instagram
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('telegram')} className="cursor-pointer">
                      <Send className="mr-2 h-4 w-4" /> Telegram
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('default')} className="cursor-pointer">
                      <Share2 className="mr-2 h-4 w-4" /> Copy Link
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-700 dark:text-gray-300 mb-6">{recipe.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Details</h3>
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Cooking Time:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.cooking_time} minutes</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Category:</span>
                      <span className="font-medium text-gray-900 dark:text-white capitalize">{recipe.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Date Added:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(recipe.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Nutritional Info</h3>
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Calories:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.nutritional_info.calories} kcal</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Protein:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.nutritional_info.protein}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Carbs:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.nutritional_info.carbs}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Fat:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.nutritional_info.fat}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Fiber:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{recipe.nutritional_info.fiber}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Ingredients</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700 dark:text-gray-300">
                  {recipe.ingredients.map((ingredient, index) => (
                    <li key={index}>{ingredient}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Instructions</h3>
                <div className="space-y-4 text-gray-700 dark:text-gray-300">
                  {recipe.instructions.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecipeDetail;
