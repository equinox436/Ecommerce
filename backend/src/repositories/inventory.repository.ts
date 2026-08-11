import { Inventory, InventoryDocument } from '../models/Inventory';

export const inventoryRepository = {
  async findByProduct(productId: string): Promise<InventoryDocument | null> {
    return Inventory.findOne({ product: productId });
  },

  async findAll(page: number = 1, limit: number = 20, status?: string) {
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Inventory.find(filter).populate('product', 'name sku price images').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Inventory.countDocuments(filter),
    ]);

    return {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  },

  async create(data: Partial<InventoryDocument>): Promise<InventoryDocument> {
    return Inventory.create(data);
  },

  async update(productId: string, data: Partial<InventoryDocument>): Promise<InventoryDocument | null> {
    return Inventory.findOneAndUpdate({ product: productId }, data, { new: true, runValidators: true });
  },

  async reserveStock(productId: string, quantity: number): Promise<InventoryDocument | null> {
    return Inventory.findOneAndUpdate(
      { product: productId, $expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, quantity] } },
      { $inc: { reservedStock: quantity } },
      { new: true }
    );
  },

  async releaseStock(productId: string, quantity: number): Promise<InventoryDocument | null> {
    return Inventory.findOneAndUpdate(
      { product: productId, reservedStock: { $gte: quantity } },
      { $inc: { reservedStock: -quantity } },
      { new: true }
    );
  },

  async deductStock(productId: string, quantity: number): Promise<InventoryDocument | null> {
    return Inventory.findOneAndUpdate(
      { product: productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity, sold: quantity } },
      { new: true }
    );
  },

  async restock(productId: string, quantity: number): Promise<InventoryDocument | null> {
    return Inventory.findOneAndUpdate(
      { product: productId },
      { $inc: { stock: quantity } },
      { new: true }
    );
  },

  async getLowStock(threshold?: number): Promise<InventoryDocument[]> {
    const filter: Record<string, unknown> = {
      $expr: { $lte: [{ $subtract: ['$stock', '$reservedStock'] }, '$lowStockThreshold'] },
      stock: { $gt: 0 },
    };
    return Inventory.find(filter).populate('product', 'name sku price images');
  },
};