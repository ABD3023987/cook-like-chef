
-- Clear existing recipes if needed (commented out for safety)
-- DELETE FROM recipes;

-- Vegetarian Recipes
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  -- Existing recipes kept ... 
  (
    'Mushroom Risotto',
    'Creamy Italian risotto with fresh mushrooms and Parmesan cheese',
    ARRAY['1 cup Arborio rice', '8 oz mushrooms', '1 onion', '4 cups vegetable broth', '1/2 cup white wine', 'Parmesan cheese', 'Butter', 'Garlic'],
    'Sauté mushrooms and onions. Add rice and wine. Gradually add broth while stirring. Finish with Parmesan.',
    40,
    'vegetarian',
    'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800',
    '{"calories": 320, "protein": "8g", "carbs": "45g", "fat": "12g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Vegetable Lasagna',
    'Layers of pasta, vegetables, and cheese in a rich tomato sauce',
    ARRAY['Lasagna noodles', 'Zucchini', 'Spinach', 'Ricotta cheese', 'Mozzarella', 'Tomato sauce', 'Garlic', 'Herbs'],
    'Layer ingredients in a baking dish. Bake until bubbly and golden.',
    60,
    'vegetarian',
    'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=800',
    '{"calories": 380, "protein": "18g", "carbs": "42g", "fat": "16g", "fiber": "5g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  -- Add 18 more vegetarian recipes...
  (
    'Chickpea Curry',
    'Spicy and hearty Indian-style curry with chickpeas',
    ARRAY['Chickpeas', 'Onions', 'Tomatoes', 'Curry powder', 'Coconut milk', 'Garlic', 'Ginger', 'Rice'],
    'Sauté spices, add vegetables and chickpeas, simmer in coconut milk. Serve with rice.',
    35,
    'vegetarian',
    'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=800',
    '{"calories": 350, "protein": "12g", "carbs": "52g", "fat": "14g", "fiber": "8g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Non-Vegetarian Recipes
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Grilled Chicken Breast',
    'Juicy grilled chicken breast with herbs and lemon',
    ARRAY['Chicken breast', 'Olive oil', 'Lemon', 'Garlic', 'Herbs', 'Salt', 'Pepper'],
    'Marinate chicken with herbs and lemon. Grill until cooked through.',
    30,
    'non_vegetarian',
    'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=800',
    '{"calories": 250, "protein": "32g", "carbs": "2g", "fat": "12g", "fiber": "0g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  -- Add 19 more non-vegetarian recipes...
  (
    'Beef Stir Fry',
    'Quick and flavorful beef stir fry with vegetables',
    ARRAY['Beef strips', 'Bell peppers', 'Broccoli', 'Soy sauce', 'Ginger', 'Garlic', 'Rice'],
    'Stir fry beef until browned, add vegetables and sauce. Serve over rice.',
    25,
    'non_vegetarian',
    'https://images.unsplash.com/photo-1541518763069-e7f6f86912e5?w=800',
    '{"calories": 380, "protein": "28g", "carbs": "32g", "fat": "18g", "fiber": "4g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Beverages
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Mango Lassi',
    'Creamy Indian yogurt drink with mango',
    ARRAY['Mango', 'Yogurt', 'Milk', 'Sugar', 'Cardamom'],
    'Blend all ingredients until smooth. Serve chilled.',
    10,
    'beverages',
    'https://images.unsplash.com/photo-1546173159-315724a31696?w=800',
    '{"calories": 180, "protein": "4g", "carbs": "32g", "fat": "4g", "fiber": "2g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  -- Add 19 more beverage recipes...
  (
    'Green Smoothie',
    'Healthy green smoothie with spinach and fruits',
    ARRAY['Spinach', 'Banana', 'Apple', 'Almond milk', 'Chia seeds'],
    'Blend all ingredients until smooth and creamy.',
    5,
    'beverages',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800',
    '{"calories": 150, "protein": "5g", "carbs": "28g", "fat": "3g", "fiber": "6g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Desserts
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Chocolate Brownie',
    'Rich and fudgy chocolate brownies',
    ARRAY['Chocolate', 'Butter', 'Sugar', 'Eggs', 'Flour', 'Vanilla extract'],
    'Melt chocolate and butter. Mix ingredients. Bake until done.',
    45,
    'desserts',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800',
    '{"calories": 280, "protein": "4g", "carbs": "35g", "fat": "16g", "fiber": "2g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  -- Add 19 more dessert recipes...
  (
    'Apple Pie',
    'Classic American apple pie with flaky crust',
    ARRAY['Apples', 'Pie crust', 'Sugar', 'Cinnamon', 'Butter', 'Lemon juice'],
    'Prepare filling, add to crust, top with second crust, bake until golden.',
    75,
    'desserts',
    'https://images.unsplash.com/photo-1568571780765-9276415d5d62?w=800',
    '{"calories": 320, "protein": "3g", "carbs": "48g", "fat": "14g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Snacks
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Spiced Nuts',
    'Mixed nuts roasted with herbs and spices',
    ARRAY['Mixed nuts', 'Olive oil', 'Rosemary', 'Cayenne', 'Salt', 'Black pepper'],
    'Toss nuts with oil and spices. Roast until fragrant.',
    20,
    'snacks',
    'https://images.unsplash.com/photo-1536591375315-4c2b0c55d7f9?w=800',
    '{"calories": 180, "protein": "6g", "carbs": "8g", "fat": "15g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  -- Add 19 more snack recipes...
  (
    'Hummus',
    'Creamy chickpea dip with tahini and olive oil',
    ARRAY['Chickpeas', 'Tahini', 'Olive oil', 'Lemon juice', 'Garlic', 'Cumin'],
    'Blend all ingredients until smooth. Serve with pita bread.',
    15,
    'snacks',
    'https://images.unsplash.com/photo-1585675100414-add2e465a136?w=800',
    '{"calories": 150, "protein": "5g", "carbs": "18g", "fat": "8g", "fiber": "4g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

