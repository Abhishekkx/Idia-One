import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { listAwardsQuery } from '../validators/award.validator.js';
import { getAward, listAwards } from '../controllers/award.controller.js';

const router = Router();

router.get('/', validate({ query: listAwardsQuery }), listAwards);
router.get('/:slug', getAward);

export default router;
