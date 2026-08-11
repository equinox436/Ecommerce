import { Request, Response, NextFunction } from 'express';
import { ProductView, Inventory } from '../models';
import { productRepository } from '../repositories/product.repository';
import { productService } from '../services/product.service';
import { AppError } from '../utils/errors';

// Helper to attach stock to products
async function attachStockToProducts(products: any[]): Promise<any[]> {
  if (!products || products.length === 0) return products;
  
  const productIds = products.map(p => p._id);
  const inventoryMap = new Map();
  
  const inventories = await Inventory.find({ product: { $in: productIds } });
  inventories.forEach(inv => {
    inventoryMap.set(inv.product.toString(), inv.stock ?? 0);
  });
  
  return products.map(product => {
    const productObj = (product as any).toObject?.() ?? product;
    return {
      ...productObj,
      stock: inventoryMap.get(product._id.toString()) ?? 0
    };
  });
}

export async function listProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await productRepository.findAll(req.query as any);
    const productsWithStock = await attachStockToProducts(result.products);
    res.json({ ...result, products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await productRepository.findById(req.params.id);
    if (!product || !product.isActive) throw new AppError(404, 'Product not found');

    // Record a view for signed-in users (drives "recently viewed" + recommendations).
    if (req.user?._id) {
      ProductView.create({ user: req.user._id, product: product._id }).catch(() => undefined);
    }

    // Attach stock from Inventory model
    const [productWithStock] = await attachStockToProducts([product]);
    res.json({ product: productWithStock });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await productService.createProduct(req.body, req.files as Express.Multer.File[]);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await productService.updateProduct(req.params.id, req.body, req.files as Express.Multer.File[]);
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await productService.deleteProduct(req.params.id);
    res.json({ message: 'Product deactivated' });
  } catch (err) {
    next(err);
  }
}

export async function getFeaturedProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 20;
    const products = await productRepository.findFeatured(limit);
    const productsWithStock = await attachStockToProducts(products);
    res.json({ products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function getTrendingProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 20;
    const products = await productRepository.findTrending(limit);
    const productsWithStock = await attachStockToProducts(products);
    res.json({ products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function getRecommendedProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 10;
    const products = await productRepository.findTrending(limit);
    const productsWithStock = await attachStockToProducts(products);
    res.json({ products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function getDeals(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 20;
    const products = await productRepository.findDeals(limit);
    const productsWithStock = await attachStockToProducts(products);
    res.json({ products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function getNewArrivals(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 20;
    const products = await productRepository.findNewArrivals(limit);
    const productsWithStock = await attachStockToProducts(products);
    res.json({ products: productsWithStock });
  } catch (err) {
    next(err);
  }
}

export async function searchProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Number(req.query.limit) || 10;
    if (!q) {
      res.json({ suggestions: [], products: [] });
      return;
    }
    const result = await productRepository.search(q, limit);
    const productsWithStock = await attachStockToProducts(result.products);
    res.json({ ...result, products: productsWithStock });
  } catch (err) {
    next(err);
  }
}