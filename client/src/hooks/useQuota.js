import { useEffect, useState } from 'react';
import { nominationsApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';

export function useQuota() {
  const { user, isAdmin } = useAuth();
  const [quota, setQuota] = useState(null);

  useEffect(() => {
    if (!user || isAdmin) {
      setQuota(null);
      return;
    }
    nominationsApi
      .mine({ limit: 1 })
      .then((res) => setQuota(res.meta.quota))
      .catch(() => setQuota(null));
  }, [user, isAdmin]);

  return quota;
}

export const awardState = (quota, awardId) => {
  if (!quota) return 'open';
  if (quota.awardIds.includes(awardId)) return 'nominated';
  if (quota.remaining === 0) return 'limit';
  return 'open';
};
