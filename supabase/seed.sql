
-- Insert new vegetarian recipes
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Spinach and Mushroom Quiche',
    'A delicious vegetarian quiche filled with spinach, mushrooms, and cheese',
    ARRAY['2 cups fresh spinach', '8 oz mushrooms', '1 onion', '4 eggs', '1 cup heavy cream', '1 cup cheese', 'Salt and pepper', 'Pie crust'],
    'Preheat oven to 375°F. Sauté mushrooms and onions. Wilt spinach. Mix eggs with cream. Combine all ingredients in pie crust. Bake for 35-40 minutes.',
    45,
    'vegetarian',
    'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?w=800',
    '{"calories": 350, "protein": "12g", "carbs": "28g", "fat": "22g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Mediterranean Quinoa Bowl',
    'A healthy and filling vegetarian bowl with quinoa, roasted vegetables, and feta cheese',
    ARRAY['1 cup quinoa', 'Cherry tomatoes', 'Cucumber', 'Red onion', 'Feta cheese', 'Olive oil', 'Lemon juice', 'Fresh herbs'],
    'Cook quinoa according to package instructions. Chop vegetables. Combine all ingredients in a bowl. Dress with olive oil and lemon juice.',
    25,
    'vegetarian',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
    '{"calories": 420, "protein": "15g", "carbs": "58g", "fat": "18g", "fiber": "8g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Crispy Tofu Stir-Fry',
    'A flavorful Asian-inspired vegetarian stir-fry with crispy tofu and colorful vegetables',
    ARRAY['1 block firm tofu', 'Broccoli', 'Bell peppers', 'Carrots', 'Soy sauce', 'Ginger', 'Garlic', 'Sesame oil'],
    'Press and cube tofu. Fry until crispy. Stir-fry vegetables. Combine with sauce and serve over rice.',
    30,
    'vegetarian',
    'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?w=800',
    '{"calories": 380, "protein": "22g", "carbs": "32g", "fat": "20g", "fiber": "6g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );
