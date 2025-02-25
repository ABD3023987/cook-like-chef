
-- Add more recipes to each category

-- Additional Vegetarian Recipes
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Spinach and Ricotta Cannelloni',
    'Classic Italian pasta tubes filled with spinach and ricotta cheese',
    ARRAY['Cannelloni pasta', 'Fresh spinach', 'Ricotta cheese', 'Tomato sauce', 'Mozzarella', 'Garlic', 'Nutmeg'],
    'Mix spinach with ricotta, fill pasta tubes, top with sauce and cheese, bake until golden.',
    55,
    'vegetarian',
    'https://images.unsplash.com/photo-1633436374961-09b92742047f?w=800',
    '{"calories": 420, "protein": "22g", "carbs": "48g", "fat": "18g", "fiber": "4g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Mediterranean Quinoa Bowl',
    'Healthy bowl with quinoa, roasted vegetables, and feta cheese',
    ARRAY['Quinoa', 'Cherry tomatoes', 'Cucumber', 'Red onion', 'Feta cheese', 'Olive oil', 'Lemon juice'],
    'Cook quinoa, roast vegetables, combine with fresh ingredients and dressing.',
    30,
    'vegetarian',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
    '{"calories": 380, "protein": "12g", "carbs": "45g", "fat": "16g", "fiber": "7g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Additional Non-Vegetarian Recipes
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Lemon Herb Roasted Salmon',
    'Fresh salmon fillet roasted with herbs and lemon',
    ARRAY['Salmon fillet', 'Lemon', 'Fresh herbs', 'Olive oil', 'Garlic', 'Black pepper', 'Sea salt'],
    'Season salmon, arrange lemon and herbs, roast until perfectly cooked.',
    25,
    'non_vegetarian',
    'https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=800',
    '{"calories": 320, "protein": "34g", "carbs": "2g", "fat": "18g", "fiber": "0g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Chicken Tikka Masala',
    'Aromatic Indian curry with tender chicken in a rich tomato sauce',
    ARRAY['Chicken breast', 'Yogurt', 'Tomato sauce', 'Cream', 'Garam masala', 'Ginger', 'Garlic', 'Spices'],
    'Marinate chicken, grill, then simmer in spiced tomato-cream sauce.',
    45,
    'non_vegetarian',
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
    '{"calories": 450, "protein": "38g", "carbs": "18g", "fat": "24g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Additional Beverages
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Berry Blast Smoothie',
    'Refreshing smoothie packed with mixed berries and yogurt',
    ARRAY['Mixed berries', 'Greek yogurt', 'Honey', 'Almond milk', 'Chia seeds'],
    'Blend all ingredients until smooth and creamy.',
    5,
    'beverages',
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800',
    '{"calories": 180, "protein": "8g", "carbs": "28g", "fat": "4g", "fiber": "6g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Spiced Chai Latte',
    'Warming Indian tea with aromatic spices and milk',
    ARRAY['Black tea', 'Milk', 'Cardamom', 'Cinnamon', 'Ginger', 'Cloves', 'Honey'],
    'Simmer tea with spices, add milk and honey, strain and serve.',
    15,
    'beverages',
    'https://images.unsplash.com/photo-1561336526-2914f13ceb29?w=800',
    '{"calories": 120, "protein": "4g", "carbs": "18g", "fat": "5g", "fiber": "0g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Additional Desserts
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Tiramisu',
    'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone cream',
    ARRAY['Ladyfingers', 'Mascarpone', 'Coffee', 'Eggs', 'Sugar', 'Cocoa powder'],
    'Layer coffee-dipped ladyfingers with mascarpone mixture, dust with cocoa.',
    30,
    'desserts',
    'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800',
    '{"calories": 380, "protein": "7g", "carbs": "42g", "fat": "22g", "fiber": "1g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Lemon Cheesecake',
    'Creamy cheesecake with a bright lemon flavor',
    ARRAY['Cream cheese', 'Graham crackers', 'Butter', 'Sugar', 'Eggs', 'Lemon', 'Sour cream'],
    'Make crust, prepare filling, bake until set, chill thoroughly.',
    65,
    'desserts',
    'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800',
    '{"calories": 400, "protein": "8g", "carbs": "38g", "fat": "24g", "fiber": "1g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );

-- Additional Snacks
INSERT INTO recipes (title, description, ingredients, instructions, cooking_time, category, image_url, nutritional_info, author_id)
VALUES
  (
    'Bruschetta',
    'Italian appetizer with fresh tomatoes and basil on toasted bread',
    ARRAY['Baguette', 'Tomatoes', 'Basil', 'Garlic', 'Olive oil', 'Balsamic vinegar'],
    'Toast bread, prepare tomato mixture, assemble and serve.',
    20,
    'snacks',
    'https://images.unsplash.com/photo-1572695151647-088a0b614326?w=800',
    '{"calories": 180, "protein": "4g", "carbs": "24g", "fat": "8g", "fiber": "2g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  ),
  (
    'Sweet and Spicy Popcorn',
    'Homemade popcorn with a blend of sweet and spicy seasonings',
    ARRAY['Popcorn kernels', 'Butter', 'Sugar', 'Chili powder', 'Salt', 'Cayenne'],
    'Pop corn, toss with melted butter and seasoning mixture.',
    10,
    'snacks',
    'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=800',
    '{"calories": 140, "protein": "2g", "carbs": "18g", "fat": "7g", "fiber": "3g"}'::jsonb,
    (SELECT id FROM profiles LIMIT 1)
  );
