
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, Menu, X } from "lucide-react";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useTheme } from "next-themes";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  const navigationLinks = [
    { name: "Home", path: "/" },
    { name: "Explore", path: "/explore" },
    { name: "Saved Recipes", path: "/saved-recipes" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" }
  ];

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo Section */}
          <div className="flex items-center">
            <div 
              className="flex items-center cursor-pointer" 
              onClick={() => navigate("/")}
            >
              <ChefHat className="w-8 h-8 text-orange-500" />
              <span className="ml-2 text-2xl font-semibold text-gray-900 dark:text-white">
                Cook Book
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navigationLinks.map((link) => (
              <Button 
                key={link.path}
                variant={isActiveRoute(link.path) ? "default" : "ghost"} 
                className={isActiveRoute(link.path) 
                  ? "bg-orange-500 text-white hover:bg-orange-600" 
                  : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                }
                onClick={() => navigate(link.path)}
              >
                {link.name}
              </Button>
            ))}
          </div>

          {/* Mobile Menu Button & Profile Dropdown */}
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[250px] sm:w-[300px]">
                <div className="flex flex-col gap-4 py-4">
                  <div className="flex items-center mb-4">
                    <ChefHat className="w-8 h-8 text-orange-500" />
                    <span className="ml-2 text-xl font-semibold">Cook Book</span>
                  </div>
                  {navigationLinks.map((link) => (
                    <Button 
                      key={link.path}
                      variant={isActiveRoute(link.path) ? "default" : "ghost"} 
                      className={isActiveRoute(link.path) 
                        ? "w-full justify-start bg-orange-500 text-white hover:bg-orange-600" 
                        : "w-full justify-start"
                      }
                      onClick={() => {
                        navigate(link.path);
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      {link.name}
                    </Button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
            <ProfileDropdown />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
