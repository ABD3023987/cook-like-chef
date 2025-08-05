
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat } from "lucide-react";

const About = () => {
  const navigate = useNavigate();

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
              <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
              <Button variant="ghost" onClick={() => navigate("/about")}>About</Button>
              <Button variant="ghost" onClick={() => navigate("/contact")}>Contact</Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">About Cook Book</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">What We Offer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Diverse Recipes</h3>
                <p className="text-gray-600">
                  From vegetarian delights to hearty meat dishes, refreshing beverages 
                  to delectable desserts, we offer a wide range of recipes to suit every 
                  taste and dietary preference.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Nutritional Information</h3>
                <p className="text-gray-600">
                  Every recipe comes with detailed nutritional information, helping you 
                  make informed decisions about your meals and maintain a balanced diet.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Meet Our Team</h2>
            <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col md:flex-row items-center gap-6">
              <img 
                src="/lovable-uploads/1c6cf801-82e8-40e8-921a-13271d2236c0.png" 
                alt="Team Member" 
                className="w-32 h-32 rounded-full object-cover"
              />
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Balaji Parvathi</h3>
                <p className="text-gray-600">
                  Lead Developer & Recipe Curator from Chennai. Passionate about creating 
                  amazing culinary experiences through technology and bringing people 
                  together through the love of cooking.
                </p>
                <div className="mt-3">
                  <p className="text-sm text-gray-500">📍 Vadapalani, Chennai</p>
                  <p className="text-sm text-gray-500">📧 Balajiparvathi13@gmail.com</p>
                  <p className="text-sm text-gray-500">📞 +91 9092157699</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Join Our Community</h2>
            <p className="text-gray-600">
              Create an account to save your favorite recipes, share your cooking experiences, 
              and be part of our growing community of food enthusiasts. Whether you're a 
              beginner or an experienced chef, there's always something new to discover 
              at Cook Book.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default About;
