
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
import { supabase, RecipeVideo } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";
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

// Working video IDs for various recipe categories
const defaultVideos: Record<string, string> = {
  "default": "GHZ7-_JkwG0", // Generic cooking video
  "vegetarian": "iKMI1xkU_oo", // Vegetarian recipes
  "non_vegetarian": "0lsP8S2FAm4", // Non-vegetarian recipes
  "desserts": "zOC3jzWxHqU", // Dessert recipes
  "beverages": "Hm1o4tLDzys", // Beverage recipes
  "snacks": "QTDdBJGv5Yg", // Snack recipes
};

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeVideo, setRecipeVideo] = useState<RecipeVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoOpen, setVideoOpen] = useState(false);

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
      // We use raw query to work around TypeScript not knowing about our new table yet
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
    // First priority: use video from database
    if (recipeVideo && recipeVideo.video_url) {
      // If it's a full URL, extract the video ID
      if (recipeVideo.video_url.includes('youtube.com') || recipeVideo.video_url.includes('youtu.be')) {
        const url = new URL(recipeVideo.video_url);
        // Handle youtube.com/watch?v=VIDEO_ID format
        if (url.hostname.includes('youtube.com') && url.pathname.includes('/watch')) {
          return url.searchParams.get('v') || defaultVideos.default;
        }
        // Handle youtu.be/VIDEO_ID format
        else if (url.hostname.includes('youtu.be')) {
          return url.pathname.substring(1) || defaultVideos.default;
        }
        return defaultVideos.default;
      }
      // If it's just a video ID, use it directly
      return recipeVideo.video_url;
    }
    
    // Second priority: fallback to category-specific default
    if (recipe && defaultVideos[recipe.category]) {
      return defaultVideos[recipe.category];
    }
    
    // Last resort: generic default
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
      const { error } = await supabase
        .from("saved_recipes")
        .insert([
          { recipe_id: id, user_id: session.user.id }
        ]);

      if (error) throw error;
      toast.success("Recipe saved successfully!");
    } catch (error) {
      console.error("Error saving recipe:", error);
      toast.error("Failed to save recipe");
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

        <Card className="overflow-hidden bg-white dark:bg-gray-800">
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
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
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
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Share via WhatsApp
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('instagram')} className="cursor-pointer">
                      <Instagram className="mr-2 h-4 w-4" />
                      Share via Instagram
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('telegram')} className="cursor-pointer">
                      <Send className="mr-2 h-4 w-4" />
                      Share via Telegram
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => shareRecipe('other')} className="cursor-pointer">
                      <Share2 className="mr-2 h-4 w-4" />
                      Share via...
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Description</h3>
              <p className="text-gray-600">{recipe.description}</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Processing Time</h3>
              <p className="text-gray-600">{recipe.cooking_time} minutes</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Ingredients</h3>
              <ul className="list-disc pl-5 space-y-1">
                {recipe.ingredients.map((ingredient, index) => (
                  <li key={index} className="text-gray-600">{ingredient}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Instructions</h3>
              <p className="text-gray-600 whitespace-pre-line">{recipe.instructions}</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Nutritional Information</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-orange-100 p-4 rounded-lg text-center">
                  <p className="font-semibold text-orange-800">Calories</p>
                  <p className="text-orange-600">{recipe.nutritional_info.calories}</p>
                </div>
                <div className="bg-green-100 p-4 rounded-lg text-center">
                  <p className="font-semibold text-green-800">Protein</p>
                  <p className="text-green-600">{recipe.nutritional_info.protein}</p>
                </div>
                <div className="bg-blue-100 p-4 rounded-lg text-center">
                  <p className="font-semibold text-blue-800">Carbs</p>
                  <p className="text-blue-600">{recipe.nutritional_info.carbs}</p>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg text-center">
                  <p className="font-semibold text-yellow-800">Fat</p>
                  <p className="text-yellow-600">{recipe.nutritional_info.fat}</p>
                </div>
                <div className="bg-purple-100 p-4 rounded-lg text-center">
                  <p className="font-semibold text-purple-800">Fiber</p>
                  <p className="text-purple-600">{recipe.nutritional_info.fiber}</p>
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
