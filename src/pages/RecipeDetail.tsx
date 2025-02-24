import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ChefHat, ArrowLeft, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";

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

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [isShared, setIsShared] = useState(false);

  useEffect(() => {
    fetchRecipe();
    checkIfShared();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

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

  const checkIfShared = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    try {
      const { data, error } = await supabase
        .from("shared_recipes")
        .select("id")
        .eq("recipe_id", id)
        .eq("shared_by", session.user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      setIsShared(!!data);
    } catch (error) {
      console.error("Error checking shared status:", error);
    }
  };

  const shareRecipe = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please login to share recipes");
      return;
    }

    try {
      const { error } = await supabase
        .from("shared_recipes")
        .insert([
          { recipe_id: id, shared_by: session.user.id }
        ]);

      if (error) throw error;
      setIsShared(true);
      toast.success("Recipe shared successfully!");
    } catch (error: any) {
      console.error("Error sharing recipe:", error);
      if (error.code === '23505') {
        toast.error("You've already shared this recipe");
      } else {
        toast.error("Failed to share recipe");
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
    <div className="min-h-screen bg-gray-50">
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

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="overflow-hidden">
          {recipe.image_url && (
            <img
              src={recipe.image_url}
              alt={recipe.title}
              className="w-full h-96 object-cover"
            />
          )}
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{recipe.title}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={saveRecipe}
                >
                  <Heart className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareRecipe}
                  disabled={isShared}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Description</h3>
              <p className="text-gray-600">{recipe.description}</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Cooking Time</h3>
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
