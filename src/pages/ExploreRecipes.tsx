import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, Search, Loader2, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/database";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { StandardRecipeCard } from "@/components/StandardRecipeCard";

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  cooking_time: number | null;
  image_url?: string;
  category: string | null;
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

  const RecipeCardSkeleton = () => (
    <div className="overflow-hidden dark:bg-gray-800 dark:border-gray-700 rounded-lg border shadow-sm">
      <Skeleton className="h-48 w-full" />
      <div className="p-4">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6 mb-2" />
        <Skeleton className="h-4 w-4/6 mb-6" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
    </div>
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
              <StandardRecipeCard 
                key={recipe.id}
                recipe={recipe}
                variant="detailed"
              />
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
