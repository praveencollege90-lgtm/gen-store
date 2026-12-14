-- Sample data for local development.
-- Product IDs 1-20 match frontend/src/data/mockData.ts, because the product
-- pages still render that file and send its IDs to the cart API.
USE genstore;

INSERT INTO categories (id, name) VALUES
  (1, 'Grocery'),
  (2, 'Snacks'),
  (3, 'Drinks'),
  (4, 'Household Items'),
  (5, 'Personal Care'),
  (6, 'Frozen Foods')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products (id, name, description, price, stock, category_id, image) VALUES
  (1,  'Organic Brown Rice',       'Premium quality organic brown rice, rich in fiber and nutrients. Perfect for healthy meals.', 12.99, 45, 1, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400'),
  (2,  'Whole Wheat Pasta',        'Delicious whole wheat pasta made from 100% durum wheat. Great source of protein.',             5.99, 60, 1, 'https://images.unsplash.com/photo-1551462147-37bd3c7b8271?w=400'),
  (3,  'Organic Honey',            'Pure organic honey from local beekeepers. Natural sweetener with health benefits.',           15.99, 30, 1, 'https://images.unsplash.com/photo-1587049352846-4a222e784833?w=400'),
  (4,  'Premium Olive Oil',        'Extra virgin olive oil, cold-pressed from the finest olives. Perfect for cooking.',           18.99, 25, 1, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400'),
  (5,  'Mixed Nuts Pack',          'A delicious mix of almonds, cashews, and walnuts. Great for healthy snacking.',                9.99, 80, 2, 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400'),
  (6,  'Protein Granola Bars',     'High-protein granola bars with oats, nuts, and dried fruits. Perfect on-the-go snack.',        7.99, 100, 2, 'https://images.unsplash.com/photo-1604881991720-f91add269bed?w=400'),
  (7,  'Potato Chips - Sea Salt',  'Crispy kettle-cooked potato chips with a touch of sea salt. Simply irresistible.',             4.99, 75, 2, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400'),
  (8,  'Chocolate Cookies',        'Soft-baked chocolate chip cookies made with real chocolate chunks.',                           6.99, 50, 2, 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400'),
  (9,  'Cold Brew Coffee',         'Smooth and rich cold brew coffee, ready to drink. No added sugar.',                            4.49, 90, 3, 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400'),
  (10, 'Fresh Orange Juice',       '100% pure orange juice with no added preservatives. Freshly squeezed flavor.',                 5.99, 65, 3, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400'),
  (11, 'Green Tea - Organic',      'Premium organic green tea leaves. Rich in antioxidants.',                                      8.99, 40, 3, 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400'),
  (12, 'Sparkling Water - Lemon',  'Refreshing sparkling water with natural lemon flavor. Zero calories.',                         3.99, 120, 3, 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=400'),
  (13, 'Eco Laundry Detergent',    'Plant-based laundry detergent that''s tough on stains, gentle on clothes.',                   14.99, 55, 4, 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=400'),
  (14, 'Dish Soap - Citrus',       'Powerful dish soap with fresh citrus scent. Cuts through grease easily.',                      4.99, 70, 4, 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400'),
  (15, 'Paper Towels - 6 Pack',    'Absorbent paper towels, perfect for spills and cleaning. 6 rolls per pack.',                  11.99, 85, 4, 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400'),
  (16, 'Natural Shampoo',          'Sulfate-free natural shampoo with essential oils. Suitable for all hair types.',              12.99, 45, 5, 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400'),
  (17, 'Organic Body Lotion',      'Deeply moisturizing body lotion made with organic ingredients.',                              16.99, 35, 5, 'https://images.unsplash.com/photo-1556228852-80a5a1ab4e5e?w=400'),
  (18, 'Bamboo Toothbrush Set',    'Eco-friendly bamboo toothbrushes. Set of 4. Biodegradable and sustainable.',                   9.99, 95, 5, 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400'),
  (19, 'Frozen Mixed Vegetables',  'Flash-frozen mixed vegetables to lock in freshness and nutrients.',                            6.99, 110, 6, 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400'),
  (20, 'Vanilla Ice Cream',        'Creamy premium vanilla ice cream made with real vanilla beans.',                               7.99, 50, 6, 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400')
ON DUPLICATE KEY UPDATE
  name = VALUES(name), description = VALUES(description), price = VALUES(price),
  stock = VALUES(stock), category_id = VALUES(category_id), image = VALUES(image);
