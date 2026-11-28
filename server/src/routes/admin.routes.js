import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import {
  adminListAwardsQuery,
  createAwardSchema,
  updateAwardSchema,
} from '../validators/award.validator.js';
import { adminNominationsQuery, updateStatusSchema } from '../validators/nomination.validator.js';
import { adminUsersQuery } from '../validators/user.validator.js';
import {
  dashboard,
  getNomination,
  getUser,
  listNominations,
  listUsers,
  updateNominationStatus,
} from '../controllers/admin.controller.js';
import { adminListAwards, createAward, updateAward } from '../controllers/award.controller.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/dashboard', dashboard);

router.get('/nominations', validate({ query: adminNominationsQuery }), listNominations);
router.get('/nominations/:id', validate({ params: idParams }), getNomination);
router.patch(
  '/nominations/:id/status',
  validate({ params: idParams, body: updateStatusSchema }),
  updateNominationStatus,
);

router.get('/awards', validate({ query: adminListAwardsQuery }), adminListAwards);
router.post('/awards', validate({ body: createAwardSchema }), createAward);
router.patch('/awards/:id', validate({ params: idParams, body: updateAwardSchema }), updateAward);

router.get('/users', validate({ query: adminUsersQuery }), listUsers);
router.get('/users/:id', validate({ params: idParams }), getUser);

export default router;
