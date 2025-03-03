
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChefHat, Heart, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Recipe {
  id: string;
  title: string;
  description: string;
  cooking_time: number;
  image_url: string;
  category: string;
}

const ExploreRecipes = () => {
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRecipes(data || []);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      toast.error("Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  const filteredRecipes = recipes.filter(recipe =>
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 md:mb-0">Explore All Recipes</h1>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 dark:text-white">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
              <Card 
                key={recipe.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer dark:bg-gray-800 dark:border-gray-700"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                <div className="relative">
                  <img
                    src={recipe.image_url || getRecipeImage(recipe)}
                    alt={recipe.title}
                    className="h-48 w-full object-cover"
                    onError={(e) => {
                      // If image fails to load, replace with category-specific fallback
                      const target = e.target as HTMLImageElement;
                      console.log(`Image failed to load: ${target.src}`);
                      target.onerror = null; // Prevent infinite loop
                      target.src = getRecipeImage(recipe);
                    }}
                  />
                </div>
                <CardHeader>
                  <CardTitle className="dark:text-white">{recipe.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">{recipe.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Cooking time: {recipe.cooking_time} mins
                    </span>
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
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreRecipes;
