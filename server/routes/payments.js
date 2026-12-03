import { Router } from 'express';
import { createPayment, verifyPayment } from '../controllers/paymentController.js';

const router = Router();

router.post('/orders', createPayment);
router.post('/verify', verifyPayment);

export default router;
