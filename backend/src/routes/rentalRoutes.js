import { Router } from 'express';
import { body } from 'express-validator';
import {
  checkAvailability,
  createRentalRequest,
  getMyRentals,
  getRentalHistory,
  getRentalById,
  cancelRentalRequest,
  getOwnerIncomingRentals,
  acceptRentalRequest,
  rejectRentalRequest,
} from '../controllers/rentalController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

// Public availability check
router.get('/availability/:productId', checkAvailability);

// Authenticated Customer Routes
router.use(authenticate, authorizeRoles(USER_ROLES.CUSTOMER));

router.post(
  '/',
  [
    body('productId').trim().notEmpty().withMessage('Product ID is required.'),
    body('startDate')
      .trim()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Start date must be in YYYY-MM-DD format.'),
    body('endDate')
      .trim()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Return date must be in YYYY-MM-DD format.'),
    body('renterNote')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Note cannot exceed 400 characters.'),
  ],
  validateRequest,
  createRentalRequest
);

router.get('/my', getMyRentals);
router.get('/history', getRentalHistory);
router.get('/owner/incoming', getOwnerIncomingRentals);

router.get('/:id', getRentalById);

router.patch(
  '/:id/cancel',
  [
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Cancellation reason cannot exceed 500 characters.'),
  ],
  validateRequest,
  cancelRentalRequest
);

router.patch(
  '/:id/accept',
  [
    body('note')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Note cannot exceed 500 characters.'),
  ],
  validateRequest,
  acceptRentalRequest
);

router.patch(
  '/:id/reject',
  [
    body('reason')
      .trim()
      .isLength({ min: 5, max: 500 })
      .withMessage('Rejection reason must be between 5 and 500 characters.'),
  ],
  validateRequest,
  rejectRentalRequest
);

export default router;
