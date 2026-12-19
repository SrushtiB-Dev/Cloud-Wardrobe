import { Router } from 'express';
import { body } from 'express-validator';
import {
  uploadProductImages,
  createListing,
  getMyListings,
  getMyListingById,
  updateMyListing,
  submitListingRevision,
  updateMyListingAvailability,
  archiveMyListing,
  getPublicProducts,
  getPublicProductById,
} from '../controllers/productController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { handleProductImageUpload } from '../middleware/uploadMiddleware.js';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  PRODUCT_GENDERS,
  PRODUCT_OCCASIONS,
  PRODUCT_SIZES,
} from '../models/Product.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

const categorySlugs = PRODUCT_CATEGORIES.map((c) => c.slug);
const occasionSlugs = PRODUCT_OCCASIONS.map((o) => o.slug);

const createListingValidation = [
  body('title').trim().isLength({ min: 4, max: 140 }).withMessage('Title must be 4–140 characters.'),
  body('categorySlug').isIn(categorySlugs).withMessage('Please select a valid category.'),
  body('gender').isIn(PRODUCT_GENDERS).withMessage('Please select a valid gender.'),
  body('size').isIn(PRODUCT_SIZES).withMessage('Please select a valid size.'),
  body('condition').isIn(PRODUCT_CONDITIONS).withMessage('Please select a valid condition.'),
  body('occasionSlug').isIn(occasionSlugs).withMessage('Please select a valid occasion.'),
  body('description')
    .trim()
    .isLength({ min: 15, max: 2000 })
    .withMessage('Description must be 15–2000 characters.'),
  body('pricePerDay').isFloat({ gt: 0 }).withMessage('Rental price per day must be greater than 0.'),
  body('securityDeposit')
    .isFloat({ min: 0 })
    .withMessage('Security deposit must be 0 or greater.'),
  body('deliveryCharge')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Delivery charge must be 0 or greater.'),
  body('images')
    .isArray({ min: 1, max: 5 })
    .withMessage('Provide between 1 and 5 product images.'),
];

const updateListingValidation = [
  body('title').optional().trim().isLength({ min: 4, max: 140 }),
  body('categorySlug').optional().isIn(categorySlugs),
  body('gender').optional().isIn(PRODUCT_GENDERS),
  body('size').optional().isIn(PRODUCT_SIZES),
  body('condition').optional().isIn(PRODUCT_CONDITIONS),
  body('occasionSlug').optional().isIn(occasionSlugs),
  body('description').optional().trim().isLength({ min: 15, max: 2000 }),
  body('pricePerDay').optional().isFloat({ gt: 0 }),
  body('securityDeposit').optional().isFloat({ min: 0 }),
  body('deliveryCharge').optional().isFloat({ min: 0 }),
  body('images').optional().isArray({ min: 1, max: 5 }),
];

// Customer Listing Management Routes (defined before /:idOrSlug)
router.post(
  '/upload-images',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  handleProductImageUpload,
  uploadProductImages
);

router.post(
  '/',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  createListingValidation,
  validateRequest,
  createListing
);

router.get(
  '/my/listings',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  getMyListings
);

router.get(
  '/my/:id',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  getMyListingById
);

router.patch(
  '/my/:id',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  updateListingValidation,
  validateRequest,
  updateMyListing
);

router.post(
  '/my/:id/revision',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  updateListingValidation,
  validateRequest,
  submitListingRevision
);

router.patch(
  '/my/:id/availability',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  [body('available').optional().isBoolean().withMessage('available must be a boolean.')],
  validateRequest,
  updateMyListingAvailability
);

router.delete(
  '/my/:id',
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER),
  archiveMyListing
);

// Public Marketplace Routes (Approved & Available Only)
router.get('/', getPublicProducts);
router.get('/:idOrSlug', getPublicProductById);

export default router;
