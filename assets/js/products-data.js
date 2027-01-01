// Single Source of Truth for Vanraj Oil Mill (A A MASTER & Co.) Product Catalog
// Used by both the storefront (window.VANRAJ_PRODUCTS) and the Node/SQLite backend (module.exports).
// All prices, MRPs, and pack variants preserved from the original catalog.
// Do NOT add unverified ratings, review counts, lab claims, or licence numbers.

const VANRAJ_PRODUCTS = [
  {
    id: 'groundnut-oil-15kg',
    slug: 'groundnut-oil-15kg',
    name: 'Filtered Groundnut Oil Tin – 15 Kg',
    shortName: 'Filtered Groundnut Oil',
    category: 'Groundnut Oil',
    type: 'Double Filtered',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-groundnut.webp',
    gallery: [
      'assets/images/products/tin-groundnut.webp',
      'assets/images/products/jar-5l-groundnut.webp'
    ],
    imageAlt: 'Vanraj filtered groundnut oil 15kg tin',
    featured: true,
    badge: 'Gujarat Classic',
    price: 3120,
    stock: 'available',
    description: 'Traditional double-filtered groundnut (singtel) oil from A A MASTER & Co. in Palanpur, suited for Gujarati cooking, tadka, and deep frying. Contact the mill to confirm current batch details and pack availability.',
    cookingUses: ['Deep frying & farsan', 'Daily tadka & sabzi', 'Traditional Gujarati snacks'],
    storageInfo: 'Store tightly sealed in a cool, dry place away from direct sunlight and heat.',
    highlights: ['Rich natural peanut aroma', 'Available from 1 L pouch to 15 kg tin', 'Direct from Palanpur mill'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 3272, price: 3120 },
      { packSize: '15 L Tin', packaging: 'Tin', mrp: 3098, price: 2771 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 1140, price: 963 },
      { packSize: '1 L Pouch', packaging: 'Pouch', mrp: 235, price: 195 }
    ]
  },
  {
    id: 'cottonseed-oil-15kg',
    slug: 'cottonseed-oil-15kg',
    name: 'Refined Cottonseed Oil Tin – 15 Kg',
    shortName: 'Refined Cottonseed Oil',
    category: 'Cottonseed Oil',
    type: 'Refined Kapasiya',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-cottonseed.webp',
    gallery: [
      'assets/images/products/tin-cottonseed.webp',
      'assets/images/products/bottle-1l-cottonseed.webp'
    ],
    imageAlt: 'Vanraj refined cottonseed oil kapasiya 15kg tin',
    featured: true,
    badge: 'Everyday Value',
    price: 2250,
    stock: 'available',
    description: 'Light, neutral refined cottonseed (kapasiya) oil suited for everyday Indian cooking, frying, and commercial kitchens. Contact the mill to confirm current batch specifications and rates.',
    cookingUses: ['Everyday sabzi & dal', 'Crisp namkeen & frying', 'Restaurants & caterers'],
    storageInfo: 'Keep container closed after every use. Store away from moisture and direct sunlight.',
    highlights: ['Mild taste that highlights spices', 'Popular for both homes and bulk buyers', 'Multiple retail & tin pack sizes'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 2480, price: 2250 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 890, price: 790 },
      { packSize: '1 L PET Bottle', packaging: 'Bottle', mrp: 258, price: 182 },
      { packSize: '1 L Pouch', packaging: 'Pouch', mrp: 180, price: 155 }
    ]
  },
  {
    id: 'mustard-oil-15kg',
    slug: 'mustard-oil-15kg',
    name: 'Vanraj Kachi Ghani Mustard Oil – 15 Kg',
    shortName: 'Pure Mustard Oil',
    category: 'Mustard Oil',
    type: 'Kachi Ghani / Cold Pressed',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/van-420.webp',
    gallery: [
      'assets/images/products/van.webp',
      'assets/images/products/van-640.webp'
    ],
    imageAlt: 'Vanraj Lion Brand pure mustard oil 15kg tin',
    featured: true,
    badge: 'Lion Brand',
    price: 2450,
    stock: 'available',
    description: 'Vanraj Lion Brand mustard oil from A A MASTER & Co. in Palanpur, known for its bold traditional aroma. Contact the mill to confirm current pressing details, label information, and pack availability.',
    cookingUses: ['Pickles & traditional recipes', 'Sautéing & tadka', 'North & West Indian curries'],
    storageInfo: 'Store upright in a cool, dry place away from heat sources.',
    highlights: ['Signature A A MASTER & Co. Lion Brand tin', 'Classic sharp mustard flavor', 'Ideal for households and wholesale supply'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 2950, price: 2450 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 980, price: 850 },
      { packSize: '1 L Bottle', packaging: 'Bottle', mrp: 220, price: 175 },
      { packSize: '1 L Pouch', packaging: 'Pouch', mrp: 195, price: 160 }
    ]
  },
  {
    id: 'soyabean-oil-15kg',
    slug: 'soyabean-oil-15kg',
    name: 'Refined Soyabean Oil Tin – 15 Kg',
    shortName: 'Refined Soyabean Oil',
    category: 'Soyabean Oil',
    type: 'Refined',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/soya-420.webp',
    gallery: [
      'assets/images/products/soya.webp',
      'assets/images/products/soya-640.webp'
    ],
    imageAlt: 'Kamal refined soyabean oil 15kg tin by A A MASTER & Co.',
    featured: true,
    badge: 'Kamal Brand',
    price: 2593,
    stock: 'available',
    description: 'Kamal refined soyabean oil packed by A A MASTER & Co. for versatile, light daily cooking. Contact the mill to confirm current formulation, stock, and bulk pricing.',
    cookingUses: ['Daily family cooking', 'Stir-frying & baking', 'Hotels & institutional kitchens'],
    storageInfo: 'Keep sealed in a dry cupboard away from direct sunlight.',
    highlights: ['Packed by A A MASTER & Co., Palanpur', 'Neutral everyday flavor profile', 'Convenient pouch, jar & tin packs'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 2820, price: 2593 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 920, price: 820 },
      { packSize: '1 L Pouch', packaging: 'Pouch', mrp: 185, price: 162 }
    ]
  },
  {
    id: 'groundnut-oil-15l',
    slug: 'groundnut-oil-15l',
    name: 'Vanraj Refined Groundnut Oil – 15 Ltr',
    shortName: 'Refined Groundnut Oil',
    category: 'Groundnut Oil',
    type: 'Refined Singtel',
    packaging: '15 L Tin',
    image: 'assets/images/products/tin-groundnut.webp',
    gallery: [
      'assets/images/products/tin-groundnut.webp',
      'assets/images/products/jar-5l-groundnut.webp'
    ],
    imageAlt: 'Vanraj refined groundnut oil 15 litre tin',
    featured: false,
    badge: 'Commercial Tin',
    price: 2771,
    stock: 'available',
    description: 'Refined groundnut oil in a commercial 15 L tin for households and food businesses needing a lighter aroma. Ask the mill about current batch details, rate, and delivery.',
    cookingUses: ['Commercial frying', 'Festive cooking & snacks', 'Catering & tiffin services'],
    storageInfo: 'Store sealed on a clean, dry surface away from direct heat.',
    highlights: ['Lighter refined peanut profile', 'Sealed 15 L bulk tin', 'Bulk dispatch available across Banaskantha & Gujarat'],
    variants: [
      { packSize: '15 L Tin', packaging: 'Tin', mrp: 3098, price: 2771 }
    ]
  },
  {
    id: 'corn-oil-15kg',
    slug: 'corn-oil-15kg',
    name: 'Refined Corn Oil Tin – 15 Kg',
    shortName: 'Refined Corn Oil',
    category: 'Corn Oil',
    type: 'Refined Makai',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-corn.webp',
    gallery: ['assets/images/products/tin-corn.webp'],
    imageAlt: 'Vanraj refined corn oil 15kg tin',
    featured: false,
    badge: 'Light Cooking',
    price: 2380,
    stock: 'available',
    description: 'Refined corn (makai) oil for light everyday cooking and frying. Contact the mill to confirm current specifications, available packs, and wholesale pricing.',
    cookingUses: ['Shallow & deep frying', 'Everyday curries & rice dishes', 'Light sautéing'],
    storageInfo: 'Keep tightly capped in a cool, dark place.',
    highlights: ['Clean, light everyday finish', 'Available in 5 L jar and 15 kg tin', 'Direct mill enquiry support'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 2650, price: 2380 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 890, price: 810 }
    ]
  },
  {
    id: 'sunflower-oil-15kg',
    slug: 'sunflower-oil-15kg',
    name: 'Refined Sunflower Oil Tin – 15 Kg',
    shortName: 'Refined Sunflower Oil',
    category: 'Sunflower Oil',
    type: 'Refined Surajmukhi',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-sunflower.webp',
    gallery: ['assets/images/products/tin-sunflower.webp'],
    imageAlt: 'Vanraj refined sunflower oil 15kg tin',
    featured: false,
    badge: 'Family Favourite',
    price: 2290,
    stock: 'available',
    description: 'Light refined sunflower (surajmukhi) oil suited for routine home cooking. Contact the mill to confirm available packs, current price, and label information.',
    cookingUses: ['Daily vegetable curries', 'Light frying & grilling', 'Everyday baking'],
    storageInfo: 'Store in a cool, dry space away from sunlight.',
    highlights: ['Mild, clean taste for all cuisines', 'Available in pouch, jar & tin', 'Suitable for home & hotel kitchens'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 2780, price: 2290 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 860, price: 770 },
      { packSize: '1 L Pouch', packaging: 'Pouch', mrp: 185, price: 155 }
    ]
  },
  {
    id: 'sesame-oil-15kg',
    slug: 'sesame-oil-15kg',
    name: 'Traditional Sesame Oil Tin – 15 Kg',
    shortName: 'Sesame (Til) Oil',
    category: 'Sesame Oil',
    type: 'Cold Pressed Til',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-sesame.webp',
    gallery: ['assets/images/products/tin-sesame.webp'],
    imageAlt: 'Vanraj traditional sesame til oil 15kg tin',
    featured: false,
    badge: 'Specialty Oil',
    price: 3450,
    stock: 'available',
    description: 'Traditional sesame (til) oil from A A MASTER & Co. Contact the mill to confirm current pressing method, label details, and pack options.',
    cookingUses: ['Traditional tempering & chutneys', 'Seasonal Gujarati recipes', 'Pickles & specialty preparations'],
    storageInfo: 'Keep tightly sealed away from moisture and heat.',
    highlights: ['Distinctive warm sesame aroma', 'Available in 1 L bottle and 15 kg tin', 'Fresh batch enquiry available'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 3800, price: 3450 },
      { packSize: '1 L Bottle', packaging: 'Bottle', mrp: 310, price: 260 }
    ]
  },
  {
    id: 'coconut-oil-15kg',
    slug: 'coconut-oil-15kg',
    name: 'Pure Coconut Oil Tin – 15 Kg',
    shortName: 'Pure Coconut Oil',
    category: 'Coconut Oil',
    type: '100% Pure Kopra',
    packaging: '15 Kg Tin',
    image: 'assets/images/products/tin-coconut.webp',
    gallery: ['assets/images/products/tin-coconut.webp'],
    imageAlt: 'Vanraj pure coconut oil 15kg tin',
    featured: false,
    badge: 'Specialty Oil',
    price: 3650,
    stock: 'available',
    description: 'Pure coconut (kopra) oil from A A MASTER & Co. Contact the mill to confirm current product specifications, packaging, and market rate.',
    cookingUses: ['Coastal & South Indian cooking', 'Traditional sweets & roasting', 'Bulk commercial use'],
    storageInfo: 'May solidify naturally in cool weather; warm gently in room temperature water to liquefy.',
    highlights: ['Natural coconut aroma', '5 L jar & 15 kg tin formats', 'Wholesale orders supported'],
    variants: [
      { packSize: '15 kg Tin', packaging: 'Tin', mrp: 4100, price: 3650 },
      { packSize: '5 L Jar', packaging: 'Jar', mrp: 1420, price: 1250 }
    ]
  }
];

if (typeof window !== 'undefined') window.VANRAJ_PRODUCTS = VANRAJ_PRODUCTS;
if (typeof module !== 'undefined') module.exports = VANRAJ_PRODUCTS;
