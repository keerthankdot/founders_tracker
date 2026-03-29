'use client';

import { URGENCY } from '@/lib/utils';

export default function UrgencyBadge({ urgency }) {
  const u = URGENCY[urgency];
  if (!u || !u.label) return null;

  return (
    <span
      className="inline-flex items-center rounded-full text-xs px-2 py-0.5 font-medium border"
      style={{ color: u.color, borderColor: u.color }}
    >
      {u.label}
    </span>
  );
}
