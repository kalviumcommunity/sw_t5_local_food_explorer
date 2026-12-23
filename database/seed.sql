WITH inserted_states AS (
    INSERT INTO states (name)
    VALUES
        ('Andhra Pradesh'),
        ('Tamil Nadu'),
        ('Karnataka'),
        ('Telangana'),
        ('Kerala')
    ON CONFLICT (lower(trim(name))) DO UPDATE SET name = EXCLUDED.name
    RETURNING id, name
),
inserted_categories AS (
    INSERT INTO categories (name)
    VALUES
        ('Breakfast'),
        ('Rice'),
        ('Main Course'),
        ('Snack')
    ON CONFLICT (lower(trim(name))) DO UPDATE SET name = EXCLUDED.name
    RETURNING id, name
),
sample_dishes (state_name, category_name, dish_name, dish_description, dish_price) AS (
    VALUES
        ('Andhra Pradesh', 'Breakfast', 'Pesarattu',
         'A crisp green gram dosa traditionally served with ginger chutney.', 90.00),
        ('Tamil Nadu', 'Breakfast', 'Idli',
         'Steamed fermented rice and lentil cakes served with sambar and chutney.', 60.00),
        ('Tamil Nadu', 'Rice', 'Lemon Rice',
         'Seasoned rice cooked with lemon juice, peanuts, curry leaves and spices.', 70.00),
        ('Karnataka', 'Rice', 'Bisi Bele Bath',
         'A hearty rice dish of lentils, vegetables and a fragrant Karnataka spice blend.', 120.00),
        ('Karnataka', 'Breakfast', 'Masala Dosa',
         'A crisp dosa filled with spiced potatoes and served with sambar and chutney.', 80.00),
        ('Telangana', 'Rice', 'Hyderabadi Biryani',
         'Fragrant basmati rice and spiced meat cooked together in the dum style.', 250.00),
        ('Telangana', 'Snack', 'Sakinalu',
         'Crunchy sesame and rice flour spirals traditionally prepared for festivals.', 100.00),
        ('Kerala', 'Breakfast', 'Appam',
         'Soft-centered fermented rice pancakes with crisp lacy edges.', 90.00),
        ('Kerala', 'Main Course', 'Kerala Fish Curry',
         'Fish simmered in a tangy coconut and red chilli curry.', 180.00),
        ('Andhra Pradesh', 'Main Course', 'Gongura Mutton',
         'Mutton cooked with tangy gongura leaves and Andhra spices.', 220.00)
)
INSERT INTO dishes (
    state_id,
    category_id,
    name,
    description,
    estimated_price
)
SELECT
    inserted_states.id,
    inserted_categories.id,
    sample_dishes.dish_name,
    sample_dishes.dish_description,
    sample_dishes.dish_price
FROM sample_dishes
JOIN inserted_states ON inserted_states.name = sample_dishes.state_name
JOIN inserted_categories ON inserted_categories.name = sample_dishes.category_name
ON CONFLICT (state_id, category_id, lower(trim(name))) DO UPDATE
SET
    description = EXCLUDED.description,
    estimated_price = EXCLUDED.estimated_price;
