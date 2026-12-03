import { Router } from 'express';
import { Vehicle } from '../models/Vehicle.js';

const router = Router();

router.get('/', async (_request, response, next) => {
  try {
    const vehicles = await Vehicle.find({ available: true }).sort({ seatingCapacity: 1 }).lean();
    response.json({ success: true, data: vehicles });
  } catch (error) {
    next(error);
  }
});

export default router;
