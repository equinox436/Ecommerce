import { Types } from 'mongoose';

export interface IWarehouse {
  name: string;
  location: string;
  contact: string;
}

export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';

export interface IInventory {
  _id: Types.ObjectId;
  product: Types.ObjectId;
  stock: number;
  reservedStock: number;
  sold: number;
  lowStockThreshold: number;
  warehouse: IWarehouse;
  status: InventoryStatus;
  createdAt: Date;
  updatedAt: Date;
}