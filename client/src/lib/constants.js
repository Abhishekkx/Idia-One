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

export const ageRange = (groups = []) => {
  const indexes = groups.map((g) => AGE_GROUPS.indexOf(g)).filter((i) => i >= 0).sort((a, b) => a - b);
  if (!indexes.length) return '';
  const contiguous = indexes.every((value, i) => i === 0 || value === indexes[i - 1] + 1);
  if (!contiguous) return indexes.map((i) => ageLabel(AGE_GROUPS[i])).join(', ');
  const first = AGE_GROUPS[indexes[0]].split(/[-+]/)[0];
  const lastGroup = AGE_GROUPS[indexes[indexes.length - 1]];
  if (lastGroup === '60+') return `Ages ${first} and above`;
  return `Ages ${first} to ${lastGroup.split('-')[1]}`;
};
