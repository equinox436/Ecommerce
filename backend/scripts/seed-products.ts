/**
 * Product seed script — populates MongoDB with realistic Nepal-market products.
 *
 * Usage:
 *   cd backend
 *   npx ts-node scripts/seed-products.ts
 *
 * WARNING: This clears existing products. Do NOT run in production.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from '../src/models';
import { Category } from '../src/models';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI!;

// ── Helpers ────────────────────────────────────────────────────────────────
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// ── Product Catalog ────────────────────────────────────────────────────────
interface ProductSeed {
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  brand: string;
  sku: string;
  barcode: string;
  weight: number; // kg
  dimensions: { length: number; width: number; height: number }; // cm
  warranty: string;
  returnPolicy: string;
  deliveryDays: number;
  cashOnDelivery: boolean;
  tags: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
  isPublished: boolean;
  image?: string;
}

const products: ProductSeed[] = [
  // Exactly 20 demo products with image URLs.
  // ── Electronics: Smartphones ────────────────────────────────────────────
  {
    name: 'Samsung Galaxy A55 5G',
    description: 'Feature-packed mid-range 5G smartphone with 50MP camera, 6.6" Super AMOLED display, and 5000mAh battery.',
    price: 549990,
    originalPrice: 629990,
    category: 'Mobile Phones', // leaf under Electronics
    brand: 'Samsung',
    sku: 'ELC-SAM-A55-001',
    barcode: '9788801234567',
    weight: 0.213,
    dimensions: { length: 15.8, width: 7.7, height: 0.8 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['5G', 'Samsung', 'Smartphone', 'Android'],
    rating: 4.3,
    reviewCount: 18,
    stock: 25,
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Xiaomi Redmi Note 13',
    description: 'Budget-friendly smartphone with 108MP camera, 6.67" AMOLED display, and 33W fast charging.',
    price: 319990,
    originalPrice: 359990,
    category: 'Mobile Phones', // leaf under Electronics
    brand: 'Xiaomi',
    sku: 'ELC-XIA-RN13-002',
    barcode: '9788801234568',
    weight: 0.185,
    dimensions: { length: 16.2, width: 7.5, height: 0.8 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Xiaomi', 'Redmi', 'Smartphone', 'Android'],
    rating: 4.1,
    reviewCount: 32,
    stock: 40,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise cancelling wireless headphones with 30hr battery life.',
    price: 429990,
    originalPrice: 499990,
    category: 'Audio', // leaf under Electronics
    brand: 'Sony',
    sku: 'ELC-SNY-WH5-003',
    barcode: '9788801234569',
    weight: 0.25,
    dimensions: { length: 26.4, width: 21.4, height: 7.2 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 3,
    cashOnDelivery: true,
    tags: ['Sony', 'Headphones', 'Wireless', 'Noise Cancelling'],
    rating: 4.7,
    reviewCount: 9,
    stock: 12,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Apple MacBook Air M2',
    description: 'Supercharged by M2 chip. 13.6" Liquid Retina display, 18hr battery life.',
    price: 1599990,
    originalPrice: 1699990,
    category: 'Laptops', // leaf under Electronics
    brand: 'Apple',
    sku: 'ELC-APL-MBA-M2-004',
    barcode: '9788801234570',
    weight: 1.24,
    dimensions: { length: 30.4, width: 21.5, height: 1.1 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 5,
    cashOnDelivery: false,
    tags: ['Apple', 'MacBook', 'Laptop', 'M2'],
    rating: 4.9,
    reviewCount: 15,
    stock: 8,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Dell Inspiron 15 3000',
    description: 'Reliable everyday laptop with 15.6" HD display, Intel Core i3, 8GB RAM.',
    price: 729990,
    originalPrice: 799990,
    category: 'Laptops', // leaf under Electronics
    brand: 'Dell',
    sku: 'ELC-DEL-INS15-005',
    barcode: '9788801234571',
    weight: 1.9,
    dimensions: { length: 36.5, width: 24.0, height: 1.9 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 3,
    cashOnDelivery: true,
    tags: ['Dell', 'Laptop', 'Windows', 'Intel'],
    rating: 4.0,
    reviewCount: 22,
    stock: 15,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Samsung 55" Crystal UHD 4K TV',
    description: 'Stunning 4K UHD Smart TV with Crystal Processor, PurColor, and Smart Hub.',
    price: 899990,
    originalPrice: 1099990,
    category: 'TVs', // leaf under Electronics — note: no TV child exists; keeping for demo
    brand: 'Samsung',
    sku: 'ELC-SAM-TV55-006',
    barcode: '9788801234572',
    weight: 18.5,
    dimensions: { length: 123.0, width: 7.5, height: 80.0 },
    warranty: '2 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 7,
    cashOnDelivery: true,
    tags: ['Samsung', 'TV', '4K', 'Smart TV'],
    rating: 4.5,
    reviewCount: 11,
    stock: 6,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Sony PlayStation 5',
    description: 'Next-gen gaming console with ultra-high speed SSD, ray tracing, and 4K gaming.',
    price: 799990,
    originalPrice: 849990,
    category: 'Gaming', // leaf under Electronics — note: no Gaming child exists; keeping for demo
    brand: 'Sony',
    sku: 'ELC-SNY-PS5-007',
    barcode: '9788801234573',
    weight: 4.5,
    dimensions: { length: 39.0, width: 26.0, height: 10.4 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 5,
    cashOnDelivery: true,
    tags: ['Sony', 'PlayStation', 'Gaming', 'Console'],
    rating: 4.8,
    reviewCount: 28,
    stock: 10,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: false,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Apple iPad Air 5th Gen',
    description: 'Supercharged by M1 chip. 10.9" Liquid Retina display, perfect for creativity.',
    price: 849990,
    originalPrice: 899990,
    category: 'Tablets', // leaf under Electronics
    brand: 'Apple',
    sku: 'ELC-APL-IPA5-008',
    barcode: '9788801234574',
    weight: 0.461,
    dimensions: { length: 24.8, width: 17.0, height: 0.6 },
    warranty: '1 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 3,
    cashOnDelivery: true,
    tags: ['Apple', 'iPad', 'Tablet', 'M1'],
    rating: 4.6,
    reviewCount: 14,
    stock: 18,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=85',
  },

  // ── Fashion: Men's Clothing ─────────────────────────────────────────────
  {
    name: 'Nike Dri-FIT Running T-Shirt',
    description: 'Breathable, sweat-wicking fabric for comfortable runs. Regular fit.',
    price: 29990,
    originalPrice: 39990,
    category: "Men's Clothing", // leaf under Fashion
    brand: 'Nike',
    sku: 'FAS-NIK-TSH-001',
    barcode: '9788801234575',
    weight: 0.15,
    dimensions: { length: 70, width: 50, height: 2 },
    warranty: 'N/A',
    returnPolicy: '30 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Nike', 'T-Shirt', 'Running', 'Men'],
    rating: 4.2,
    reviewCount: 45,
    stock: 100,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Levi\'s 501 Original Fit Jeans',
    description: 'The iconic straight leg jeans. 100% cotton, button fly, timeless style.',
    price: 59990,
    originalPrice: 74990,
    category: "Men's Clothing", // leaf under Fashion
    brand: "Levi's",
    sku: 'FAS-LVI-501-002',
    barcode: '9788801234576',
    weight: 0.6,
    dimensions: { length: 100, width: 30, height: 5 },
    warranty: 'N/A',
    returnPolicy: '30 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ["Levi's", 'Jeans', 'Men', 'Casual'],
    rating: 4.5,
    reviewCount: 67,
    stock: 75,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Adidas Ultraboost 23',
    description: 'Responsive running shoes with BOOST midsole, Primeknit upper, and Continental rubber outsole.',
    price: 159990,
    originalPrice: 189990,
    category: 'Shoes', // leaf under Fashion
    brand: 'Adidas',
    sku: 'FAS-ADI-UB23-003',
    barcode: '9788801234577',
    weight: 0.7,
    dimensions: { length: 30, width: 20, height: 12 },
    warranty: '3 Months',
    returnPolicy: '30 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Adidas', 'Shoes', 'Running', 'Men'],
    rating: 4.7,
    reviewCount: 38,
    stock: 30,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85',
  },

  // ── Fashion: Women's Clothing ───────────────────────────────────────────
  {
    name: 'Zara Floral Midi Dress',
    description: 'Elegant floral print midi dress with smocked bodice and flowy skirt.',
    price: 45990,
    originalPrice: 59990,
    category: "Women's Clothing", // leaf under Fashion
    brand: 'Zara',
    sku: 'FAS-ZRA-DRS-001',
    barcode: '9788801234578',
    weight: 0.3,
    dimensions: { length: 110, width: 30, height: 5 },
    warranty: 'N/A',
    returnPolicy: '30 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Zara', 'Dress', 'Women', 'Summer'],
    rating: 4.4,
    reviewCount: 23,
    stock: 45,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'H&M Oversized Blazer',
    description: 'Relaxed oversized blazer in woven fabric. Notched lapels, double-breasted style.',
    price: 69990,
    originalPrice: 89990,
    category: "Women's Clothing", // leaf under Fashion
    brand: 'H&M',
    sku: 'FAS-HNM-BLZ-002',
    barcode: '9788801234579',
    weight: 0.5,
    dimensions: { length: 65, width: 40, height: 10 },
    warranty: 'N/A',
    returnPolicy: '30 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['H&M', 'Blazer', 'Women', 'Formal'],
    rating: 4.1,
    reviewCount: 16,
    stock: 25,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=85',
  },

  // ── Home & Kitchen ──────────────────────────────────────────────────────
  {
    name: 'Philips Air Fryer XXL',
    description: 'Large capacity air fryer with Rapid Air technology. Fry, bake, grill with up to 90% less fat.',
    price: 189990,
    originalPrice: 229990,
    category: 'Kitchen Appliances', // leaf under Home & Kitchen
    brand: 'Philips',
    sku: 'HOM-PHI-AF1-001',
    barcode: '9788801234580',
    weight: 8.5,
    dimensions: { length: 37, width: 31, height: 40 },
    warranty: '2 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 3,
    cashOnDelivery: true,
    tags: ['Philips', 'Air Fryer', 'Kitchen', 'Healthy'],
    rating: 4.6,
    reviewCount: 52,
    stock: 20,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Dyson V15 Detect Vacuum',
    description: 'Powerful cordless vacuum with laser dust detection, HEPA filtration, and 60min runtime.',
    price: 899990,
    originalPrice: 999990,
    category: 'Home Appliances', // leaf under Home & Kitchen — keep demo product as-is; backend will match exact string
    brand: 'Dyson',
    sku: 'HOM-DYS-V15-002',
    barcode: '9788801234581',
    weight: 3.0,
    dimensions: { length: 125, width: 25, height: 25 },
    warranty: '2 Year Official',
    returnPolicy: '7 days return',
    deliveryDays: 5,
    cashOnDelivery: true,
    tags: ['Dyson', 'Vacuum', 'Cordless', 'Smart'],
    rating: 4.8,
    reviewCount: 19,
    stock: 8,
    isFeatured: true,
    isTrending: false,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'IKEA MALM Bed Frame',
    description: 'Clean design bed frame with 4 storage boxes. Fits 180x200cm mattress.',
    price: 599990,
    originalPrice: 699990,
    category: 'Furniture', // leaf under Home & Kitchen
    brand: 'IKEA',
    sku: 'HOM-IKE-MLM-003',
    barcode: '9788801234582',
    weight: 85,
    dimensions: { length: 215, width: 190, height: 42 },
    warranty: '10 Year',
    returnPolicy: '30 days return',
    deliveryDays: 14,
    cashOnDelivery: true,
    tags: ['IKEA', 'Bed', 'Furniture', 'Storage'],
    rating: 4.3,
    reviewCount: 31,
    stock: 5,
    isFeatured: false,
    isTrending: false,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85',
  },

  // ── Books ───────────────────────────────────────────────────────────────
  {
    name: 'Atomic Habits by James Clear',
    description: 'Tiny changes, remarkable results. An easy & proven way to build good habits & break bad ones.',
    price: 89990,
    originalPrice: 119990,
    category: 'Books', // leaf under Books & Toys
    brand: 'Avery',
    sku: 'BOO-ATJ-AH-001',
    barcode: '9780735211292',
    weight: 0.4,
    dimensions: { length: 23, width: 16, height: 3 },
    warranty: 'N/A',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Book', 'Self-Help', 'Habits', 'Bestseller'],
    rating: 4.8,
    reviewCount: 120,
    stock: 50,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'The Psychology of Money',
    description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel.',
    price: 79990,
    originalPrice: 99990,
    category: 'Books', // leaf under Books & Toys
    brand: 'Harriman House',
    sku: 'BOO-PSY-MH-002',
    barcode: '9780857197689',
    weight: 0.35,
    dimensions: { length: 22, width: 14, height: 2.5 },
    warranty: 'N/A',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Book', 'Finance', 'Psychology', 'Bestseller'],
    rating: 4.7,
    reviewCount: 95,
    stock: 60,
    isFeatured: false,
    isTrending: true,
    isNewArrival: false,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85',
  },

  // ── Sports & Outdoors ───────────────────────────────────────────────────
  {
    name: 'Yoga Mat Premium 6mm',
    description: 'Extra thick non-slip yoga mat with carrying strap. Perfect for yoga, pilates, and floor exercises.',
    price: 19990,
    originalPrice: 29990,
    category: 'Fitness', // leaf under Sports & Outdoors
    brand: 'Generic',
    sku: 'SPT-YGA-MAT-001',
    barcode: '9788801234583',
    weight: 1.2,
    dimensions: { length: 183, width: 61, height: 0.6 },
    warranty: '6 Months',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Yoga', 'Fitness', 'Mat', 'Exercise'],
    rating: 4.3,
    reviewCount: 41,
    stock: 80,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
    isDeal: true,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Titanium Water Bottle 1L',
    description: 'Lightweight insulated water bottle. Keeps drinks cold 24hrs or hot 12hrs.',
    price: 14990,
    originalPrice: 19990,
    category: 'Sports Accessories', // leaf under Sports & Outdoors — keep demo product as-is
    brand: 'Titan',
    sku: 'SPT-TIT-WTB-002',
    barcode: '9788801234584',
    weight: 0.35,
    dimensions: { length: 27, width: 7, height: 7 },
    warranty: '1 Year',
    returnPolicy: '7 days return',
    deliveryDays: 2,
    cashOnDelivery: true,
    tags: ['Bottle', 'Sports', 'Insulated', 'Travel'],
    rating: 4.5,
    reviewCount: 28,
    stock: 120,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
    isDeal: false,
    isPublished: true,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85',
  },

];

// ── Main ───────────────────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert products — keep category as the category NAME, not ObjectId.
    // The Product.category field is a string used for text filtering,
    // while the Category model uses ObjectId references.
    const created = await Product.insertMany(
      products.map((p) => ({
        ...p,
        category: p.category,
        images: p.image ? [{
          url: p.image,
          publicId: `seed-${p.sku}`,
          alt: p.name,
        }] : [],
        discount: p.originalPrice - p.price,
        discountPercentage: Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100),
      }))
    );

    console.log(`✅ Seeded ${created.length} products successfully`);

    // Create inventory records
    const Inventory = (await import('../src/models/Inventory')).Inventory;
    await Inventory.deleteMany({});

    for (const product of created) {
      await Inventory.create({
        product: product._id,
        stock: (products.find((p) => p.sku === product.sku) as ProductSeed)?.stock || 0,
        reservedStock: 0,
        sold: 0,
        lowStockThreshold: 5,
        warehouse: {
          name: 'Main Warehouse - Kathmandu',
          location: 'Kathmandu, Nepal',
          contact: '+977-1-4123456',
        },
      });
    }
    console.log(`✅ Created inventory for ${created.length} products`);

    console.log('\n🎉 Seeding complete!');
    console.log('📊 Summary:');
    console.log(`   - Products: ${created.length}`);
    console.log(`   - Inventory records: ${created.length}`);

    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();