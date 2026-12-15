import { Router } from 'express';
import { body } from 'express-validator';
import { updateProfile } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.patch(
  '/profile',
  authenticate,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters.'),
    body('phone')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Phone number cannot exceed 20 characters.'),
    body('profileImage')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Profile image URL is too long.'),
    body('address.postalCode')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Postal code cannot exceed 20 characters.'),
  ],
  validateRequest,
  updateProfile
);

export default router;
