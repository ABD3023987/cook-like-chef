
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ChefHat, Coffee, Salad, Cookie, UtensilsCrossed } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const categories = [
    { name: "Vegetarian", icon: <Salad className="w-8 h-8" />, color: "bg-green-100" },
    { name: "Non-Vegetarian", icon: <UtensilsCrossed className="w-8 h-8" />, color: "bg-red-100" },
    { name: "Beverages", icon: <Coffee className="w-8 h-8" />, color: "bg-amber-100" },
    { name: "Desserts", icon: <Cookie className="w-8 h-8" />, color: "bg-pink-100" },
    { name: "Snacks", icon: <ChefHat className="w-8 h-8" />, color: "bg-blue-100" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900">Cook Book</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => navigate("/auth")}>
                Login
              </Button>
              <Button onClick={() => navigate("/auth?mode=signup")}>Sign Up</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-orange-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
              Food & Beverages
              <span className="block text-orange-500">Recipe Collection</span>
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
              Discover delicious recipes from around the world. Save your favorites and create your own collection.
            </p>
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Browse Categories</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.name} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className={`${category.color} p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4`}>
                  {category.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
                <p className="mt-2 text-gray-500">
                  Explore our collection of {category.name.toLowerCase()} recipes
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Choose Our Cookbook?</h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div>
                <div className="flex items-center justify-center">
                  <ChefHat className="w-12 h-12 text-orange-500" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">Expert Recipes</h3>
                <p className="mt-2 text-gray-500">Curated by professional chefs</p>
              </div>
              <div>
                <div className="flex items-center justify-center">
                  <UtensilsCrossed className="w-12 h-12 text-orange-500" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">Easy to Follow</h3>
                <p className="mt-2 text-gray-500">Step by step instructions</p>
              </div>
              <div>
                <div className="flex items-center justify-center">
                  <Coffee className="w-12 h-12 text-orange-500" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">Save Favorites</h3>
                <p className="mt-2 text-gray-500">Create your personal collection</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
