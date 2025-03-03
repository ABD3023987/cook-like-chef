
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ChefHat, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";

interface Recipe {
  id: string;
  title: string;
  description: string;
  cooking_time: number;
  image_url: string;
  ingredients: string[];
  instructions: string;
  category: string;
  nutritional_info: Json;
}

// Modified to match React Router's expected type
type PageParams = {
  category?: string;
}

const CATEGORY_TITLES: { [key: string]: string } = {
  'vegetarian': 'Vegetarian Recipes',
  'non_vegetarian': 'Non-Vegetarian Recipes',
  'beverages': 'Beverage Recipes',
  'desserts': 'Dessert Recipes',
  'snacks': 'Snack Recipes'
};

const CATEGORY_DESCRIPTIONS: { [key: string]: string } = {
  'vegetarian': 'Explore our collection of delicious vegetarian recipes',
  'non_vegetarian': 'Discover mouthwatering meat-based dishes',
  'beverages': 'Quench your thirst with these refreshing drink recipes',
  'desserts': 'Satisfy your sweet tooth with these delectable desserts',
  'snacks': 'Quick and easy snack ideas for any occasion'
};

// Type guard for nutritional info
const isValidNutritionalInfo = (info: Json | null): boolean => {
  if (!info) return false;
  
  return typeof (info as any).calories === 'number' && 
    typeof (info as any).protein === 'string' &&
    typeof (info as any).carbs === 'string' &&
    typeof (info as any).fat === 'string' &&
    typeof (info as any).fiber === 'string';
};

// Enhanced helper function to get more relevant images based on recipe title and category
const getRecipeImage = (recipe: Recipe): string => {
  // If there's already a valid image URL, use it
  if (recipe.image_url && !recipe.image_url.includes("unsplash")) {
    return recipe.image_url;
  }
  
  // Title-based specific image matches for common recipes
  const titleLower = recipe.title.toLowerCase();
  
  // Specific mappings for common recipe titles
  if (titleLower.includes("pasta") || titleLower.includes("spaghetti")) {
    return "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800";
  } else if (titleLower.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800";
  } else if (titleLower.includes("burger")) {
    return "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800";
  } else if (titleLower.includes("salad")) {
    return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800";
  } else if (titleLower.includes("soup")) {
    return "https://images.unsplash.com/photo-1547592180-85f173990554?w=800";
  } else if (titleLower.includes("cake")) {
    return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800";
  } else if (titleLower.includes("smoothie") || titleLower.includes("berry")) {
    return "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800";
  } else if (titleLower.includes("chicken")) {
    return "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800";
  } else if (titleLower.includes("tiramisu")) {
    return "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800";
  } else if (titleLower.includes("cheesecake") || titleLower.includes("lemon")) {
    return "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800";
  } else if (titleLower.includes("bruschetta")) {
    return "https://images.unsplash.com/photo-1572695151647-088a0b614326?w=800";
  } else if (titleLower.includes("popcorn")) {
    return "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800";
  } else if (titleLower.includes("chai") || titleLower.includes("tea")) {
    return "https://images.unsplash.com/photo-1561336526-2914f13ceb29?w=800";
  } else if (titleLower.includes("salmon")) {
    return "https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=800";
  } else if (titleLower.includes("tikka") || titleLower.includes("curry")) {
    return "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800";
  } else if (titleLower.includes("quinoa")) {
    return "https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?w=800";
  } else if (titleLower.includes("cannelloni") || titleLower.includes("pasta")) {
    return "https://images.unsplash.com/photo-1633436374961-09b92742047f?w=800";
  }
  
  // Category-based fallbacks if no specific title match
  const fallbacks = {
    vegetarian: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
    non_vegetarian: "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800",
    beverages: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800",
    desserts: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800",
    snacks: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800"
  };
  
  return fallbacks[recipe.category as keyof typeof fallbacks] || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";
};

const CategoryPage = () => {
  const { category } = useParams<PageParams>();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipesByCategory();
  }, [category]);

  const fetchRecipesByCategory = async () => {
    if (!category) return;
    
    try {
      // Type assertion to ensure category is one of the valid enum values
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('category', category as "vegetarian" | "non_vegetarian" | "beverages" | "desserts" | "snacks");
      
      if (error) throw error;
      setRecipes(data as Recipe[] || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      toast.error('Failed to load recipes');
    } finally {
      setLoading(false);
    }
  };

  const saveRecipe = async (recipeId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please login to save recipes");
      return;
    }

    try {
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

  const shareRecipe = async (recipeId: string, recipeTitle: string) => {
    try {
      // Create a share URL for the recipe
      const shareUrl = `${window.location.origin}/recipe/${recipeId}`;
      
      // Use the Web Share API if available
      if (navigator.share) {
        await navigator.share({
          title: `Check out this recipe: ${recipeTitle}`,
          text: `I found this amazing recipe on Cook Book: ${recipeTitle}`,
          url: shareUrl
        });
        toast.success("Thanks for sharing!");
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing recipe:", error);
      toast.error("Failed to share recipe");
    }
  };

  if (!category || !CATEGORY_TITLES[category]) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Category not found</h1>
        <Button onClick={() => navigate('/')}>Go back home</Button>
      </div>
    );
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
              <Button variant="ghost" className="text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white" onClick={() => navigate("/")}>Home</Button>
              <Button variant="ghost" className="text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white" onClick={() => navigate("/about")}>About</Button>
              <Button variant="ghost" className="text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white" onClick={() => navigate("/contact")}>Contact</Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{CATEGORY_TITLES[category]}</h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{CATEGORY_DESCRIPTIONS[category]}</p>
        </div>

        {loading ? (
          <div className="text-center py-8 dark:text-white">Loading...</div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-8 dark:text-white">No recipes found in this category.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card 
                key={recipe.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                <div className="relative">
                  {recipe.image_url && (
                    <img
                      src={recipe.image_url}
                      alt={recipe.title}
                      className="h-48 w-full object-cover"
                      onError={(e) => {
                        // If image fails to load, replace with a better fallback
                        const target = e.target as HTMLImageElement;
                        console.log(`Image failed to load: ${target.src}`);
                        target.onerror = null; // Prevent infinite loop
                        target.src = getRecipeImage(recipe);
                      }}
                    />
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="dark:text-white">{recipe.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">{recipe.description}</p>
                  <div className="flex justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <p>Cooking time: {recipe.cooking_time} mins</p>
                      {isValidNutritionalInfo(recipe.nutritional_info) && (
                        <p>Calories: {(recipe.nutritional_info as any).calories}</p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="dark:border-gray-600 dark:hover:bg-gray-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          shareRecipe(recipe.id, recipe.title);
                        }}
                      >
                        <Share2 className="h-4 w-4 dark:text-gray-400" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="dark:border-gray-600 dark:hover:bg-gray-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          saveRecipe(recipe.id);
                        }}
                      >
                        <Heart className="h-4 w-4 dark:text-gray-400" />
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
  );
};

export default CategoryPage;
