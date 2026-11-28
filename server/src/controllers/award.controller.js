import { Award } from '../models/Award.js';
import { Nomination } from '../models/Nomination.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, paginationMeta, sendSuccess } from '../utils/response.js';

const buildFilter = ({ q, track, ageGroup, status }) => {
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { eligibility: pattern }];
  }
  if (track) filter.track = track;
  if (ageGroup) filter.ageGroups = ageGroup;
  if (status) filter.isActive = status === 'active';
  return filter;
};

const paginate = async (filter, { page, limit }) => {
  const [items, total] = await Promise.all([
    Award.find(filter)
      .sort({ title: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Award.countDocuments(filter),
  ]);
  return { items, meta: paginationMeta({ page, limit, total }) };
};

export const listAwards = async (req, res) => {
  const query = req.valid.query;
  const { items, meta } = await paginate({ ...buildFilter(query), isActive: true }, query);
  sendSuccess(res, { data: items, meta });
};

export const getAward = async (req, res) => {
  const award = await Award.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!award) throw ApiError.notFound('Award category not found');
  sendSuccess(res, { data: award });
};

export const adminListAwards = async (req, res) => {
  const query = req.valid.query;
  const { items, meta } = await paginate(buildFilter(query), query);

  const counts = await Nomination.aggregate([
    { $match: { award: { $in: items.map((a) => a._id) } } },
    { $group: { _id: '$award', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const data = items.map((award) => ({
    ...award,
    nominationCount: countMap.get(award._id.toString()) || 0,
  }));
  sendSuccess(res, { data, meta });
};

export const createAward = async (req, res) => {
  const award = await Award.create(req.valid.body);
  sendSuccess(res, { status: 201, message: 'Award category created', data: award });
};

export const updateAward = async (req, res) => {
  const award = await Award.findById(req.valid.params.id);
  if (!award) throw ApiError.notFound('Award category not found');

  award.set(req.valid.body);
  await award.save();
  sendSuccess(res, { message: 'Award category updated', data: award });
};
