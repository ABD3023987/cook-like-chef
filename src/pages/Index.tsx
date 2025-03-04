import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ChefHat, Coffee, Salad, Cookie, UtensilsCrossed, Heart, Search, Mail, Trash2, Share2, Loader2 } from "lucide-react";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

interface SavedRecipe {
  id: string;
  recipe_id: string;
  recipes: {
    id: string;
    title: string;
  };
}

const Index = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLongPressing, setIsLongPressing] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<{id: string, title: string, category: string}[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { data: savedRecipes, refetch: refetchSavedRecipes } = useQuery({
    queryKey: ['saved-recipes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('saved_recipes')
        .select(`
          id,
          recipe_id,
          recipes (
            id,
            title
          )
        `);
      if (error) throw error;
      return data as SavedRecipe[];
    },
    enabled: isAuthenticated,
  });

  const { data: recipes, isLoading } = useQuery({
    queryKey: ['featured-recipes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const performSearch = async (searchTerm: string) => {
    setSearchTerm(searchTerm);
    
    if (!searchTerm || !searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    
    try {
      setIsSearching(true);
      const { data, error } = await supabase
        .from('recipes')
        .select('id, title, category')
        .ilike('title', `%${searchTerm}%`)
        .limit(8);
        
      if (error) throw error;
      console.log("Search results:", data);
      setSearchResults(data || []);
    } catch (error) {
      console.error("Error searching recipes:", error);
      toast.error("Search failed. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchOpen && searchTerm) {
        performSearch(searchTerm);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, searchOpen]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && searchTerm.trim()) {
      event.preventDefault();
      performSearch(searchTerm);
    }
  };

  const handleRemoveFromSaved = async (savedRecipeId: string) => {
    try {
      const { error } = await supabase
        .from('saved_recipes')
        .delete()
        .eq('id', savedRecipeId);

      if (error) throw error;
      
      await refetchSavedRecipes();
      toast.success("Recipe removed from saved collection");
    } catch (error) {
      console.error("Error removing recipe:", error);
      toast.error("Failed to remove recipe");
    }
  };

  const handleShare = async (recipeId: string) => {
    try {
      const shareUrl = `${window.location.origin}/recipe/${recipeId}`;
      const whatsappUrl = `https://wa.me/?text=Check out this recipe! ${encodeURIComponent(shareUrl)}`;
      window.open(whatsappUrl, '_blank');
      toast.success("Opening WhatsApp to share recipe");
    } catch (error) {
      console.error("Error sharing recipe:", error);
      toast.error("Failed to share recipe");
    }
  };

  let longPressTimer: ReturnType<typeof setTimeout>;

  const handleMouseDown = () => {
    if (!isAuthenticated) return;
    
    longPressTimer = setTimeout(() => {
      setIsLongPressing(true);
      setPopoverOpen(true);
    }, 500); // 500ms for long press
  };

  const handleMouseUp = () => {
    clearTimeout(longPressTimer);
    setIsLongPressing(false);
  };

  const handleTouchStart = () => {
    if (!isAuthenticated) return;
    
    longPressTimer = setTimeout(() => {
      setIsLongPressing(true);
      setPopoverOpen(true);
    }, 500);
  };

  const handleTouchEnd = () => {
    clearTimeout(longPressTimer);
    setIsLongPressing(false);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    validateEmail(newEmail);
  };

  const handleNewsletterSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      toast.error(emailError || "Please enter a valid email address");
      return;
    }
    toast.success("Thank you for subscribing to our cookbook newsletter!");
    setEmail("");
    setEmailError("");
  };

  const categories = [
    { name: "Vegetarian", icon: <Salad className="w-8 h-8" />, color: "bg-green-100", textColor: "text-green-800", path: "/category/vegetarian" },
    { name: "Non-Vegetarian", icon: <UtensilsCrossed className="w-8 h-8" />, color: "bg-red-100", textColor: "text-red-800", path: "/category/non_vegetarian" },
    { name: "Beverages", icon: <Coffee className="w-8 h-8" />, color: "bg-amber-100", textColor: "text-amber-800", path: "/category/beverages" },
    { name: "Desserts", icon: <Cookie className="w-8 h-8" />, color: "bg-pink-100", textColor: "text-pink-800", path: "/category/desserts" },
    { name: "Snacks", icon: <ChefHat className="w-8 h-8" />, color: "bg-blue-100", textColor: "text-blue-800", path: "/category/snacks" },
  ];

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1543353071-087092ec393a?w=1000&auto=format')] bg-fixed bg-cover">
      <nav className="bg-white/95 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900">Cook Book</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="ghost" 
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    About
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src="/lovable-uploads/c1f31b7c-452d-4ac4-964f-2d764196b22c.png" alt="Balaji" />
                        <AvatarFallback>BA</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold text-lg">Balaji</h4>
                        <p className="text-sm text-gray-500">Cookbook Creator</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPopoverOpen(false);
                        navigate('/about');
                      }}
                    >
                      Go
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              <Button variant="ghost" onClick={() => navigate("/contact")}>Contact</Button>
              {isAuthenticated && (
                <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="ghost" 
                      onMouseDown={handleMouseDown}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={handleMouseUp}
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      onClick={() => {
                        if (!isLongPressing) {
                          navigate("/saved-recipes");
                        }
                      }}
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      Saved Recipes
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80" align="end">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Saved Recipes</h4>
                      <div className="divide-y">
                        {savedRecipes?.length === 0 ? (
                          <p className="text-sm text-gray-500 py-2">No saved recipes yet</p>
                        ) : (
                          savedRecipes?.map((saved) => (
                            <div 
                              key={saved.id} 
                              className="flex items-center justify-between py-2"
                            >
                              <span 
                                className="text-sm cursor-pointer hover:text-blue-500"
                                onClick={() => {
                                  setPopoverOpen(false);
                                  navigate(`/recipe/${saved.recipes.id}`);
                                }}
                              >
                                {saved.recipes.title}
                              </span>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleShare(saved.recipes.id)}
                                >
                                  <Share2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                                  onClick={() => handleRemoveFromSaved(saved.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <ProfileDropdown />
              ) : (
                <>
                  <Button variant="outline" onClick={() => navigate("/auth")}>
                    Login
                  </Button>
                  <Button onClick={() => navigate("/auth?mode=signup")}>Sign Up</Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white sm:text-5xl md:text-6xl">
              Food & Beverages
              <span className="block text-orange-400">Recipe Collection</span>
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-gray-100 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
              Discover delicious recipes from around the world. Save your favorites and create your own collection.
            </p>
            
            <div className="mt-8 relative max-w-lg mx-auto">
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <Button 
                    variant="outline" 
                    className="w-full justify-between bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
                    onClick={() => {
                      setSearchOpen(true);
                      setSearchResults([]);
                    }}
                  >
                    <div className="flex items-center">
                      <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                      <span>Search recipes...</span>
                    </div>
                    <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                      <span className="text-xs">⌘</span>K
                    </kbd>
                  </Button>
                </div>
                <Button 
                  onClick={() => navigate("/explore")}
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                >
                  Explore
                </Button>
              </div>
              
              <CommandDialog 
                open={searchOpen} 
                onOpenChange={(open) => {
                  setSearchOpen(open);
                  if (open) {
                    setSearchTerm("");
                    setSearchResults([]);
                  }
                }}
              >
                <CommandInput 
                  placeholder="Search for recipes..." 
                  value={searchTerm}
                  onValueChange={(value) => {
                    setSearchTerm(value);
                  }}
                  onKeyDown={handleKeyDown}
                  autoFocus
                />
                <CommandList>
                  {isSearching && (
                    <div className="py-6 text-center text-sm flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Searching...</span>
                    </div>
                  )}
                  
                  {!isSearching && searchTerm && searchResults.length === 0 && (
                    <CommandEmpty>No recipes found. Try a different search term or press Enter to search.</CommandEmpty>
                  )}
                  
                  {searchResults.length > 0 && (
                    <CommandGroup heading="Recipes">
                      {searchResults.map(recipe => (
                        <CommandItem 
                          key={recipe.id}
                          onSelect={() => {
                            navigate(`/recipe/${recipe.id}`);
                            setSearchOpen(false);
                          }}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>{recipe.title}</span>
                            <span className="ml-2 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full capitalize">
                              {recipe.category}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </CommandList>
              </CommandDialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <Button 
            onClick={() => navigate("/explore")}
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            <Search className="w-4 h-4 mr-2" />
            Explore All Recipes
          </Button>
        </div>
        <h2 className="text-3xl font-bold text-white mb-8 text-center">Browse Categories</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card 
              key={category.name} 
              className="hover:shadow-xl transition-all cursor-pointer backdrop-blur-sm bg-white/90 transform hover:-translate-y-1 border-2 border-transparent hover:border-orange-300"
              onClick={() => navigate(category.path)}
            >
              <CardContent className="p-6">
                <div className={`${category.color} p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4 shadow-md`}>
                  <div className={category.textColor}>
                    {category.icon}
                  </div>
                </div>
                <h3 className={`text-xl font-semibold ${category.textColor}`}>{category.name}</h3>
                <p className="mt-2 text-gray-600">
                  Explore our collection of {category.name.toLowerCase()} recipes
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {recipes && recipes.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Featured Recipes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card 
                key={recipe.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer backdrop-blur-sm bg-white/90 dark:bg-gray-800/90"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                <CardContent className="p-6">
                  {recipe.image_url && (
                    <div className="aspect-video mb-4 overflow-hidden rounded-lg">
                      <img 
                        src={recipe.image_url} 
                        alt={recipe.title}
                        className="w-full h-full object-cover transition-transform hover:scale-105"
                      />
                    </div>
                  )}
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{recipe.title}</h3>
                  <p className="mt-2 text-gray-500 dark:text-gray-400 line-clamp-2">{recipe.description}</p>
                  <div className="mt-4 flex items-center gap-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {recipe.cooking_time} mins
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {recipe.category}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-8">Why Choose Our Cookbook?</h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div>
                <div className="flex items-center justify-center">
                  <ChefHat className="w-12 h-12 text-orange-400" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">Expert Recipes</h3>
                <p className="mt-2 text-gray-200">Curated by professional chefs</p>
              </div>
              <div>
                <div className="flex items-center justify-center">
                  <UtensilsCrossed className="w-12 h-12 text-orange-400" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">Easy to Follow</h3>
                <p className="mt-2 text-gray-200">Step by step instructions</p>
              </div>
              <div>
                <div className="flex items-center justify-center">
                  <Coffee className="w-12 h-12 text-orange-400" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">Save Favorites</h3>
                <p className="mt-2 text-gray-200">Create your personal collection</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/95 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <Avatar className="w-32 h-32 border-4 border-orange-500">
                <AvatarImage src="/lovable-uploads/c1f31b7c-452d-4ac4-964f-2d764196b22c.png" alt="BALAJI" />
                <AvatarFallback>BA</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">BALAJI</h2>
              <p className="text-lg text-gray-600 max-w-2xl">
                Welcome to my cookbook website! I'm passionate about sharing delicious recipes that bring joy to your kitchen. 
                This platform is designed to make cooking accessible and enjoyable for everyone, from beginners to experienced chefs. 
                Here you'll find a carefully curated collection of recipes across different categories, with detailed instructions 
                and nutritional information to help you make informed choices about what you cook and eat.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Join Our Cookbook Community</h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter and receive weekly recipes, cooking tips, and exclusive content directly in your inbox.
            </p>
            <form onSubmit={handleNewsletterSignup} className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto">
              <div className="relative flex-grow w-full">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={handleEmailChange}
                  className={`pl-10 w-full ${emailError ? 'border-red-500' : ''}`}
                />
                {emailError && (
                  <p className="text-red-500 text-sm mt-1 text-left">{emailError}</p>
                )}
              </div>
              <Button 
                type="submit" 
                className="bg-orange-500 hover:bg-orange-600 w-full sm:w-auto"
                disabled={!!emailError}
              >
                Subscribe
              </Button>
            </form>
            <p className="text-sm text-gray-500 mt-4">
              Join {Math.floor(Math.random() * 5000 + 10000)} home chefs who already subscribed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
