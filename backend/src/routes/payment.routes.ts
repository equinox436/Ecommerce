import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { initiatePaymentSchema } from '../validators/schemas';

const router = Router();

// Authenticated: start a payment for one of the user's orders.
router.post('/initiate', authenticate, validate(initiatePaymentSchema), paymentController.initiatePayment);

// Public gateway callbacks — NO auth (external providers can't authenticate) and
// CSRF-exempt (see middleware/csrf.ts). Security comes from signature/S2S
// verification + idempotency inside the PaymentService.
router.post('/khalti/callback', paymentController.khaltiCallback);
router.post('/esewa/callback', paymentController.esewaCallback);

// Admin-only refund.
router.post('/refund/:orderId', authenticate, requireAdmin, paymentController.refundPayment);

export default router;
