
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Heart, Clock, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SaveButton } from "@/components/LikeAnimation";

interface Recipe {
  id: string;
  title: string;
  description?: string;
  cooking_time?: number;
  image_url?: string;
  category: string;
  nutritional_info?: any;
}

interface RecipeCardProps {
  recipe: Recipe;
  isSaved?: boolean;
  onSave?: (id: string) => Promise<void>;
  onShare?: (id: string, title: string) => Promise<void>;
}

export const RecipeCard = ({ 
  recipe, 
  isSaved = false,
  onSave,
  onShare 
}: RecipeCardProps) => {
  const navigate = useNavigate();
  const [showAnimation, setShowAnimation] = useState(false);
  const [isRecipeSaved, setIsRecipeSaved] = useState(isSaved);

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

  const defaultSaveRecipe = async (recipeId: string) => {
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
      setIsRecipeSaved(true);
      setShowAnimation(true);
      setTimeout(() => setShowAnimation(false), 1000);
      toast.success("Recipe saved successfully!");
    } catch (error) {
      console.error("Error saving recipe:", error);
      toast.error("Failed to save recipe");
    }
  };

  const defaultShareRecipe = async (recipeId: string, recipeTitle: string) => {
    try {
      const shareUrl = `${window.location.origin}/recipe/${recipeId}`;
      
      if (navigator.share) {
        await navigator.share({
          title: `Check out this recipe: ${recipeTitle}`,
          text: `I found this amazing recipe on Cook Book: ${recipeTitle}`,
          url: shareUrl
        });
        toast.success("Thanks for sharing!");
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing recipe:", error);
      toast.error("Failed to share recipe");
    }
  };

  const handleSave = async () => {
    if (onSave) {
      await onSave(recipe.id);
      setIsRecipeSaved(true);
      setShowAnimation(true);
      setTimeout(() => setShowAnimation(false), 1000);
    } else {
      await defaultSaveRecipe(recipe.id);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) {
      await onShare(recipe.id, recipe.title);
    } else {
      await defaultShareRecipe(recipe.id, recipe.title);
    }
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all cursor-pointer bg-white dark:bg-gray-800 flex-shrink-0 transform hover:-translate-y-1 duration-200 relative"
      onClick={() => navigate(`/recipe/${recipe.id}`)}
    >
      {showAnimation && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          <SaveButton 
            isSaved={true}
            onSave={() => {}}
            showAnimation={true}
            size="lg"
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
          />
        </div>
      )}

      <div className="relative">
        <img
          src={recipe.image_url || getRecipeImage(recipe)}
          alt={recipe.title}
          className="h-48 w-full object-cover transition-transform hover:scale-105 duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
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
        {recipe.description && (
          <p className="text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 text-sm">{recipe.description}</p>
        )}
        {recipe.cooking_time && (
          <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
            <Clock className="h-4 w-4 mr-1" />
            <span>{recipe.cooking_time} mins</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-0 flex justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="dark:text-gray-400 hover:bg-transparent"
          onClick={handleShare}
        >
          <Share2 className="h-4 w-4" />
        </Button>
        <SaveButton
          isSaved={isRecipeSaved}
          onSave={(e) => {
            e.stopPropagation();
            handleSave();
          }}
          size="md"
        />
      </CardFooter>
    </Card>
  );
};
