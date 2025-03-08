
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">About Cook Book</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">What We Offer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Diverse Recipes</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  From vegetarian delights to hearty meat dishes, refreshing beverages 
                  to delectable desserts, we offer a wide range of recipes to suit every 
                  taste and dietary preference.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Nutritional Information</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Every recipe comes with detailed nutritional information, helping you 
                  make informed decisions about your meals and maintain a balanced diet.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Join Our Community</h2>
            <p className="text-gray-600 dark:text-gray-400">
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
