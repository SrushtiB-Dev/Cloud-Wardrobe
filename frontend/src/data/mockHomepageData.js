export const ANNOUNCEMENTS = [
  'Flat 10% Platform Fee for Lenders — Keep 90% of Every Rental!',
  'Verified Peer-to-Peer Wardrobes • Quality Checked & Dry-Cleaned',
  'Free Delivery on Your First Rental Order Above ₹1,499 | Code: CLOUDFIRST',
];

export const NAV_CATEGORIES = [
  { label: 'Women', slug: 'women' },
  { label: 'Men', slug: 'men' },
  { label: 'Ethnic Wear', slug: 'ethnic-wear' },
  { label: 'Western Wear', slug: 'western-wear' },
  { label: 'Occasion Wear', slug: 'occasion-wear' },
  { label: 'Accessories', slug: 'accessories' },
];

export const HERO_BANNERS = [
  {
    id: 'hero-1',
    badge: 'WEDDING & FESTIVE EDIT',
    title: 'Wear Designer Couture Without the Price Tag',
    subtitle:
      'Rent curated lehengas, sherwanis, and evening gowns directly from verified wardrobes across India.',
    ctaText: 'Explore Occasion Wear',
    ctaLink: '/products?category=occasion-wear',
    secondaryCtaText: 'Lend Your Wardrobe',
    secondaryCtaLink: '/dashboard?tab=add-clothing',
    image:
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'hero-2',
    badge: 'PEER-TO-PEER LUXURY',
    title: 'Your Style. Your Wardrobe. Your Cloud.',
    subtitle:
      'Turn unworn occasion outfits into recurring income. Admin-verified listings with 90% owner earnings.',
    ctaText: 'Browse All Styles',
    ctaLink: '/products',
    secondaryCtaText: 'How It Works',
    secondaryCtaLink: '/#how-it-works',
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'hero-3',
    badge: 'MENSWEAR TAILORING',
    title: 'Sharp Tuxedos, Bandhgalas & Statement Blazers',
    subtitle:
      'Tailored fits for receptions, cocktail nights, and formal galas starting at ₹599/day.',
    ctaText: 'Shop Men’s Collection',
    ctaLink: '/products?category=men',
    secondaryCtaText: 'View Trending',
    secondaryCtaLink: '/#trending-now',
    image:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80',
  },
];

export const SHOP_BY_CATEGORY = [
  {
    name: 'Women',
    slug: 'women',
    count: '420+ Styles',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Men',
    slug: 'men',
    count: '260+ Styles',
    image:
      'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Ethnic Wear',
    slug: 'ethnic-wear',
    count: '380+ Styles',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Western Wear',
    slug: 'western-wear',
    count: '310+ Styles',
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Occasion Wear',
    slug: 'occasion-wear',
    count: '290+ Styles',
    image:
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    count: '185+ Styles',
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80',
  },
];

export const TRENDING_PRODUCTS = [
  {
    id: 'cw-101',
    name: 'Emerald Zari Silk Lehenga Set',
    category: 'Ethnic Wear',
    size: 'M',
    condition: 'Like New',
    pricePerDay: 1499,
    available: true,
    ownerName: 'Ananya S.',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-102',
    name: 'Midnight Velvet Tailored Tuxedo',
    category: 'Men',
    size: 'L',
    condition: 'Mint',
    pricePerDay: 1299,
    available: true,
    ownerName: 'Rohan M.',
    image:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-103',
    name: 'Champagne Satin Draped Gown',
    category: 'Occasion Wear',
    size: 'S',
    condition: 'Like New',
    pricePerDay: 1199,
    available: true,
    ownerName: 'Meera K.',
    image:
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-104',
    name: 'Ivory Chikankari Anarkali',
    category: 'Women',
    size: 'M',
    condition: 'Gently Used',
    pricePerDay: 899,
    available: false,
    ownerName: 'Priya V.',
    image:
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=700&q=80',
  },
];

export const OCCASIONS = [
  {
    title: 'Wedding & Sangeet',
    subtitle: 'Lehengas, Sherwanis & Sarees',
    tag: 'Most Popular',
    slug: 'wedding',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Cocktail & Evening',
    subtitle: 'Gowns, Jumpsuits & Tuxedos',
    tag: 'Trending',
    slug: 'cocktail',
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Festive & Puja',
    subtitle: 'Kurtas, Anarkalis & Indo-Western',
    tag: 'Curated',
    slug: 'festive',
    image:
      'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Formal & Corporate',
    subtitle: 'Blazers, Suits & Structured Dresses',
    tag: 'New Edit',
    slug: 'formal',
    image:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
  },
];

export const NEWLY_ADDED_PRODUCTS = [
  {
    id: 'cw-201',
    name: 'Forest Green Bandhgala Jacket',
    category: 'Men',
    size: 'M',
    condition: 'Like New',
    pricePerDay: 999,
    available: true,
    ownerName: 'Kabir R.',
    image:
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-202',
    name: 'Structured Wool Trench Coat',
    category: 'Western Wear',
    size: 'S',
    condition: 'Mint',
    pricePerDay: 749,
    available: true,
    ownerName: 'Nisha T.',
    image:
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-203',
    name: 'Handwoven Banarasi Silk Saree',
    category: 'Ethnic Wear',
    size: 'Free Size',
    condition: 'Like New',
    pricePerDay: 1350,
    available: true,
    ownerName: 'Kavya D.',
    image:
      'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'cw-204',
    name: 'Gold Embellished Clutch & Potli',
    category: 'Accessories',
    size: 'One Size',
    condition: 'Mint',
    pricePerDay: 399,
    available: true,
    ownerName: 'Sanya P.',
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover & Select Dates',
    description:
      'Browse admin-approved outfits by category, size, occasion, and live date availability.',
  },
  {
    step: '02',
    title: 'Secure Booking & Deposit',
    description:
      'Pay rental charges plus a refundable security deposit via Razorpay. Owner confirms your request.',
  },
  {
    step: '03',
    title: 'Wear & Turn Heads',
    description:
      'Receive your outfit on time, wear it to your event, and shine without buying single-use clothes.',
  },
  {
    step: '04',
    title: 'Easy Return & Refund',
    description:
      'Initiate return after your event. Once inspected, your security deposit is refunded seamlessly.',
  },
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    name: 'Aarohi Deshmukh',
    city: 'Mumbai',
    role: 'Renter & Lender',
    quote:
      'I rented a ₹45,000 designer lehenga for my sister’s sangeet for just ₹1,499/day, and earned ₹8,100 lending two of my own festive outfits!',
  },
  {
    id: 't-2',
    name: 'Vikramaditya Nair',
    city: 'Bengaluru',
    role: 'Customer',
    quote:
      'The quality verification and transparent security deposit breakdown made renting a tuxedo effortless. Felt like a luxury boutique experience.',
  },
  {
    id: 't-3',
    name: 'Rhea Kapoor',
    city: 'New Delhi',
    role: 'Wardrobe Lender',
    quote:
      'Every listing goes through admin approval, so buyers trust the platform. Tracking my 90% payouts in the dashboard is super clear.',
  },
];
