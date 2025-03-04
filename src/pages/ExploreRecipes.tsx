import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ChefHat, Heart, Search, Clock, Loader2, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  useEffect(() => {
    fetchRecipes();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (debouncedSearchQuery !== "") {
      searchRecipes(debouncedSearchQuery);
    } else if (debouncedSearchQuery === "") {
      fetchRecipes();
    }
  }, [debouncedSearchQuery]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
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

  const searchRecipes = async (query: string) => {
    if (!query.trim()) return;
    
    try {
      setSearching(true);
      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .ilike("title", `%${query}%`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRecipes(data || []);
    } catch (error) {
      console.error("Error searching recipes:", error);
      toast.error("Failed to search recipes");
    } finally {
      setSearching(false);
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

  const getRecipeImage = (recipe: Recipe): string => {
    if (recipe.image_url && !recipe.image_url.includes("unsplash")) {
      return recipe.image_url;
    }
    
    const titleLower = recipe.title.toLowerCase();
    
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
    
    const fallbacks = {
      vegetarian: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
      non_vegetarian: "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800",
      beverages: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800",
      desserts: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800",
      snacks: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800"
    };
    
    return fallbacks[recipe.category as keyof typeof fallbacks] || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";
  };

  const RecipeCardSkeleton = () => (
    <Card className="overflow-hidden dark:bg-gray-800 dark:border-gray-700">
      <Skeleton className="h-48 w-full" />
      <CardHeader>
        <Skeleton className="h-6 w-3/4 mb-2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6 mb-2" />
        <Skeleton className="h-4 w-4/6 mb-6" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );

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
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search recipes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500 animate-spin" size={18} />
              )}
            </div>
            
            {searchQuery && (
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center">
                <Info size={12} className="mr-1" />
                {searching 
                  ? "Searching..." 
                  : recipes.length > 0 
                    ? `Found ${recipes.length} recipe${recipes.length !== 1 ? 's' : ''}` 
                    : "No recipes found"
                }
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, index) => (
              <RecipeCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.length > 0 ? recipes.map((recipe) => (
              <Card 
                key={recipe.id} 
                className="overflow-hidden hover:shadow-lg transition-all cursor-pointer dark:bg-gray-800 dark:border-gray-700 transform hover:-translate-y-1 duration-200"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                <div className="relative">
                  <img
                    src={recipe.image_url || getRecipeImage(recipe)}
                    alt={recipe.title}
                    className="h-48 w-full object-cover transition-transform hover:scale-105 duration-500"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      console.log(`Image failed to load: ${target.src}`);
                      target.onerror = null;
                      target.src = getRecipeImage(recipe);
                    }}
                  />
                  <Badge 
                    className="absolute top-2 right-2 capitalize bg-orange-500/90 hover:bg-orange-600"
                  >
                    {recipe.category}
                  </Badge>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="dark:text-white text-xl">{recipe.title}</CardTitle>
                </CardHeader>
                <CardContent className="pb-3">
                  <p className="text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 text-sm">{recipe.description}</p>
                  <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{recipe.cooking_time} mins</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="dark:border-gray-600 dark:hover:bg-gray-700 hover:bg-orange-50 hover:text-orange-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      saveRecipe(recipe.id);
                    }}
                  >
                    <Heart className="h-4 w-4 mr-1" />
                    Save
                  </Button>
                </CardFooter>
              </Card>
            )) : (
              <div className="col-span-3 py-12 text-center">
                <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Search className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No recipes found</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Try adjusting your search or explore other categories
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreRecipes;
