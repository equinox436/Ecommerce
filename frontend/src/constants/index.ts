export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/products' },
  { label: 'Categories', path: '/categories' },
  { label: 'Deals', path: '/deals' },
  { label: 'New Arrivals', path: '/new-arrivals' },
];

export const AI_FEATURES = [
  {
    icon: '🤖',
    title: 'AI Recommendations',
    description: 'Personalized product suggestions powered by machine learning',
  },
  {
    icon: '🔒',
    title: 'Secure Payments',
    description: 'End-to-end encrypted transactions with multiple gateways',
  },
  {
    icon: '🚀',
    title: 'Fast Delivery',
    description: 'Express shipping with real-time order tracking',
  },
  {
    icon: '🔄',
    title: 'Easy Returns',
    description: '30-day hassle-free return policy',
  },
];

export const CATEGORIES = [
  { name: 'Electronics', icon: '💻', discount: 'Up to 40% off', color: 'from-blue-500 to-blue-600' },
  { name: 'Fashion', icon: '👕', discount: 'Up to 50% off', color: 'from-pink-500 to-pink-600' },
  { name: 'Home & Living', icon: '🏠', discount: 'Up to 30% off', color: 'from-green-500 to-green-600' },
  { name: 'Beauty', icon: '💄', discount: 'Up to 25% off', color: 'from-purple-500 to-purple-600' },
  { name: 'Toys', icon: '🧸', discount: 'Up to 35% off', color: 'from-yellow-500 to-yellow-600' },
  { name: 'Sports', icon: '⚽', discount: 'Up to 20% off', color: 'from-red-500 to-red-600' },
  { name: 'Computers', icon: '🖥️', discount: 'Up to 45% off', color: 'from-indigo-500 to-indigo-600' },
  { name: 'Accessories', icon: '⌚', discount: 'Up to 30% off', color: 'from-teal-500 to-teal-600' },
];

export const TRUST_FEATURES = [
  { icon: '🚚', title: 'Free Shipping', description: 'On orders over $50' },
  { icon: '💰', title: 'Money Back Guarantee', description: '30-day return policy' },
  { icon: '🎧', title: '24/7 Support', description: 'Dedicated support team' },
  { icon: '🏆', title: 'Member Discounts', description: 'Exclusive member perks' },
];

export const TESTIMONIALS = [
  {
    id: '1',
    name: 'Sarah Johnson',
    avatar: 'SJ',
    rating: 5,
    review: 'The AI recommendations were spot-on! Found exactly what I needed in seconds. The quality exceeded my expectations.',
    role: 'Verified Buyer',
  },
  {
    id: '2',
    name: 'Michael Chen',
    avatar: 'MC',
    rating: 5,
    review: 'Best shopping experience online. The chatbot helped me find the perfect laptop within my budget. Highly recommended!',
    role: 'Tech Enthusiast',
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    avatar: 'ER',
    rating: 4,
    review: 'Fast delivery and great customer service. The image search feature is incredible — upload a photo and find similar items instantly.',
    role: 'Fashion Blogger',
  },
  {
    id: '4',
    name: 'David Kim',
    avatar: 'DK',
    rating: 5,
    review: 'The personalized recommendations save me so much time. I discover new products I actually love every time I visit.',
    role: 'Regular Customer',
  },
];

export const FOOTER_LINKS = {
  company: [
    { label: 'About Us', path: '/about' },
    { label: 'Careers', path: '/careers' },
    { label: 'Contact', path: '/contact' },
    { label: 'Press Kit', path: '/press' },
  ],
  customer: [
    { label: 'My Account', path: '/account' },
    { label: 'Order History', path: '/orders' },
    { label: 'Returns', path: '/returns' },
    { label: 'Wishlist', path: '/wishlist' },
  ],
  support: [
    { label: 'FAQ', path: '/faq' },
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Service', path: '/terms' },
    { label: 'Shipping Info', path: '/shipping' },
  ],
};

export const API_ENDPOINTS = {
  products: '/api/v1/products',
  categories: '/api/v1/categories',
  trending: '/api/v1/products/trending',
  recommended: '/api/v1/products/recommended',
  bestSellers: '/api/v1/products/best-sellers',
};