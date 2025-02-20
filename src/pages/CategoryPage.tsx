
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ChefHat } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type RecipeCategory = "vegetarian" | "non_vegetarian" | "beverages" | "desserts" | "snacks";

interface Recipe {
  id: string;
  title: string;
  description: string;
  cooking_time: number;
  image_url: string;
  category: RecipeCategory;
  ingredients: string[];
  instructions: string;
}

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
      // Convert URL parameter to match database enum values
      let dbCategory: RecipeCategory;
      switch (category) {
        case "vegetarian":
          dbCategory = "vegetarian";
          break;
        case "non-vegetarian":
          dbCategory = "non_vegetarian";
          break;
        case "beverages":
          dbCategory = "beverages";
          break;
        case "desserts":
          dbCategory = "desserts";
          break;
        case "snacks":
          dbCategory = "snacks";
          break;
        default:
          throw new Error("Invalid category");
      }

      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("category", dbCategory);

      if (error) throw error;
      setRecipes(data || []);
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
            {category?.replace("-", " ")} Recipes
          </h1>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <img
                  src={recipe.image_url}
                  alt={recipe.title}
                  className="h-48 w-full object-cover"
                />
                <CardHeader>
                  <CardTitle>{recipe.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500 mb-4">{recipe.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      Cooking time: {recipe.cooking_time} mins
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => saveRecipe(recipe.id)}
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
