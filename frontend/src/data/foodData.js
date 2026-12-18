/* =========================================================
   Food Menu, Categories & Reviews Data (src/data/foodData.js)
   All food images live in public/images/ so Next.js serves
   them from "/images/filename".
========================================================= */

export const categories = [
  {
    name: "All",
    subtitle: "Every Dish on Our Menu",
    image: "/images/hero-food.jpg"
  },
  {
    name: "Biryani",
    subtitle: "Rich & Aromatic",
    image: "/images/chicken-biryani.jpg"
  },
  {
    name: "Pizza",
    subtitle: "Cheesy & Wood-Fired",
    image: "/images/margherita-pizza.jpg"
  },
  {
    name: "Burgers",
    subtitle: "Juicy & Crispy",
    image: "/images/chicken-burger.jpg"
  },
  {
    name: "North Indian",
    subtitle: "Creamy & Spiced Curries",
    image: "/images/paneer-butter-masala.svg"
  },
  {
    name: "Chinese",
    subtitle: "Spicy Wok Specials",
    image: "/images/chinese-food.jpg"
  },
  {
    name: "Desserts",
    subtitle: "Sweet & Decadent",
    image: "/images/chocolate-cake.jpg"
  },
  {
    name: "Beverages",
    subtitle: "Cool & Refreshing",
    image: "/images/fresh-juice.jpg"
  }
];

export const initialFoodItems = [
  {
    id: 1,
    name: "Chicken Biryani",
    category: "Biryani",
    price: 220,
    popular: true,
    image: "/images/chicken-biryani.jpg",
    description:
      "Fragrant long-grain basmati rice layered with tender spiced chicken, saffron, and caramelized onions."
  },
  {
    id: 2,
    name: "Veg Biryani",
    category: "Biryani",
    price: 160,
    popular: false,
    image: "/images/veg-biryani.jpg",
    description:
      "Aromatic basmati rice slow-cooked with fresh garden vegetables, paneer cubes, cashews, and mint raita."
  },
  {
    id: 3,
    name: "Margherita Pizza",
    category: "Pizza",
    price: 199,
    popular: true,
    image: "/images/margherita-pizza.jpg",
    description:
      "Crispy hand-tossed crust topped with tangy tomato sauce, melted mozzarella cheese, and fresh basil."
  },
  {
    id: 4,
    name: "Chicken Burger",
    category: "Burgers",
    price: 150,
    popular: true,
    image: "/images/chicken-burger.jpg",
    description:
      "Golden crispy chicken fillet with cheddar cheese, crisp lettuce, ripe tomato, and signature spicy mayo."
  },
  {
    id: 5,
    name: "French Fries",
    category: "Burgers",
    price: 100,
    popular: false,
    image: "/images/french-fries.jpg",
    description:
      "Crunchy golden potato fries dusted with sea salt and served with classic tomato ketchup and cheese dip."
  },
  {
    id: 6,
    name: "Paneer Pizza",
    category: "Pizza",
    price: 250,
    popular: true,
    image: "/images/paneer-pizza.jpg",
    description:
      "Smoky tandoori-marinated paneer cubes, crunchy bell peppers, red onions, and rich mozzarella cheese."
  },
  {
    id: 7,
    name: "Chocolate Cake",
    category: "Desserts",
    price: 120,
    popular: false,
    image: "/images/chocolate-cake.jpg",
    description:
      "Moist dark chocolate sponge layered with silky chocolate ganache and topped with dark chocolate curls."
  },
  {
    id: 8,
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 80,
    popular: false,
    image: "/images/fresh-juice.jpg",
    description:
      "Chilled, freshly squeezed Valencia oranges with zero added sugar or artificial preservatives."
  },
  {
    id: 9,
    name: "Chicken Noodles",
    category: "Chinese",
    price: 180,
    popular: false,
    image: "/images/chinese-food.jpg",
    description:
      "Wok-tossed noodles cooked with tender chicken strips, crunchy vegetables, and savory soy-garlic sauce."
  },
  {
    id: 10,
    name: "Ice Cream",
    category: "Desserts",
    price: 90,
    popular: false,
    image: "/images/ice-cream.svg",
    description:
      "Creamy vanilla, chocolate, and strawberry scoops topped with chocolate drizzle and crispy wafer rolls."
  },
  {
    id: 11,
    name: "Paneer Butter Masala",
    category: "North Indian",
    price: 200,
    popular: true,
    image: "/images/paneer-butter-masala.svg",
    description:
      "Soft cottage cheese cubes simmered in a rich, velvety tomato-butter gravy finished with fresh cream."
  },
  {
    id: 12,
    name: "Veg Fried Rice",
    category: "Chinese",
    price: 140,
    popular: false,
    image: "/images/veg-fried-rice.svg",
    description:
      "Steamed basmati rice stir-fried on high flame with crisp carrots, peas, spring onions, and soy sauce."
  }
];

export const whyChooseUsItems = [
  {
    id: 1,
    icon: "⚡",
    title: "30-Minute Express Delivery",
    description:
      "Our dedicated local delivery riders bring your order piping hot in insulated bags within 30 minutes."
  },
  {
    id: 2,
    icon: "🍳",
    title: "Freshly Prepared Meals",
    description:
      "Every dish is cooked fresh to order using farm-fresh vegetables, authentic spices, and zero preservatives."
  },
  {
    id: 3,
    icon: "🛡️",
    title: "100% Hygienic Kitchen",
    description:
      "Strict kitchen sanitization, tamper-evident packaging, and regular quality checks for complete peace of mind."
  },
  {
    id: 4,
    icon: "💰",
    title: "Honest & Affordable Pricing",
    description:
      "Restaurant-quality food at transparent prices with zero hidden charges and free doorstep delivery."
  }
];

export const customerReviews = [
  {
    id: 1,
    name: "Aarav Sharma",
    location: "Indiranagar, Bengaluru",
    rating: 5,
    dish: "Chicken Biryani",
    comment:
      "The Chicken Biryani arrived steaming hot in 22 minutes! Authentic spices and generous portions. Definitely my go-to weekend order."
  },
  {
    id: 2,
    name: "Priya Nair",
    location: "Koramangala, Bengaluru",
    rating: 5,
    dish: "Paneer Butter Masala",
    comment:
      "Creamy, rich, and balanced flavors. Loved how easy it was to customize my cart and place an order in seconds."
  },
  {
    id: 3,
    name: "Rohan Verma",
    location: "HSR Layout, Bengaluru",
    rating: 5,
    dish: "Margherita Pizza",
    comment:
      "Crispy crust, fresh basil, and melted mozzarella—still hot when it reached my door. Foodie Express never disappoints!"
  }
];
