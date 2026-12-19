import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAdminListings,
  getAdminPendingRevisions,
  getAdminListingById,
  approveListing,
  rejectListing,
  approveRevision,
  rejectRevision,
} from '../controllers/adminModerationController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { USER_ROLES } from '../models/User.js';

const router = Router();

router.use(authenticate, authorizeRoles(USER_ROLES.ADMIN));

const remarksRequired = [
  body('remarks')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Rejection remarks must be between 5 and 500 characters.'),
];

router.get('/', getAdminListings);
router.get('/revisions', getAdminPendingRevisions);
router.get('/:id', getAdminListingById);

router.patch('/:id/approve', approveListing);
router.patch('/:id/reject', remarksRequired, validateRequest, rejectListing);

router.patch('/:id/revision/approve', approveRevision);
router.patch('/:id/revision/reject', remarksRequired, validateRequest, rejectRevision);

export default router;
