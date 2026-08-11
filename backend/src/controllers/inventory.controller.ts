import { Request, Response, NextFunction } from 'express';
import { inventoryService } from '../services/inventory.service';

export async function listInventory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, status } = req.query as any;
    const result = await inventoryService.listInventory(Number(page) || 1, Number(limit) || 20, status);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getInventory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const inventory = await inventoryService.getInventory(req.params.productId);
    res.json({ inventory });
  } catch (err) {
    next(err);
  }
}

export async function updateInventory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const inventory = await inventoryService.updateInventory(req.params.productId, req.body);
    res.json({ inventory });
  } catch (err) {
    next(err);
  }
}

export async function restock(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { productId, quantity } = req.body;
    const inventory = await inventoryService.restock(productId, quantity);
    res.json({ inventory, message: `Restocked ${quantity} units` });
  } catch (err) {
    next(err);
  }
}

export async function reserve(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { productId, quantity } = req.body;
    const inventory = await inventoryService.reserveStock(productId, quantity);
    res.json({ inventory, message: `Reserved ${quantity} units` });
  } catch (err) {
    next(err);
  }
}

export async function release(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { productId, quantity } = req.body;
    const inventory = await inventoryService.releaseStock(productId, quantity);
    res.json({ inventory, message: `Released ${quantity} units` });
  } catch (err) {
    next(err);
  }
}

export async function getLowStock(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await inventoryService.getLowStock();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}