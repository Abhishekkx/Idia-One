import { Briefcase, HeartHandshake, Lightbulb, Medal, Palette, Sparkles } from 'lucide-react';

export const TRACK_ICONS = {
  Innovation: Lightbulb,
  'Social Impact': HeartHandshake,
  'Arts & Culture': Palette,
  Sports: Medal,
  Enterprise: Briefcase,
  'Young Achievers': Sparkles,
};

export const CLOSING_DATE = new Date('2027-01-31T23:59:59+05:30');

export const daysUntilClose = (now = new Date()) =>
  Math.max(0, Math.ceil((CLOSING_DATE.getTime() - now.getTime()) / 86400000));
