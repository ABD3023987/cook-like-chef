import { supabase } from "@/integrations/supabase/database";

/**
 * Recipes has no image-path column, so recipe covers use a stable Storage key
 * derived from the recipe UUID. Uploads and all recipe cards share this key.
 */
export const getRecipeImageUrl = (recipeId: string) =>
  supabase.storage
    .from("recipe-images")
    .getPublicUrl(`${recipeId}/cover`).data.publicUrl;