import mongoose from 'mongoose';
import {
  AGE_GROUPS,
  MINOR_AGE_GROUP,
  NOMINATION_STATUS,
  NOMINATION_TYPES,
} from '../utils/constants.js';

const nomineeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    ageGroup: { type: String, required: true, enum: AGE_GROUPS },
    socialUrl: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true, maxlength: 1200 },
  },
  { _id: false },
);

const guardianSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80 },
    relation: { type: String, trim: true, maxlength: 40 },
    mobile: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
  },
  { _id: false },
);

const nominationSchema = new mongoose.Schema(
  {
    nominationId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    award: { type: mongoose.Schema.Types.ObjectId, ref: 'Award', required: true, index: true },
    nominationType: { type: String, enum: NOMINATION_TYPES, required: true },
    nominee: { type: nomineeSchema, required: true },
    guardian: { type: guardianSchema, default: undefined },
    status: {
      type: String,
      enum: Object.values(NOMINATION_STATUS),
      default: NOMINATION_STATUS.PENDING,
      index: true,
    },
    remarks: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

nominationSchema.index({ user: 1, award: 1 }, { unique: true });
nominationSchema.index({ award: 1, 'nominee.email': 1 }, { unique: true });
nominationSchema.index({ createdAt: -1 });

nominationSchema.pre('validate', function requireGuardianForMinors() {
  if (this.nominee?.ageGroup !== MINOR_AGE_GROUP) {
    this.guardian = undefined;
    return;
  }
  const g = this.guardian || {};
  if (!g.name || !g.relation || !g.mobile) {
    this.invalidate('guardian', 'Parent or guardian details are required for nominees aged 8-17');
  }
});

export const Nomination = mongoose.model('Nomination', nominationSchema);
