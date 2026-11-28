import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import { createNominationSchema, myNominationsQuery } from '../validators/nomination.validator.js';
import {
  myNomination,
  myNominations,
  submitNomination,
} from '../controllers/nomination.controller.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.use(authenticate, authorize(ROLES.USER));

router.post('/', validate({ body: createNominationSchema }), submitNomination);
router.get('/me', validate({ query: myNominationsQuery }), myNominations);
router.get('/me/:id', validate({ params: idParams }), myNomination);

export default router;
