import { inventoryRepository } from '../repositories/inventory.repository';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

export const inventoryService = {
  async getInventory(productId: string) {
    const inventory = await inventoryRepository.findByProduct(productId);
    if (!inventory) throw new AppError(404, 'Inventory not found for this product');
    return inventory;
  },

  async listInventory(page: number, limit: number, status?: string) {
    return inventoryRepository.findAll(page, limit, status);
  },

  async createInventory(data: {
    product: string;
    stock: number;
    lowStockThreshold?: number;
    warehouse: { name: string; location: string; contact: string };
  }) {
    const existing = await inventoryRepository.findByProduct(data.product);
    if (existing) throw new AppError(409, 'Inventory already exists for this product');
    return inventoryRepository.create(data as any);
  },

  async updateInventory(productId: string, data: { stock?: number; lowStockThreshold?: number; warehouse?: { name: string; location: string; contact: string } }) {
    const inventory = await inventoryRepository.update(productId, data as any);
    if (!inventory) throw new AppError(404, 'Inventory not found');
    return inventory;
  },

  async reserveStock(productId: string, quantity: number) {
    if (quantity <= 0) throw new AppError(400, 'Quantity must be positive');
    const inventory = await inventoryRepository.reserveStock(productId, quantity);
    if (!inventory) throw new AppError(400, 'Insufficient stock available');
    logger.info(`Reserved ${quantity} units for product ${productId}`);
    return inventory;
  },

  async releaseStock(productId: string, quantity: number) {
    if (quantity <= 0) throw new AppError(400, 'Quantity must be positive');
    const inventory = await inventoryRepository.releaseStock(productId, quantity);
    if (!inventory) throw new AppError(400, 'No reservation found to release');
    logger.info(`Released ${quantity} units for product ${productId}`);
    return inventory;
  },

  async deductStock(productId: string, quantity: number) {
    if (quantity <= 0) throw new AppError(400, 'Quantity must be positive');
    const inventory = await inventoryRepository.deductStock(productId, quantity);
    if (!inventory) throw new AppError(400, 'Insufficient stock to deduct');
    logger.info(`Deducted ${quantity} units for product ${productId}`);
    return inventory;
  },

  async restock(productId: string, quantity: number) {
    if (quantity <= 0) throw new AppError(400, 'Quantity must be positive');
    const inventory = await inventoryRepository.restock(productId, quantity);
    if (!inventory) throw new AppError(404, 'Inventory not found');
    logger.info(`Restocked ${quantity} units for product ${productId}`);
    return inventory;
  },

  async getLowStock() {
    return inventoryRepository.getLowStock();
  },
};