import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChefHat, Clock3, ImagePlus, Loader2, Video } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const categories = ["Vegetarian", "Non-Vegetarian", "Beverages", "Desserts", "Snacks"];

const UploadRecipe = () => {
  const navigate = useNavigate();
  const [authChecking, setAuthChecking] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [cookingTime, setCookingTime] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const imagePreviewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile],
  );

  useEffect(() => {
    if (!imagePreviewUrl) return;
    return () => URL.revokeObjectURL(imagePreviewUrl);
  }, [imagePreviewUrl]);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!active) return;

        if (!data.session) {
          navigate("/auth", { replace: true });
          return;
        }

        setIsSignedIn(true);
      } catch {
        if (active) navigate("/auth", { replace: true });
      } finally {
        if (active) setAuthChecking(false);
      }
    };

    void verifySession();
    return () => {
      active = false;
    };
  }, [navigate]);

  if (authChecking || !isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
          <Loader2 className="h-5 w-5 animate-spin" />
          Checking your account…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="sticky top-0 z-20 border-b bg-white/95 shadow-sm backdrop-blur dark:border-gray-700 dark:bg-gray-800/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            className="flex items-center gap-2 text-gray-900 transition-colors hover:text-orange-600 dark:text-gray-100"
            onClick={() => navigate("/")}
            aria-label="Cook Book home"
          >
            <ChefHat className="h-8 w-8 text-orange-500" />
            <span className="text-xl font-semibold">Cook Book</span>
          </button>
          <Button variant="ghost" onClick={() => navigate("/profile")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Profile
          </Button>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-orange-600">From your kitchen</p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl">
            Share a recipe
          </h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-300">
            Add the details, ingredients, and moments that make your dish special.
          </p>
        </div>

        <form onSubmit={(event) => event.preventDefault()} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="dark:border-gray-700 dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-xl dark:text-gray-100">Recipe details</CardTitle>
              <CardDescription className="dark:text-gray-400">A few clear details help everyone cook along.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="recipe-title">Title</Label>
                <Input
                  id="recipe-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Sunday tomato pasta"
                  maxLength={120}
                  required
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="recipe-category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="recipe-category" aria-label="Category">
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cooking-time">Cooking time <span className="font-normal text-muted-foreground">(minutes)</span></Label>
                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="cooking-time"
                      className="pl-9"
                      type="number"
                      min="1"
                      max="1440"
                      inputMode="numeric"
                      value={cookingTime}
                      onChange={(event) => setCookingTime(event.target.value)}
                      placeholder="45"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="recipe-description">Description</Label>
                <Textarea
                  id="recipe-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What makes this recipe worth sharing?"
                  maxLength={1000}
                  className="min-h-24 resize-y"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="recipe-ingredients">Ingredients <span className="font-normal text-muted-foreground">(one per line)</span></Label>
                <Textarea
                  id="recipe-ingredients"
                  value={ingredients}
                  onChange={(event) => setIngredients(event.target.value)}
                  placeholder={'2 cups flour\n1 cup milk\nA pinch of salt'}
                  className="min-h-36 resize-y"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="recipe-steps">Steps <span className="font-normal text-muted-foreground">(one per line)</span></Label>
                <Textarea
                  id="recipe-steps"
                  value={steps}
                  onChange={(event) => setSteps(event.target.value)}
                  placeholder={'Prepare the ingredients.\nCook until golden.\nServe warm.'}
                  className="min-h-40 resize-y"
                  required
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <Card className="dark:border-gray-700 dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-lg dark:text-gray-100">Recipe photos & video</CardTitle>
                <CardDescription className="dark:text-gray-400">Add a cover photo and an optional cooking video.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="recipe-image">Cover photo</Label>
                  {imagePreviewUrl ? (
                    <div className="overflow-hidden rounded-lg border dark:border-gray-700">
                      <img src={imagePreviewUrl} alt="Recipe cover preview" className="h-48 w-full object-cover" />
                    </div>
                  ) : (
                    <label htmlFor="recipe-image" className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-gray-50 px-4 text-center transition-colors hover:border-orange-400 hover:bg-orange-50/50 dark:border-gray-600 dark:bg-gray-900/50 dark:hover:bg-gray-700/50">
                      <ImagePlus className="mb-2 h-7 w-7 text-orange-500" />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100">Choose a photo</span>
                      <span className="mt-1 text-xs text-muted-foreground">JPG, PNG, or another image format</span>
                    </label>
                  )}
                  <Input
                    id="recipe-image"
                    type="file"
                    accept="image/*"
                    className="cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-orange-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-orange-700 dark:file:bg-orange-950 dark:file:text-orange-200"
                    onChange={(event) => setImageFile(event.currentTarget.files?.[0] ?? null)}
                  />
                  {imageFile && <p className="truncate text-xs text-muted-foreground">Selected: {imageFile.name}</p>}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="recipe-video">Cooking video <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <label htmlFor="recipe-video" className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-gray-50 px-4 text-center transition-colors hover:border-orange-400 hover:bg-orange-50/50 dark:border-gray-600 dark:bg-gray-900/50 dark:hover:bg-gray-700/50">
                    <Video className="mb-2 h-6 w-6 text-orange-500" />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-100">Choose a video</span>
                    <span className="mt-1 text-xs text-muted-foreground">MP4, WebM, or Ogg</span>
                  </label>
                  <Input
                    id="recipe-video"
                    type="file"
                    accept="video/mp4,video/webm,video/ogg"
                    className="cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-orange-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-orange-700 dark:file:bg-orange-950 dark:file:text-orange-200"
                    onChange={(event) => setVideoFile(event.currentTarget.files?.[0] ?? null)}
                  />
                  {videoFile && <p className="truncate text-xs text-muted-foreground">Selected: {videoFile.name}</p>}
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 bg-orange-50/70 dark:border-orange-900 dark:bg-orange-950/30">
              <CardContent className="pt-6">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Recipe ownership needs a quick decision</p>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  The connected recipes table has no <code className="rounded bg-white/80 px-1 py-0.5 text-xs dark:bg-gray-900">author_id</code> field. Saving is paused so recipes aren’t added without the creator link you requested.
                </p>
              </CardContent>
            </Card>

            <Button type="submit" size="lg" className="w-full" disabled>
              Save Recipe
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default UploadRecipe;