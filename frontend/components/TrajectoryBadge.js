'use client';

import { TRAJECTORY } from '@/lib/utils';

export default function TrajectoryBadge({ trajectory, size = 'sm' }) {
  const t = TRAJECTORY[trajectory] || TRAJECTORY['New'];
  const sizeClass = size === 'lg' ? 'text-sm px-3 py-1' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${sizeClass}`}
      style={{ color: t.color, backgroundColor: t.bg }}
    >
      <span>{t.emoji}</span>
      {trajectory}
    </span>
  );
}
