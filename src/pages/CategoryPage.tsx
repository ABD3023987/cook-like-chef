import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat } from "lucide-react";
import { supabase } from "@/integrations/supabase/database";
import { toast } from "sonner";
import { StandardRecipeCard } from "@/components/StandardRecipeCard";

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  cooking_time: number | null;
  category: string | null;
}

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
      setLoading(true);
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .ilike('category', category);
      
      if (error) throw error;
      setRecipes(data as Recipe[] || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      toast.error('Failed to load recipes');
    } finally {
      setLoading(false);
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
          <div className="text-center py-8 dark:text-white">No recipes yet</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <StandardRecipeCard 
                key={recipe.id}
                recipe={recipe}
                variant="detailed"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
