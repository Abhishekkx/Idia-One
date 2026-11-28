import { Nomination } from '../models/Nomination.js';
import { createNomination, getQuota } from '../services/nomination.service.js';
import { ApiError } from '../utils/ApiError.js';
import { paginationMeta, sendSuccess } from '../utils/response.js';

export const submitNomination = async (req, res) => {
  const nomination = await createNomination(req.user, req.valid.body);
  sendSuccess(res, { status: 201, message: 'Nomination submitted', data: nomination });
};

export const myNominations = async (req, res) => {
  const { page, limit, status } = req.valid.query;
  const filter = { user: req.user._id };
  if (status) filter.status = status;

  const [items, total, quota] = await Promise.all([
    Nomination.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('award', 'title slug track')
      .select('-reviewedBy')
      .lean(),
    Nomination.countDocuments(filter),
    getQuota(req.user._id),
  ]);

  sendSuccess(res, { data: items, meta: { ...paginationMeta({ page, limit, total }), quota } });
};

export const myNomination = async (req, res) => {
  const nomination = await Nomination.findOne({ _id: req.valid.params.id, user: req.user._id })
    .populate('award', 'title slug track')
    .select('-reviewedBy')
    .lean();
  if (!nomination) throw ApiError.notFound('Nomination not found');
  sendSuccess(res, { data: nomination });
};
