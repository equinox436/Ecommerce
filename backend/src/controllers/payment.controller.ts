import { Request, Response, NextFunction } from 'express';
import { getPaymentService } from '../services/payment';
import { PaymentGateway } from '../types';

export async function initiatePayment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId, gateway } = req.body as { orderId: string; gateway: PaymentGateway };
    const outcome = await getPaymentService().initiate(orderId, gateway, req.user!._id.toString());
    res.status(201).json(outcome);
  } catch (err) {
    next(err);
  }
}

export async function khaltiCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const outcome = await getPaymentService().handleCallback('khalti', req.body ?? {});
    res.status(200).json(outcome);
  } catch (err) {
    next(err);
  }
}

export async function esewaCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const outcome = await getPaymentService().handleCallback('esewa', req.body ?? {});
    res.status(200).json(outcome);
  } catch (err) {
    next(err);
  }
}

export async function refundPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const outcome = await getPaymentService().refund(req.params.orderId);
    res.json(outcome);
  } catch (err) {
    next(err);
  }
}
