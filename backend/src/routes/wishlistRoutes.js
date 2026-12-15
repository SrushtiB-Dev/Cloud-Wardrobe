import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.use(authenticate, authorizeRoles(USER_ROLES.CUSTOMER));

router.get('/', getWishlist);

router.post(
  '/',
  [body('productId').trim().notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  addToWishlist
);

router.delete(
  '/:productId',
  [param('productId').trim().notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  removeFromWishlist
);

export default router;
