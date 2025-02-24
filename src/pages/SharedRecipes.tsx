
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChefHat, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SharedRecipe {
  recipes: {
    id: string;
    title: string;
    description: string;
    cooking_time: number;
    image_url: string;
    category: string;
  };
  shared_by: string;
  created_at: string;
}

const SharedRecipes = () => {
  const navigate = useNavigate();
  const [sharedRecipes, setSharedRecipes] = useState<SharedRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSharedRecipes();
  }, []);

  const fetchSharedRecipes = async () => {
    try {
      const { data, error } = await supabase
        .from('shared_recipes')
        .select(`
          recipes (
            id,
            title,
            description,
            cooking_time,
            image_url,
            category
          ),
          shared_by,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      console.log("Fetched shared recipes:", data);
      setSharedRecipes(data || []);
    } catch (error) {
      console.error("Error fetching shared recipes:", error);
      toast.error("Failed to load shared recipes");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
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
              <Button variant="ghost" onClick={() => window.open("/", "_blank")}>
                Go to site <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Shared Recipes
          </h1>
          {sharedRecipes.length === 0 ? (
            <div className="text-center text-gray-500">
              No recipes have been shared yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sharedRecipes.map((shared) => (
                <Card 
                  key={shared.recipes.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/recipe/${shared.recipes.id}`)}
                >
                  {shared.recipes.image_url && (
                    <img
                      src={shared.recipes.image_url}
                      alt={shared.recipes.title}
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <CardHeader>
                    <CardTitle>{shared.recipes.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500 mb-4">{shared.recipes.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        Cooking time: {shared.recipes.cooking_time} mins
                      </span>
                      <span className="text-sm text-gray-500">
                        Shared on: {formatDate(shared.created_at)}
                      </span>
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

export default SharedRecipes;

