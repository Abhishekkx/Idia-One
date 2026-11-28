import { Award } from '../models/Award.js';
import { Nomination } from '../models/Nomination.js';
import { nextSequence } from '../models/Counter.js';
import { ApiError } from '../utils/ApiError.js';
import { MAX_CATEGORIES_PER_USER, NOMINATION_ID_PREFIX } from '../utils/constants.js';

export const formatNominationId = (seq) => `${NOMINATION_ID_PREFIX}-${String(seq).padStart(5, '0')}`;

export const generateNominationId = async () => formatNominationId(await nextSequence('nomination'));

export const getQuota = async (userId) => {
  const awards = await Nomination.distinct('award', { user: userId });
  const used = awards.length;
  return {
    used,
    limit: MAX_CATEGORIES_PER_USER,
    remaining: Math.max(0, MAX_CATEGORIES_PER_USER - used),
    awardIds: awards.map(String),
  };
};

export const createNomination = async (user, input) => {
  const award = await Award.findById(input.awardId);
  if (!award) throw ApiError.notFound('Award category not found');
  if (!award.isActive) {
    throw ApiError.unprocessable('This award category is not accepting nominations right now');
  }

  if (!award.ageGroups.includes(input.nominee.ageGroup)) {
    throw ApiError.unprocessable(
      `${award.title} is open to age groups ${award.ageGroups.join(', ')} only`,
    );
  }

  const quota = await getQuota(user._id);
  if (quota.awardIds.includes(award._id.toString())) {
    throw ApiError.conflict('You have already submitted a nomination in this category');
  }
  if (quota.remaining === 0) {
    throw ApiError.unprocessable(
      `You can nominate in a maximum of ${MAX_CATEGORIES_PER_USER} award categories`,
    );
  }

  const nomineeTaken = await Nomination.exists({
    award: award._id,
    'nominee.email': input.nominee.email,
  });
  if (nomineeTaken) {
    throw ApiError.conflict('This nominee has already been nominated in this category');
  }

  const nomination = await Nomination.create({
    nominationId: await generateNominationId(),
    user: user._id,
    award: award._id,
    nominationType: input.nominationType,
    nominee: input.nominee,
    guardian: input.guardian,
  });

  return nomination.populate('award', 'title slug track');
};
