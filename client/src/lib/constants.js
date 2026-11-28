export const AGE_GROUPS = ['8-17', '18-25', '26-40', '41-60', '60+'];

export const MINOR_AGE_GROUP = '8-17';

export const MAX_CATEGORIES = 2;

export const TRACKS = [
  'Innovation',
  'Social Impact',
  'Arts & Culture',
  'Sports',
  'Enterprise',
  'Young Achievers',
];

export const STATUSES = ['pending', 'accepted', 'rejected'];

export const STATUS_LABEL = {
  pending: 'Under review',
  accepted: 'Accepted',
  rejected: 'Not selected',
};

export const ageLabel = (group) => (group === '60+' ? '60 and above' : `${group.replace('-', ' to ')} years`);
