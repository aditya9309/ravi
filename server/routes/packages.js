import { Router } from 'express';
import { getPackage, listPackages } from '../controllers/packageController.js';

const router = Router();

router.get('/', listPackages);
router.get('/:slug', getPackage);

export default router;
