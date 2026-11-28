import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Award } from '../models/Award.js';
import { Nomination } from '../models/Nomination.js';
import { ApiError } from '../utils/ApiError.js';
import { AGE_GROUPS, NOMINATION_STATUS, ROLES } from '../utils/constants.js';
import { escapeRegex, paginationMeta, sendSuccess } from '../utils/response.js';

export const dashboard = async (_req, res) => {
  const [totalUsers, statusCounts, byAward, byAgeGroup, recent, activeAwards] = await Promise.all([
    User.countDocuments({ role: ROLES.USER }),
    Nomination.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Nomination.aggregate([
      { $group: { _id: '$award', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $lookup: { from: 'awards', localField: '_id', foreignField: '_id', as: 'award' } },
      { $unwind: '$award' },
      { $project: { _id: 0, awardId: '$_id', title: '$award.title', count: 1 } },
    ]),
    Nomination.aggregate([
      { $group: { _id: '$nominee.ageGroup', count: { $sum: 1 } } },
      { $project: { _id: 0, ageGroup: '$_id', count: 1, order: { $indexOfArray: [AGE_GROUPS, '$_id'] } } },
      { $sort: { order: 1 } },
      { $project: { order: 0 } },
    ]),
    Nomination.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('award', 'title')
      .select('nominationId nominee.name status createdAt award')
      .lean(),
    Award.countDocuments({ isActive: true }),
  ]);

  const counts = Object.fromEntries(statusCounts.map((s) => [s._id, s.count]));
  const pending = counts[NOMINATION_STATUS.PENDING] || 0;
  const accepted = counts[NOMINATION_STATUS.ACCEPTED] || 0;
  const rejected = counts[NOMINATION_STATUS.REJECTED] || 0;

  sendSuccess(res, {
    data: {
      stats: {
        totalUsers,
        totalNominations: pending + accepted + rejected,
        pending,
        accepted,
        rejected,
        activeAwards,
      },
      byAward,
      byAgeGroup,
      recent,
    },
  });
};

export const listNominations = async (req, res) => {
  const { page, limit, q, status, award, ageGroup, sort } = req.valid.query;
  const filter = {};
  if (status) filter.status = status;
  if (award) filter.award = new mongoose.Types.ObjectId(award);
  if (ageGroup) filter['nominee.ageGroup'] = ageGroup;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { nominationId: pattern },
      { 'nominee.name': pattern },
      { 'nominee.email': pattern },
      { 'nominee.mobile': pattern },
    ];
  }

  const [items, total] = await Promise.all([
    Nomination.find(filter)
      .sort({ createdAt: sort === 'oldest' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('award', 'title track')
      .populate('user', 'name email')
      .lean(),
    Nomination.countDocuments(filter),
  ]);

  sendSuccess(res, { data: items, meta: paginationMeta({ page, limit, total }) });
};

export const getNomination = async (req, res) => {
  const nomination = await Nomination.findById(req.valid.params.id)
    .populate('award', 'title track slug eligibility')
    .populate('user', 'name email phone createdAt')
    .populate('reviewedBy', 'name')
    .lean();
  if (!nomination) throw ApiError.notFound('Nomination not found');
  sendSuccess(res, { data: nomination });
};

export const updateNominationStatus = async (req, res) => {
  const { status, remarks } = req.valid.body;
  const nomination = await Nomination.findById(req.valid.params.id);
  if (!nomination) throw ApiError.notFound('Nomination not found');

  if (status === NOMINATION_STATUS.REJECTED && !remarks && !nomination.remarks) {
    throw ApiError.badRequest('Add a remark explaining why the nomination is rejected');
  }

  nomination.status = status;
  if (remarks !== undefined) nomination.remarks = remarks;
  nomination.reviewedBy = req.user._id;
  nomination.reviewedAt = new Date();
  await nomination.save();

  await nomination.populate([
    { path: 'award', select: 'title track' },
    { path: 'reviewedBy', select: 'name' },
  ]);
  sendSuccess(res, { message: `Nomination marked ${status}`, data: nomination });
};

export const listUsers = async (req, res) => {
  const { page, limit, q, role } = req.valid.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const counts = await Nomination.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$user', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const data = users.map(({ password, __v, ...user }) => ({
    ...user,
    nominationCount: countMap.get(user._id.toString()) || 0,
  }));
  sendSuccess(res, { data, meta: paginationMeta({ page, limit, total }) });
};

export const getUser = async (req, res) => {
  const user = await User.findById(req.valid.params.id).lean();
  if (!user) throw ApiError.notFound('User not found');

  const nominations = await Nomination.find({ user: user._id })
    .sort({ createdAt: -1 })
    .populate('award', 'title track')
    .lean();

  const { password, __v, ...profile } = user;
  sendSuccess(res, { data: { user: profile, nominations } });
};
