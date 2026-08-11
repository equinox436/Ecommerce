import { Product, Category, Inventory } from '../models';
import type { ProductDocument } from '../models/Product';
import { productRepository } from '../repositories/product.repository';
import { categoryRepository } from '../repositories/category.repository';
import { cloudinaryService, ImageUploadResult } from './cloudinary.service';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { publishProductIndexed } from '../events/streams.publisher';

export interface CreateProductData {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sku: string;
  barcode?: string;
  weight?: number;
  dimensions?: { length: number; width: number; height: number };
  warranty?: string;
  returnPolicy?: string;
  deliveryDays?: number;
  cashOnDelivery?: boolean;
  tags?: string[];
  stock?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isDeal?: boolean;
  isPublished?: boolean;
}

export interface UpdateProductData extends Partial<CreateProductData> {
  keepImages?: string[]; // publicIds to keep
  removeImages?: string[]; // publicIds to remove
}

/**
 * Product Service - Business logic for product operations
 * 
 * Responsibilities:
 * - Business rules and validation
 * - Cloudinary upload coordination
 * - Inventory management
 * - Event publishing
 * - Category hierarchy handling
 */
export const productService = {
  /**
   * Create a new product with optional image uploads
   */
  async createProduct(data: CreateProductData, files?: Express.Multer.File[]): Promise<ProductDocument> {
    try {
      logger.info('Creating product', { name: data.name, category: data.category });

      // Validate category exists
      const category = await categoryRepository.findBySlug(data.category);
      if (!category) {
        throw new AppError(400, 'Invalid category');
      }

      // Upload images if provided
      let images: { url: string; publicId: string; alt?: string }[] = [];
      if (files && files.length > 0) {
        const uploadResults = await cloudinaryService.uploadImages(
          files.map((f) => f.buffer),
          'products'
        );
        images = uploadResults.map((result) => ({
          url: result.url,
          publicId: result.publicId,
          alt: data.name,
        }));
      }

      // Create product
      const product = await productRepository.create({
        ...data,
        category: category.name,
        images,
        discount: data.originalPrice && data.originalPrice > data.price 
          ? data.originalPrice - data.price 
          : 0,
        discountPercentage: data.originalPrice && data.originalPrice > data.price
          ? Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100)
          : 0,
      } as any);

      // Create inventory record
      if (data.stock !== undefined) {
        await Inventory.create({
          product: product._id,
          stock: data.stock,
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

      // Async: trigger RAG indexing
      publishProductIndexed(product._id.toString(), 'upsert').catch(() => undefined);

      logger.info('Product created successfully', { 
        productId: product._id, 
        name: data.name,
        imageCount: images.length 
      });

      return product;
    } catch (error) {
      logger.error('Failed to create product', { error, data });
      throw error;
    }
  },

  /**
   * Update an existing product
   * Handles image updates: keep old, remove selected, upload new
   */
  async updateProduct(id: string, data: UpdateProductData, files?: Express.Multer.File[]): Promise<ProductDocument> {
    try {
      logger.info('Updating product', { id, name: data.name });

      // Get existing product
      const existingProduct = await productRepository.findById(id);
      if (!existingProduct) {
        throw new AppError(404, 'Product not found');
      }

      // Handle image updates
      const finalImages = [...existingProduct.images];

      // Remove images marked for deletion
      if (data.removeImages && data.removeImages.length > 0) {
        const publicIdsToRemove = data.removeImages.filter((publicId) =>
          existingProduct.images.some((img) => (img as any).publicId === publicId)
        );
        
        if (publicIdsToRemove.length > 0) {
          await cloudinaryService.deleteImages(publicIdsToRemove);
          logger.info('Removed images from Cloudinary', { count: publicIdsToRemove.length });
        }

        // Remove from final array
        const filteredImages = finalImages.filter(
          (img) => !data.removeImages!.includes((img as any).publicId)
        );
        (finalImages as any).length = 0;
        filteredImages.forEach((img) => finalImages.push(img));
      }

      // Upload new images
      if (files && files.length > 0) {
        const uploadResults = await cloudinaryService.uploadImages(
          files.map((f) => f.buffer),
          'products'
        );

        const newImages = uploadResults.map((result) => ({
          url: result.url,
          publicId: result.publicId,
          alt: data.name || existingProduct.name,
        })) as any;

        (finalImages as any).push(...newImages);
        logger.info('Added new images', { count: newImages.length });
      }

      // Prepare update data
      const updateData: any = { ...data };
      delete updateData.keepImages;
      delete updateData.removeImages;

      // Handle category
      if (data.category) {
        const category = await categoryRepository.findBySlug(data.category);
        if (category) {
          updateData.category = category.name;
        }
      }

      // Recalculate discount if price changed
      if (data.price !== undefined || data.originalPrice !== undefined) {
        const price = data.price ?? existingProduct.price;
        const originalPrice = data.originalPrice ?? existingProduct.originalPrice;
        
        if (originalPrice && originalPrice > price) {
          updateData.discount = originalPrice - price;
          updateData.discountPercentage = Math.round(((originalPrice - price) / originalPrice) * 100);
          updateData.isDeal = true;
        } else {
          updateData.discount = 0;
          updateData.discountPercentage = 0;
          updateData.isDeal = false;
        }
      }

      updateData.images = finalImages as any;

      // Update product
      const product = await productRepository.update(id, updateData);
      if (!product) {
        throw new AppError(404, 'Product not found');
      }

      // Async: re-index in RAG
      publishProductIndexed(id, 'upsert').catch(() => undefined);

      logger.info('Product updated successfully', { id, imageCount: finalImages.length });
      return product;
    } catch (error) {
      logger.error('Failed to update product', { error, id, data });
      throw error;
    }
  },

  /**
   * Delete a product and all its images
   */
  async deleteProduct(id: string): Promise<void> {
    try {
      logger.info('Deleting product', { id });

      // Get product to delete images
      const product = await productRepository.findById(id);
      if (!product) {
        throw new AppError(404, 'Product not found');
      }

      // Delete all images from Cloudinary
      if (product.images && product.images.length > 0) {
        const publicIds = product.images.map((img) => (img as any).publicId);
        await cloudinaryService.deleteImages(publicIds);
        logger.info('Deleted product images from Cloudinary', { 
          productId: id, 
          count: publicIds.length 
        });
      }

      // Soft delete product
      await productRepository.softDelete(id);

      // Async: remove from RAG index
      publishProductIndexed(id, 'delete').catch(() => undefined);

      logger.info('Product deleted successfully', { id });
    } catch (error) {
      logger.error('Failed to delete product', { error, id });
      throw error;
    }
  },

  /**
   * Get product by ID
   */
  async getProduct(id: string) {
    const product = await productRepository.findById(id);
    if (!product || !product.isActive) {
      throw new AppError(404, 'Product not found');
    }

    // Record view for recommendations
    // (auth check happens in controller)
    return product;
  },

  /**
   * List products with filtering
   */
  async listProducts(query: any) {
    return productRepository.findAll(query);
  },

  /**
   * Search products
   */
  async searchProducts(query: any) {
    return productRepository.search(query.q, query.limit);
  },
};