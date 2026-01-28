import { Router } from 'express';
import { 
  getProductStats, 
  getTopProducts, 
  getLowStockProducts,
  getPriceDistribution 
} from '../controllers/productStatsController';

const router = Router();

router.get('/', getProductStats);
router.get('/top', getTopProducts);
router.get('/low-stock', getLowStockProducts);
router.get('/price-distribution', getPriceDistribution);

export default router;
