import mongoose from 'mongoose';
import { Category } from '../src/models';
import { config } from '../src/config';

interface CategorySeed {
  name: string;
  slug: string;
  description: string;
  icon: string;
  image?: string;
  discount?: string;
  sortOrder: number;
  isFeatured?: boolean;
  children?: Omit<CategorySeed, 'children' | 'parent'>[];
}

const categories: CategorySeed[] = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Latest gadgets, devices, and electronic accessories',
    icon: '📱',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 40% off',
    sortOrder: 1,
    isFeatured: true,
    children: [
      { name: 'Mobile Phones', slug: 'mobile-phones', description: 'Smartphones and feature phones', icon: '📲', image: 'https://images.unsplash.com/photo-1511707267537-b85faf00021e?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Laptops', slug: 'laptops', description: 'Laptops and notebooks', icon: '💻', image: 'https://images.unsplash.com/photo-1588872657840-790ff3bde08c?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Tablets', slug: 'tablets', description: 'Tablets and iPads', icon: '📱', image: 'https://images.unsplash.com/photo-1526408529095-7ae46c0f4135?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
      { name: 'Smart Watches', slug: 'smart-watches', description: 'Smartwatches and fitness bands', icon: '⌚', image: 'https://images.unsplash.com/photo-1523335334684-37898b6baf30?auto=format&fit=crop&w=500&q=60', sortOrder: 4 },
      { name: 'Audio', slug: 'audio', description: 'Headphones, earphones, and speakers', icon: '🎧', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=60', sortOrder: 5 },
      { name: 'Cameras', slug: 'cameras', description: 'Digital cameras and accessories', icon: '📷', image: 'https://images.unsplash.com/photo-1526408529095-7ae46c0f4135?auto=format&fit=crop&w=500&q=60', sortOrder: 6 },
    ],
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    description: 'Trendy clothing, shoes, and accessories for men and women',
    icon: '👕',
    image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 50% off',
    sortOrder: 2,
    isFeatured: true,
    children: [
      { name: "Men's Clothing", slug: 'mens-clothing', description: 'Shirts, pants, and ethnic wear for men', icon: '👔', image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf6f?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: "Women's Clothing", slug: 'womens-clothing', description: 'Dresses, tops, and ethnic wear for women', icon: '👗', image: 'https://images.unsplash.com/photo-1595777707802-221b84ed5e6e?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Shoes', slug: 'shoes', description: 'Footwear for all occasions', icon: '👟', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
      { name: 'Watches', slug: 'watches', description: 'Wristwatches and smartwatches', icon: '⌚', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=500&q=60', sortOrder: 4 },
      { name: 'Bags', slug: 'bags', description: 'Backpacks, handbags, and luggage', icon: '👜', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=60', sortOrder: 5 },
    ],
  },
  {
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Everything you need for your home and kitchen',
    icon: '🏠',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 30% off',
    sortOrder: 3,
    isFeatured: false,
    children: [
      { name: 'Kitchen Appliances', slug: 'kitchen-appliances', description: 'Blenders, air fryers, and cookers', icon: '🍳', image: 'https://images.unsplash.com/photo-1584622614875-2953ed46dba7?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Furniture', slug: 'furniture', description: 'Beds, tables, chairs, and storage', icon: '🪑', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Home Decor', slug: 'home-decor', description: 'Wall art, lighting, and decorations', icon: '🖼️', image: 'https://images.unsplash.com/photo-1578898657629-eb28d3e4b0f2?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
    ],
  },
  {
    name: 'Health & Beauty',
    slug: 'health-beauty',
    description: 'Skincare, makeup, and health products',
    icon: '💄',
    image: 'https://images.unsplash.com/photo-1570545887323-b2a1f6886af3?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 25% off',
    sortOrder: 4,
    isFeatured: false,
    children: [
      { name: 'Skincare', slug: 'skincare', description: 'Face wash, serums, and moisturizers', icon: '🧴', image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Makeup', slug: 'makeup', description: 'Lipsticks, eyeshadows, and foundations', icon: '💋', image: 'https://images.unsplash.com/photo-1596462502278-af242a95652c?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Hair Care', slug: 'hair-care', description: 'Shampoos, conditioners, and treatments', icon: '💇', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
    ],
  },
  {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Sports equipment and outdoor gear',
    icon: '🏋',
    image: 'https://images.unsplash.com/photo-1517836357463-d25ddfcbf042?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 20% off',
    sortOrder: 5,
    isFeatured: false,
    children: [
      { name: 'Fitness', slug: 'fitness', description: 'Yoga mats, dumbbells, and workout gear', icon: '🧘', image: 'https://images.unsplash.com/photo-1588286840104-8957b019727f?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Cycling', slug: 'cycling', description: 'Bicycles and cycling accessories', icon: '🚴', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Camping', slug: 'camping', description: 'Tents, sleeping bags, and outdoor equipment', icon: '⛺', image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
    ],
  },
  {
    name: 'Groceries',
    slug: 'groceries',
    description: 'Fresh groceries and pantry essentials',
    icon: '🛒',
    image: 'https://images.unsplash.com/photo-1488459716781-6f3ee1fe3e22?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 15% off',
    sortOrder: 6,
    isFeatured: false,
    children: [
      { name: 'Snacks', slug: 'snacks', description: 'Chips, biscuits, and packaged snacks', icon: '🍿', image: 'https://images.unsplash.com/photo-1599599810694-d6276b237681?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Rice', slug: 'rice', description: 'Basmati, jasmine, and specialty rice', icon: '🍚', image: 'https://images.unsplash.com/photo-1586985289688-cacf1ca80f1d?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Oil', slug: 'oil', description: 'Cooking oils and ghee', icon: '🫙', image: 'https://images.unsplash.com/photo-1600788675822-87f68f53a14f?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
      { name: 'Beverages', slug: 'beverages', description: 'Juices, soft drinks, and water', icon: '🥤', image: 'https://images.unsplash.com/photo-1563636619-e7143b7aaab6?auto=format&fit=crop&w=500&q=60', sortOrder: 4 },
    ],
  },
  {
    name: 'Books & Toys',
    slug: 'books-toys',
    description: 'Books, games, and toys for all ages',
    icon: '📚',
    image: 'https://images.unsplash.com/photo-1507842072393-cc937e3a24d0?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 35% off',
    sortOrder: 7,
    isFeatured: false,
    children: [
      { name: 'Books', slug: 'books', description: 'Fiction, non-fiction, and educational books', icon: '📖', image: 'https://images.unsplash.com/photo-1507842072393-cc937e3a24d0?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Educational Toys', slug: 'educational-toys', description: 'STEM toys and learning kits', icon: '🧸', image: 'https://images.unsplash.com/photo-1596528619858-f8ac170db089?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
      { name: 'Kids Toys', slug: 'kids-toys', description: 'Action figures, dolls, and games', icon: '🎮', image: 'https://images.unsplash.com/photo-1574172606075-e51df1bdc82f?auto=format&fit=crop&w=500&q=60', sortOrder: 3 },
    ],
  },
  {
    name: 'Automotive',
    slug: 'automotive',
    description: 'Car parts, accessories, and tools',
    icon: '🚗',
    image: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?auto=format&fit=crop&w=500&q=60',
    discount: 'Up to 25% off',
    sortOrder: 8,
    isFeatured: false,
    children: [
      { name: 'Car Accessories', slug: 'car-accessories', description: 'Seat covers, mats, and car electronics', icon: '🚙', image: 'https://images.unsplash.com/photo-1552820728-8ac41f1ce891?auto=format&fit=crop&w=500&q=60', sortOrder: 1 },
      { name: 'Bike Accessories', slug: 'bike-accessories', description: 'Helmets, locks, and bike parts', icon: '🏍️', image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=500&q=60', sortOrder: 2 },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('Connected to MongoDB');

    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Create parent categories first, then children with parent references
    const createdParents: Record<string, any> = {};

    for (const parent of categories) {
      const { children, ...parentData } = parent;
      const createdParent = await Category.create(parentData);
      createdParents[parent.name] = createdParent;
      console.log(`Created parent: ${parent.name}`);

      if (children && children.length > 0) {
        for (const child of children) {
          const childData = {
            ...child,
            parent: createdParent._id,
          };
          const createdChild = await Category.create(childData);
          console.log(`  └─ Created child: ${child.name}`);
        }
      }
    }

    console.log('\nSeeded categories successfully');
    console.log(`Total: ${Object.keys(createdParents).length} parent categories`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seed();