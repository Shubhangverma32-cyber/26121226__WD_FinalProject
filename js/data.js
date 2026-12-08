(function (global) {
  'use strict';

  var RESTAURANT_INFO = {
    name: 'Great Sagar Restaurant',
    shortName: 'Great Sagar',
    tagline: 'Slow-Cooked Dum Biryani & Royal Mughlai Hospitality',
    address:
      'VIP Road, near Bhadkal Gate / Jubilee Park, Chhatrapati Sambhajinagar, Maharashtra 431001',
    shortAddress: 'VIP Road, near Bhadkal Gate · Chhatrapati Sambhajinagar',
    phonePrimary: '+91 81499 50111',
    phonePrimaryRaw: '918149950111',
    phoneSecondary: '+91 81499 50777',
    phoneSecondaryRaw: '918149950777',
    hours: '11:30 AM – 11:30 PM Daily',
    partyRule: 'Advance party reservations accepted Monday – Saturday only (closed on Sundays).',
    weekendTip: 'Heavy dining rush Fri – Sun on VIP Road. Prior table & bulk booking strongly preferred.',
    menuPdfUrl: './great-sagar-menu.pdf',
    swiggyUrl: 'https://www.swiggy.com/search?query=Great+Sagar+Restaurant+Aurangabad',
    zomatoUrl: 'https://www.zomato.com/aurangabad/restaurants?q=Great+Sagar',
    mapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Great+Sagar+Restaurant+VIP+Road+Bhadkal+Gate+Chhatrapati+Sambhajinagar+431001',
    mapsEmbedUrl:
      'https://maps.google.com/maps?q=Great%20Sagar%20Restaurant%20VIP%20Road%20Bhadkal%20Gate%20Aurangabad%20431001&t=&z=16&ie=UTF8&iwloc=&output=embed',
    instagramHandle: '@Great_SAGAR_RESTAURANT__',
    instagramUrl: 'https://www.instagram.com/great_sagar_restaurant__/',
    diningHallImage: './assets/images/dining_hall_interior_1796634822960.jpg',
  };

  var MENU_CATEGORIES = [
    'All',
    'Signature Biryani',
    'Tandoor & Kebabs',
    'Mughlai Mains',
    'Chinese Starters',
    'Family & Party Packs',
  ];

  var MENU_ITEMS = [
    {
      id: 'chicken-dum-biryani',
      name: 'Great Sagar Special Chicken Dum Biryani',
      category: 'Signature Biryani',
      price: 290,
      unit: 'Full Plate',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Aged long-grain basmati rice layered with saffron-infused chicken marinated overnight in roasted whole spices, slow-sealed on dum and served with mirchi ka salan and cool mint raita.',
      pairingNote: 'Best paired with Burhani Raita & Mutton Seekh Kebab.',
      prepTime: 'Freshly sealed dum batches',
      image: './assets/images/hero_chicken_biryani_1796634820362.jpg',
      isSignature: true,
    },
    {
      id: 'mutton-zafrani-biryani',
      name: 'Mutton Zafrani Dum Biryani',
      category: 'Signature Biryani',
      price: 380,
      unit: 'Full Plate',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Tender bone-in goat cuts simmered in caramelized birista onions, kewra essence, and Kashmiri saffron, folded beneath aromatic steamed basmati.',
      pairingNote: 'Pairs naturally with Roasted Masala Papad & Mint Chutney.',
      prepTime: '20 mins',
      image: './assets/images/mutton_zafrani_biryani_1796635257356.jpg',
      isSignature: true,
    },
    {
      id: 'veg-subz-biryani',
      name: 'Royal Subz & Paneer Dum Biryani',
      category: 'Signature Biryani',
      price: 240,
      unit: 'Full Plate',
      isVeg: true,
      spiceLevel: 'Balanced',
      description:
        'Fresh garden vegetables, golden cashews, and seared malai paneer slow-cooked with green cardamom, mace, and fragrant basmati rice.',
      pairingNote: 'Served with chilled Boondi Raita and Masala Salan.',
      prepTime: '18 mins',
      image: './assets/images/veg_subz_paneer_biryani_1796635259094.jpg',
      isSignature: true,
    },
    {
      id: 'chicken-tikka-biryani',
      name: 'Charcoal Chicken Tikka Biryani',
      category: 'Signature Biryani',
      price: 330,
      unit: 'Full Plate',
      isVeg: false,
      spiceLevel: 'Balanced',
      description:
        'Smoky tandoor-charred boneless chicken tikka folded into spiced Mughlai masala and layered with fluffy saffron basmati.',
      pairingNote: 'Ideal with Garlic Butter Naan or Cucumber Boondi Raita.',
      prepTime: '20 mins',
      image: './assets/images/hero_chicken_biryani_1796634820362.jpg',
      imageFocus: '30% 45%',
    },
    {
      id: 'tandoori-chicken-full',
      name: 'Charcoal Tandoori & Seekh Platter',
      category: 'Tandoor & Kebabs',
      price: 440,
      unit: 'Full Platter',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Char-grilled chicken tikka & hand-minced seekh skewers double-marinated in hung curd, Kashmiri chilli, and ajwain over live embers.',
      pairingNote: 'Served with Laccha Onion Rings, Charred Lemon & Green Mint Chutney.',
      prepTime: '22 mins',
      image: './assets/images/tandoor_kebab_platter_1796634820802.jpg',
      isSignature: true,
    },
    {
      id: 'murgh-malai-tikka',
      name: 'Murgh Malai Reshmi Tikka',
      category: 'Tandoor & Kebabs',
      price: 310,
      unit: '8 Pieces',
      isVeg: false,
      spiceLevel: 'Mild',
      description:
        'Melt-in-mouth boneless chicken morsels glazed in fresh cream, cashew paste, white pepper, and mild green cardamom.',
      pairingNote: 'Family & kids favorite starter.',
      prepTime: '18 mins',
      image: './assets/images/murgh_malai_tikka_1796635257617.jpg',
      isSignature: true,
    },
    {
      id: 'paneer-angara-tikka',
      name: 'Paneer Angara Tandoori Tikka',
      category: 'Tandoor & Kebabs',
      price: 270,
      unit: '8 Pieces',
      isVeg: true,
      spiceLevel: 'Balanced',
      description:
        'Char-grilled cottage cheese cubes marinated with roasted gram flour, smoked paprika, bell peppers, and mint oil on a hot sizzler.',
      pairingNote: 'Pair with Roomali Roti or Mint Chutney.',
      prepTime: '16 mins',
      image: './assets/images/paneer_angara_tikka_1796635257200.jpg',
      isSignature: true,
    },
    {
      id: 'mutton-handi-special',
      name: 'Great Sagar Mutton Handi',
      category: 'Mughlai Mains',
      price: 490,
      unit: 'Handi (Serves 2–3)',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Slow-simmered bone-in mutton cooked in a hammered copper handi with browned onions, crushed black pepper, and whole garam masala.',
      pairingNote: 'Best enjoyed with Butter Garlic Naan or Tandoori Roti.',
      prepTime: '25 mins',
      image: './assets/images/mughlai_butter_handi_1796634822064.jpg',
      isSignature: true,
    },
    {
      id: 'aurangabadi-naan-qaliya',
      name: 'Traditional Aurangabadi Naan-Qaliya',
      category: 'Mughlai Mains',
      price: 360,
      unit: 'Plate + 2 Tandoori Naans',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Heritage Sambhajinagar slow-cooked mutton & aromatic spiced qaliya reduction served piping hot with crisp golden tandoori naans.',
      pairingNote: 'Authentic regional classic paired with fresh lime & onions.',
      prepTime: '20 mins',
      image: './assets/images/mughlai_butter_handi_1796634822064.jpg',
      imageFocus: '18% 45%',
    },
    {
      id: 'murgh-makhani',
      name: 'Royal Murgh Makhani & Garlic Naan',
      category: 'Mughlai Mains',
      price: 340,
      unit: 'Full Bowl',
      isVeg: false,
      spiceLevel: 'Mild',
      description:
        'Charred boneless chicken tikka simmered in a velvety vine-ripened tomato, white butter, and kasuri methi reduction.',
      pairingNote: 'Classic pairing with Butter Garlic Naan & Jeera Rice.',
      prepTime: '18 mins',
      image: './assets/images/butter_chicken_naan_1796635258216.jpg',
      isSignature: true,
    },
    {
      id: 'paneer-butter-masala',
      name: 'Shahi Paneer Butter Masala',
      category: 'Mughlai Mains',
      price: 260,
      unit: 'Full Bowl',
      isVeg: true,
      spiceLevel: 'Mild',
      description:
        'Soft paneer cubes folded into a rich cashew-tomato makhani gravy finished with roasted fenugreek leaves and cream.',
      pairingNote: 'Pair with Garlic Naan or Lachha Paratha.',
      prepTime: '15 mins',
      image: './assets/images/butter_chicken_naan_1796635258216.jpg',
      imageFocus: '20% 50%',
    },
    {
      id: 'crispy-chicken-chilli',
      name: 'Wok-Tossed Chicken Chilli Dry',
      category: 'Chinese Starters',
      price: 270,
      unit: 'Full Plate',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Crisp diced chicken tossed over high flame with tri-color bell peppers, burnt garlic, green chillies, and sesame soy glaze.',
      pairingNote: 'Top starter for group dinners & birthday tables.',
      prepTime: '15 mins',
      image: './assets/images/chinese_starter_wok_1796634821714.jpg',
      isSignature: true,
    },
    {
      id: 'chicken-lollipop-masala',
      name: 'Szechuan Chicken Lollipop Masala',
      category: 'Chinese Starters',
      price: 280,
      unit: '6 Pieces',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Frenched chicken winglets fried crisp and glazed in fiery house Szechuan garlic-pepper sauce with toasted sesame.',
      pairingNote: 'Order alongside Hakka Noodles or Fried Rice.',
      prepTime: '16 mins',
      image: './assets/images/chicken_lollipop_szechuan_1796635258714.jpg',
      isSignature: true,
    },
    {
      id: 'paneer-chilli-dry',
      name: 'Wok Paneer Chilli Dry',
      category: 'Chinese Starters',
      price: 240,
      unit: 'Full Plate',
      isVeg: true,
      spiceLevel: 'Balanced',
      description:
        'Crisp paneer cubes stir-fried with onions, capsicum, cracked black pepper, and spicy chilli-garlic sauce.',
      pairingNote: 'Pairs well with Veg Schezwan Fried Rice.',
      prepTime: '14 mins',
      image: './assets/images/paneer_angara_tikka_1796635257200.jpg',
      imageFocus: '65% 40%',
    },
    {
      id: 'royal-sagar-feast-box',
      name: 'Royal Sagar Celebration Feast (10 Guests)',
      category: 'Family & Party Packs',
      price: 3400,
      unit: 'Serves 10 Guests',
      isVeg: false,
      spiceLevel: 'Balanced',
      description:
        'Complete celebration spread: 1.5 Kg Chicken Dum Biryani, Full Tandoori Platter, Murgh Makhani, Dal Makhani, 15 Butter Naans & Raita.',
      pairingNote: 'Mon–Sat advance booking; customizable Veg / Non-Veg.',
      prepTime: '45 mins advance notice',
      image: './assets/images/family_party_feast_1796634822599.jpg',
      isSignature: true,
    },
    {
      id: 'chicken-biryani-family-handi',
      name: 'Chicken Dum Biryani Family Handi',
      category: 'Family & Party Packs',
      price: 1050,
      unit: 'Serves 4–5 Guests',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Generous family copper-style pack of Great Sagar Special Chicken Dum Biryani accompanied by Chicken Tikka, Salan, and Mint Raita.',
      pairingNote: 'Weekend favorite for VIP Road family dinners & takeaways.',
      prepTime: '25 mins',
      image: './assets/images/hero_chicken_biryani_1796634820362.jpg',
    },
    {
      id: 'bulk-chicken-biryani-kg',
      name: 'Bulk Deg: Chicken Dum Biryani (Per Kg)',
      category: 'Family & Party Packs',
      price: 1250,
      unit: '1 Kg (Serves 7–8)',
      isVeg: false,
      spiceLevel: 'Signature Spiced',
      description:
        'Prepared fresh to order in sealed bulk degs for house parties, birthdays, office lunches, and weddings. Includes raita & mirchi salan.',
      pairingNote: 'Minimum 2 kg recommended for party degs; Mon–Sat advance booking.',
      prepTime: 'Advance order preferred',
      image: './assets/images/mutton_zafrani_biryani_1796635257356.jpg',
    },
  ];

  var FLOATING_DISH_IDS = [
    'chicken-dum-biryani',
    'tandoori-chicken-full',
    'mutton-zafrani-biryani',
    'chicken-lollipop-masala',
    'mutton-handi-special',
    'crispy-chicken-chilli',
    'veg-subz-biryani',
    'murgh-malai-tikka',
  ];

  var HERITAGE_STORY = {
    since: 'Since 1996',
    headline: 'A Legacy of Royal Flavors',
    subtitle: 'Multi Cuisine Family Restaurant · Chhatrapati Sambhajinagar',
    plaqueImage: './assets/aistudio/WhatsApp_Image_2026-12-08_at_2.24.06_PM_95fdbffc.jpeg',
    crestImage: './assets/heritage/great_sagar_crest_1996.jpg',
    narrative:
      'Great Sagar Restaurant began its culinary journey in 1996 as a modest, eight-tabled eatery in Chhatrapati Sambhajinagar (formerly Aurangabad), driven by a timeless passion for authentic recipes, generous hospitality, and uncompromising quality. Over nearly three decades of continuous growth near historic Bhadkal Gate on VIP Road, it evolved into a multi-cuisine family landmark cherished by over 10,000+ reviewers online—staying deeply rooted in royal Mughlai and Nizami traditions.',
    highlights: [
      { label: 'Founded', value: '1996 (8 Tables)' },
      { label: 'Online Acclaim', value: '10,000+ Reviews' },
      { label: 'Culinary Roots', value: 'Mughlai & Nizami' },
      { label: 'Landmark', value: 'VIP Rd · Bhadkal Gate' },
    ],
    milestones: [
      {
        id: 'milestone-1996',
        era: '1996 · Humble Beginnings',
        title: 'The Original Eight-Tabled Eatery',
        caption:
          'Started as a neighborhood dining room in Aurangabad where locals gathered outdoors and along the streetfront for freshly cooked Mughlai & Nizami favorites.',
        image: './assets/heritage/archive_1996_streetfront.jpg',
      },
      {
        id: 'milestone-growth',
        era: '1996 – 2010s · City of Gates',
        title: 'Expanding Near Bhadkal Gate',
        caption:
          'What began with eight tables grew steadily into a beloved family institution along VIP Road, welcoming generations of local families and travelers.',
        image: './assets/heritage/archive_early_team.jpg',
      },
      {
        id: 'milestone-kitchen',
        era: 'Three Decades of Craft',
        title: 'Master Kitchen & 10,000+ Reviews',
        caption:
          'Guided by dedicated kitchen elders and heartfelt service, every biryani, tandoori platter, Mughlai gravy, and Chinese dish honors a proud heritage of hygiene and taste.',
        image: './assets/heritage/archive_master_chefs.jpg',
      },
    ],
  };

  var TESTIMONIALS = [
    {
      quote:
        'We ordered 18 kg of Chicken Dum Biryani for a family anniversary in Aurangabad. Every grain was fragrant, steaming hot at pickup, and guests kept asking where it came from.',
      author: 'Imran Deshmukh',
      role: 'Family Celebration Host · Chhatrapati Sambhajinagar',
    },
    {
      quote:
        'Saturday nights on VIP Road get packed quickly, so booking our table ahead saved us a long wait. Their Mutton Handi and Tandoori Chicken platter are unmatched.',
      author: 'Snehal Kulkarni',
      role: 'Corporate Team Lead · Waluj MIDC',
    },
    {
      quote:
        'From their early days back in the 90s to VIP Road today, Great Sagar has stayed consistent with portion generosity and honest Mughlai spice balance.',
      author: 'Dr. Farhan Qureshi',
      role: 'Regular Patron · Jubilee Park',
    },
  ];

  global.GREAT_SAGAR_DATA = {
    RESTAURANT_INFO: RESTAURANT_INFO,
    MENU_CATEGORIES: MENU_CATEGORIES,
    MENU_ITEMS: MENU_ITEMS,
    FLOATING_DISH_IDS: FLOATING_DISH_IDS,
    HERITAGE_STORY: HERITAGE_STORY,
    TESTIMONIALS: TESTIMONIALS,
  };
})(window);
