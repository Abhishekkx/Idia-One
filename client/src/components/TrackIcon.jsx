import { Award } from 'lucide-react';
import { TRACK_ICONS } from '../lib/tracks.js';

export function TrackIcon({ track, size = 20 }) {
  const Icon = TRACK_ICONS[track] || Award;
  return (
    <span className="track-icon" aria-hidden="true">
      <Icon size={size} strokeWidth={1.75} />
    </span>
  );
}
