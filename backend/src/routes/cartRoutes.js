import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getCart,
  addToCart,
  updateCartItemDates,
  removeFromCart,
} from '../controllers/cartController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.use(authenticate, authorizeRoles(USER_ROLES.CUSTOMER));

const dateRules = [
  body('startDate')
    .trim()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Start date must be in YYYY-MM-DD format.'),
  body('endDate')
    .trim()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Return date must be in YYYY-MM-DD format.'),
];

router.get('/', getCart);

router.post(
  '/',
  [body('productId').trim().notEmpty().withMessage('Product ID is required.'), ...dateRules],
  validateRequest,
  addToCart
);

router.patch(
  '/:productId',
  [param('productId').trim().notEmpty().withMessage('Product ID is required.'), ...dateRules],
  validateRequest,
  updateCartItemDates
);

router.delete(
  '/:productId',
  [param('productId').trim().notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  removeFromCart
);

export default router;
