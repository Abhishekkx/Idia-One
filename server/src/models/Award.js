import mongoose from 'mongoose';
import { AGE_GROUPS, AWARD_TRACKS } from '../utils/constants.js';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const awardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    slug: { type: String, unique: true, index: true },
    track: { type: String, required: true, enum: AWARD_TRACKS, index: true },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    eligibility: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      validate: [(list) => list.length > 0, 'At least one eligibility criterion is required'],
    },
    ageGroups: {
      type: [{ type: String, enum: AGE_GROUPS }],
      validate: [(list) => list.length > 0, 'At least one age group is required'],
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

awardSchema.pre('validate', function setSlug() {
  if (this.isModified('title') || !this.slug) this.slug = slugify(this.title || '');
});

export const Award = mongoose.model('Award', awardSchema);
export { slugify };
