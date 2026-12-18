// Dummy catalogue. Every brand here is invented for this demo.
// `pack` and `colour` are only used by scripts/generate-product-images.js, which draws
// the old SVG pack illustrations. The store now shows the photos in
// frontend/public/products/*.jpg (credits in CREDITS.md there).

const categories = [
  { id: 1, name: "Grocery" },
  { id: 2, name: "Snacks" },
  { id: 3, name: "Drinks" },
  { id: 4, name: "Household Items" },
  { id: 5, name: "Personal Care" },
  { id: 6, name: "Frozen Foods" },
];

// [id, category, brand, name, unit, price, mrp, stock, featured, pack, colour, description]
const rows = [
  [1, 1, "Rangar Select", "Chakki Fresh Atta", "5 kg", 265, 310, 60, 1, "sack", "#c98a2b", "Stone-ground whole wheat flour for soft rotis and parathas. Milled in small batches."],
  [2, 1, "Rangar Select", "Aged Basmati Rice", "5 kg", 649, 780, 35, 1, "sack", "#8a5a2b", "Long-grain basmati aged for 12 months. Cooks up fluffy and fragrant for biryani and pulao."],
  [3, 1, "Dadi's Tin", "Toor Dal", "1 kg", 169, 190, 80, 1, "pouch", "#d99a1c", "Unpolished toor dal, sorted and cleaned. The everyday base for dal tadka and sambar."],
  [4, 1, "Dadi's Tin", "Moong Dal (Split)", "1 kg", 145, null, 70, 0, "pouch", "#b8a11f", "Light, quick-cooking split moong dal. Good for khichdi, cheela and simple dals."],
  [5, 1, "Peeli Sarson", "Kachi Ghani Mustard Oil", "1 L", 178, 205, 48, 1, "bottle", "#d08a12", "Cold-pressed mustard oil with a sharp, traditional aroma. For tadka, pickles and frying."],
  [6, 1, "Dadi's Tin", "Turmeric Powder", "200 g", 62, null, 95, 0, "pouch", "#e0a100", "Bright, earthy haldi ground from whole turmeric fingers. No added colour."],
  [7, 1, "Dadi's Tin", "Garam Masala", "100 g", 88, 99, 64, 0, "box", "#9c3b22", "A warm blend of whole spices, roasted and ground. Add a pinch at the end of cooking."],
  [8, 1, "Rangar Select", "Sulphur-free Sugar", "1 kg", 52, null, 120, 0, "pouch", "#5f8fb5", "Fine-grain sugar for chai, sweets and everyday use."],
  [9, 1, "Gau Aangan", "Pure Cow Ghee", "500 ml", 365, 410, 14, 1, "jar", "#d9a320", "Slow-cooked cow ghee with a grainy texture and rich aroma."],

  [10, 2, "Chatpat Junction", "Bikaneri Bhujia", "400 g", 118, 140, 90, 1, "pouch", "#c8551b", "Crisp moth-bean bhujia with a peppery kick. Best with evening chai."],
  [11, 2, "Chatpat Junction", "Masala Potato Chips", "90 g", 35, null, 150, 0, "pouch", "#d1392b", "Thin-cut potato chips tossed in a tangy Indian masala."],
  [12, 2, "Chatpat Junction", "Roasted Makhana", "80 g", 99, 125, 42, 1, "pouch", "#3f7d5c", "Fox nuts roasted with a little ghee and black pepper. A light, crunchy snack."],
  [13, 2, "Chai Saathi", "Glucose Biscuits", "800 g", 85, 95, 110, 0, "box", "#d9a441", "Classic milk-and-wheat biscuits made for dunking. Family pack."],
  [14, 2, "Chai Saathi", "Jeera Cookies", "200 g", 48, null, 75, 0, "box", "#8f6a3a", "Buttery, savoury cookies baked with roasted cumin."],
  [15, 2, "Jhatpat", "Masala Instant Noodles", "Pack of 6", 84, 96, 130, 1, "box", "#e0b020", "Ready in two minutes with a spicy masala tastemaker in every pack."],
  [16, 2, "Meetha Pal", "Peanut Chikki", "250 g", 75, 90, 18, 0, "box", "#a5622a", "Roasted peanuts set in jaggery. Snappy, sweet and winter-ready."],

  [17, 3, "Pahadi Kettle", "Assam CTC Tea", "500 g", 245, 290, 66, 1, "box", "#a3301f", "Strong, full-bodied CTC tea that stands up to milk, ginger and elaichi."],
  [18, 3, "Pahadi Kettle", "Filter Coffee Powder", "200 g", 165, null, 38, 0, "pouch", "#5a3a26", "Medium-roast coffee and chicory blend for a proper South Indian filter kaapi."],
  [19, 3, "Ras Bagiya", "Mango Fruit Drink", "1 L", 98, 115, 72, 1, "carton", "#e08a14", "Thick mango drink made with Alphonso pulp. Serve chilled."],
  [20, 3, "Ras Bagiya", "Aam Panna", "750 ml", 120, null, 26, 0, "bottle", "#7fa02e", "Raw mango cooler concentrate with roasted cumin and black salt. Makes 12 glasses."],
  [21, 3, "Ras Bagiya", "Rose Sharbat Syrup", "750 ml", 145, 165, 40, 0, "bottle", "#c73a5c", "Rose-flavoured syrup for sharbat, milk and falooda."],
  [22, 3, "Nariyal Wala", "Tender Coconut Water", "200 ml", 45, null, 96, 0, "carton", "#4b9a7a", "Nothing but tender coconut water. No added sugar."],
  [23, 3, "Doodhiya", "Masala Chaas", "200 ml", 20, null, 0, 0, "carton", "#4f86b8", "Spiced buttermilk with cumin, mint and a hint of green chilli."],

  [24, 4, "Ujla Ghar", "Detergent Powder", "4 kg", 399, 460, 44, 1, "sack", "#2f6fb3", "Lifts everyday stains in bucket or machine wash, with a fresh finish."],
  [25, 4, "Ujla Ghar", "Dishwash Liquid (Lemon)", "750 ml", 139, 160, 58, 1, "bottle", "#6ea22a", "Cuts through greasy kadhais with just a few drops. Lemon scented."],
  [26, 4, "Ujla Ghar", "Dishwash Bar", "Pack of 4", 60, null, 105, 0, "bar", "#3f8f4a", "Long-lasting bar that doesn't turn mushy. Includes a scrubber."],
  [27, 4, "Saaf Aangan", "Floor Cleaner (Jasmine)", "1 L", 168, 199, 52, 0, "bottle", "#8a5bb0", "Cleans and freshens tiles, marble and mosaic floors."],
  [28, 4, "Saaf Aangan", "Toilet Cleaner", "1 L", 152, null, 47, 0, "bottle", "#1f5fa8", "Thick formula that clings under the rim and removes limescale."],
  [29, 4, "Saaf Aangan", "Grass Broom", "1 pc", 130, 150, 9, 0, "broom", "#b08a3c", "Soft natural-grass broom for indoor sweeping, with a sturdy grip."],
  [30, 4, "Deepak", "Cotton Wicks & Diya Set", "12 diyas", 110, 135, 33, 0, "box", "#c2571f", "Twelve clay diyas with hand-rolled cotton wicks for puja and festivals."],

  [31, 5, "Neemleaf & Co", "Neem & Tulsi Soap", "Pack of 4", 148, 176, 88, 1, "bar", "#4d8a3d", "Gentle daily soap with neem and tulsi extracts."],
  [32, 5, "Neemleaf & Co", "Amla Shampoo", "340 ml", 219, 265, 45, 1, "bottle", "#2f6b46", "Amla and shikakai shampoo for stronger, shinier hair."],
  [33, 5, "Neemleaf & Co", "Coconut Hair Oil", "500 ml", 235, 260, 56, 0, "bottle", "#3b87b0", "Pure, non-sticky coconut oil for hair and skin."],
  [34, 5, "Daant Dost", "Clove & Mint Toothpaste", "200 g", 112, 130, 77, 0, "tube", "#bf3434", "Everyday protection with clove oil and cool mint."],
  [35, 5, "Daant Dost", "Bamboo Toothbrush", "Pack of 4", 160, null, 62, 0, "box", "#7a8f3a", "Soft charcoal bristles on a compostable bamboo handle."],
  [36, 5, "Gulabo", "Rose Water", "120 ml", 65, null, 12, 0, "bottle", "#d0587c", "Steam-distilled rose water to tone and refresh."],
  [37, 5, "Gulabo", "Aloe Vera Gel", "200 g", 135, 160, 49, 0, "jar", "#5aa36a", "Light, cooling gel for face, body and sunburn."],

  [38, 6, "Barfila", "Green Peas", "1 kg", 135, 160, 68, 1, "pouch", "#3f9140", "Sweet peas frozen within hours of picking. Straight from freezer to pan."],
  [39, 6, "Barfila", "Mixed Vegetables", "500 g", 95, null, 54, 0, "pouch", "#d07a1e", "Carrot, beans, peas and corn, cut and ready for pulao or sabzi."],
  [40, 6, "Barfila", "Aloo Paratha", "Pack of 5", 120, 145, 37, 1, "box", "#b0622a", "Stuffed potato parathas. Three minutes on a hot tawa."],
  [41, 6, "Barfila", "Veg Samosa", "Pack of 12", 165, 190, 16, 0, "box", "#c48a22", "Crisp cocktail samosas with a spiced potato and pea filling."],
  [42, 6, "Kulfi Gali", "Malai Kulfi", "Pack of 6", 210, 240, 24, 1, "box", "#d08aa0", "Slow-reduced milk kulfi with cardamom and pistachio."],
];

const slug = (s) =>
  s.toLowerCase().replace(/['()&]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const products = rows.map(
  ([id, category_id, brand, name, unit, price, mrp, stock, featured, pack, colour, description]) => ({
    id, category_id, brand, name, unit, price, mrp, stock,
    featured: Boolean(featured), pack, colour, description,
    image: `/products/${slug(name)}.jpg`,
  })
);

const promoCodes = [
  { code: "FRESH10", description: "10% off your first order over ₹499", kind: "percent", value: 10, min_subtotal: 499, first_order_only: true },
  { code: "SAVE50", description: "₹50 off orders over ₹999", kind: "flat", value: 50, min_subtotal: 999, first_order_only: false },
];

module.exports = { categories, products, promoCodes };
