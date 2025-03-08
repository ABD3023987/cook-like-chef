
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "./pages/Index";
import About from "./pages/About";
import Contact from "./pages/Contact";
import RecipeDetail from "./pages/RecipeDetail";
import SavedRecipes from "./pages/SavedRecipes";
import CategoryPage from "./pages/CategoryPage";
import ExploreRecipes from "./pages/ExploreRecipes";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import Profile from "./pages/Profile";
import Header from "./components/Header";

// Initialize the query client
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="recipe-app-theme">
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/recipe/:id" element={<RecipeDetail />} />
                <Route path="/saved" element={<SavedRecipes />} />
                <Route path="/saved-recipes" element={<SavedRecipes />} />
                <Route path="/category/:category" element={<CategoryPage />} />
                <Route path="/explore" element={<ExploreRecipes />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
          <Toaster />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
