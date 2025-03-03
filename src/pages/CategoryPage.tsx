
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ChefHat, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";

type RecipeCategory = "vegetarian" | "non_vegetarian" | "beverages" | "desserts" | "snacks";

interface NutritionalInfo {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  [key: string]: string | number; // Add index signature for Json compatibility
}

interface Recipe {
  id: string;
  title: string;
  description: string;
  cooking_time: number;
  image_url: string;
  category: RecipeCategory;
  ingredients: string[];
  instructions: string;
  nutritional_info: NutritionalInfo;
  author_id: string;
  created_at: string;
}

const isValidCategory = (category: string | undefined): category is RecipeCategory => {
  const validCategories: RecipeCategory[] = ["vegetarian", "non_vegetarian", "beverages", "desserts", "snacks"];
  return !!category && validCategories.includes(category as RecipeCategory);
};

// Helper function to validate NutritionalInfo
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

// Helper function to provide fallback image if the original is not available
const getValidImageUrl = (url: string | null): string => {
  if (!url) return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"; // Default food image
  
  // List of fallback images by category
  const fallbackImages = {
    vegetarian: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
    non_vegetarian: "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800",
    beverages: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800",
    desserts: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800",
    snacks: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800"
  };
  
  return url;
};

const CategoryPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipes();
  }, [category]);

  const fetchRecipes = async () => {
    try {
      if (!category) {
        throw new Error("Category parameter is missing");
      }

      if (!isValidCategory(category)) {
        throw new Error("Invalid category");
      }

      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("category", category);

      if (error) throw error;
      
      console.log("Fetched recipes:", data);
      
      // Transform and validate the data
      const typedRecipes = data?.map(recipe => {
        // Create default nutritional info if missing or invalid
        const defaultNutritionalInfo: NutritionalInfo = {
          calories: 0,
          protein: "0g",
          carbs: "0g",
          fat: "0g",
          fiber: "0g"
        };

        const nutritionalInfo = isValidNutritionalInfo(recipe.nutritional_info)
          ? recipe.nutritional_info
          : defaultNutritionalInfo;

        return {
          ...recipe,
          nutritional_info: nutritionalInfo
        };
      }) || [];
      
      setRecipes(typedRecipes);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      toast.error("Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  const saveRecipe = async (recipeId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      toast.error("Please login to save recipes");
      return;
    }

    try {
      // Check if recipe is already saved
      const { data: existingRecipe } = await supabase
        .from("saved_recipes")
        .select("id")
        .eq("recipe_id", recipeId)
        .eq("user_id", session.user.id)
        .single();

      if (existingRecipe) {
        toast.error("Recipe already saved to your collection");
        return;
      }

      const { error } = await supabase
        .from("saved_recipes")
        .insert([
          { recipe_id: recipeId, user_id: session.user.id }
        ]);

      if (error) throw error;
      toast.success("Recipe saved successfully!");
    } catch (error) {
      console.error("Error saving recipe:", error);
      toast.error("Failed to save recipe");
    }
  };

  const handleShare = async (recipeId: string) => {
    try {
      const shareUrl = `${window.location.origin}/recipe/${recipeId}`;
      const whatsappUrl = `https://wa.me/?text=Check out this recipe! ${encodeURIComponent(shareUrl)}`;
      window.open(whatsappUrl, '_blank');
      toast.success("Opening WhatsApp to share recipe");
    } catch (error) {
      console.error("Error sharing recipe:", error);
      toast.error("Failed to share recipe");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900">Cook Book</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
              <Button variant="ghost" onClick={() => navigate("/about")}>About</Button>
              <Button variant="ghost" onClick={() => navigate("/contact")}>Contact</Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 capitalize">
            {category?.replace("_", " ")} Recipes
          </h1>
          {recipes.length === 0 ? (
            <div className="text-center text-gray-500">
              No recipes found for this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recipes.map((recipe) => (
                <Card 
                  key={recipe.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                >
                  <div className="relative">
                    {recipe.image_url && (
                      <img
                        src={getValidImageUrl(recipe.image_url)}
                        alt={recipe.title}
                        className="h-48 w-full object-cover"
                        onError={(e) => {
                          // If image fails to load, replace with fallback image
                          const target = e.target as HTMLImageElement;
                          console.log(`Image failed to load: ${target.src}`);
                          target.onerror = null; // Prevent infinite loop
                          target.src = `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800`;
                        }}
                      />
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle>{recipe.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500 mb-4">{recipe.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        Cooking time: {recipe.cooking_time} mins
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare(recipe.id);
                          }}
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            saveRecipe(recipe.id);
                          }}
                        >
                          <Heart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
