import mongoose, { Schema, Document } from 'mongoose';
import { IInventory } from '../types';

export interface InventoryDocument extends Omit<IInventory, '_id'>, Document {}

const inventorySchema = new Schema<InventoryDocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, unique: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    reservedStock: { type: Number, min: 0, default: 0 },
    sold: { type: Number, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: 5 },
    warehouse: {
      name: { type: String, required: true, trim: true },
      location: { type: String, required: true, trim: true },
      contact: { type: String, required: true, trim: true },
    },
    status: {
      type: String,
      enum: ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED'],
      default: 'OUT_OF_STOCK',
    },
  },
  { timestamps: true }
);

// ── Pre-save hook: auto-update status based on stock levels ──────────────
inventorySchema.pre<InventoryDocument>('save', function (next) {
  const available = this.stock - this.reservedStock;
  if (this.stock === 0) {
    this.status = 'OUT_OF_STOCK';
  } else if (available <= 0) {
    this.status = 'OUT_OF_STOCK';
  } else if (available <= this.lowStockThreshold) {
    this.status = 'LOW_STOCK';
  } else {
    this.status = 'IN_STOCK';
  }
  next();
});

// ── Indexes ───────────────────────────────────────────────────────────────
inventorySchema.index({ product: 1 });
inventorySchema.index({ status: 1 });
inventorySchema.index({ 'warehouse.location': 1 });

export const Inventory = mongoose.model<InventoryDocument>('Inventory', inventorySchema);