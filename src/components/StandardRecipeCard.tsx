import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock } from "lucide-react";
import { SaveButton } from "./LikeAnimation";
import { supabase } from "@/integrations/supabase/database";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

interface RecipeCardProps {
  recipe: {
    id: string;
    title: string;
    description?: string | null;
    image_url?: string | null;
    cooking_time?: number | null;
    category?: string | null;
  };
  variant?: "simple" | "detailed";
  className?: string;
}

export const StandardRecipeCard = ({ 
  recipe, 
  variant = "detailed",
  className = "" 
}: RecipeCardProps) => {
  const navigate = useNavigate();
  const [showAnimation, setShowAnimation] = useState(false);
  
  const { data: isAuthenticated } = useQuery({
    queryKey: ['auth-status'],
    queryFn: async () => {
      const { data } = await supabase.auth.getSession();
      return !!data.session;
    },
  });

  const { data: savedStatus, refetch: refetchSavedStatus } = useQuery({
    queryKey: ['saved-status', recipe.id],
    queryFn: async () => {
      if (!isAuthenticated) return false;
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return false;
      
      const { data, error } = await supabase
        .from('saved_recipes')
        .select('id')
        .eq('recipe_id', recipe.id)
        .eq('user_id', session.user.id)
        .single();
      
      if (error && error.code !== 'PGRST116') return false;
      return !!data;
    },
    enabled: !!isAuthenticated,
  });

  const getRecipeImage = (recipe: RecipeCardProps['recipe']): string => {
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
    } 
    
    const fallbacks = {
      vegetarian: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
      non_vegetarian: "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800",
      beverages: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800",
      desserts: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800",
      snacks: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800"
    };
    
    return recipe.category && fallbacks[recipe.category as keyof typeof fallbacks] 
      ? fallbacks[recipe.category as keyof typeof fallbacks] 
      : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";
  };

  const handleSaveRecipe = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    
    try {
      if (!isAuthenticated) {
        toast.error("Please login to save recipes");
        return;
      }
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Session expired. Please login again");
        return;
      }
      
      if (savedStatus) {
        // Recipe is already saved, so remove it
        const { data } = await supabase
          .from('saved_recipes')
          .select('id')
          .eq('recipe_id', recipe.id)
          .eq('user_id', session.user.id)
          .single();
          
        if (data) {
          await supabase
            .from('saved_recipes')
            .delete()
            .eq('id', data.id);
          toast.success("Recipe removed from saved collection");
        }
      } else {
        // Recipe is not saved, so save it
        setShowAnimation(true);
        setTimeout(() => setShowAnimation(false), 1000);
        
        await supabase
          .from('saved_recipes')
          .insert([
            { recipe_id: recipe.id, user_id: session.user.id }
          ]);
          
        toast.success("Recipe saved to your collection!");
      }
      
      // Refetch saved status
      await refetchSavedStatus();
      
    } catch (error) {
      console.error("Error saving recipe:", error);
      toast.error("Failed to save recipe");
    }
  };

  return (
    <Card 
      className={`overflow-hidden hover:shadow-lg transition-all cursor-pointer dark:bg-gray-800 dark:border-gray-700 transform hover:-translate-y-1 duration-200 h-full flex flex-col ${className}`}
      onClick={() => navigate(`/recipe/${recipe.id}`)}
    >
      <div className="relative h-48">
        <img
          src={recipe.image_url || getRecipeImage(recipe)}
          alt={recipe.title}
          className="h-full w-full object-cover transition-transform hover:scale-105 duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = getRecipeImage(recipe);
          }}
        />
        {recipe.category && (
          <Badge 
            className="absolute top-2 right-2 capitalize bg-orange-500/90 hover:bg-orange-600"
          >
            {recipe.category}
          </Badge>
        )}
      </div>
      
      <CardHeader className="pb-2 flex-shrink-0">
        <CardTitle className="dark:text-white text-xl line-clamp-2">{recipe.title}</CardTitle>
      </CardHeader>
      
      {variant === "detailed" && recipe.description && (
        <CardContent className="pb-3 flex-grow">
          <p className="text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 text-sm">
            {recipe.description}
          </p>
          {recipe.cooking_time && (
            <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
              <Clock className="h-4 w-4 mr-1" />
              <span>{recipe.cooking_time} mins</span>
            </div>
          )}
        </CardContent>
      )}
      
      <CardFooter className="pt-0 flex justify-end mt-auto">
        <div onClick={(e) => e.stopPropagation()}>
          <SaveButton 
            isSaved={savedStatus}
            onSave={handleSaveRecipe}
            showAnimation={showAnimation}
            size="md"
            className="hover:bg-transparent"
          />
        </div>
      </CardFooter>
    </Card>
  );
};
