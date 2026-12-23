
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Heart, Clock, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/database";
import { toast } from "sonner";
import { SaveButton } from "@/components/LikeAnimation";
import { getRecipeImageUrl } from "@/lib/recipe-media";

interface Recipe {
  id: string;
  title: string;
  description?: string;
  cooking_time?: number;
  category: string;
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
          src={getRecipeImageUrl(recipe.id)}
          alt={recipe.title}
          className="h-48 w-full object-cover transition-transform hover:scale-105 duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = "/placeholder.svg";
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
