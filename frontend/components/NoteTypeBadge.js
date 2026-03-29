'use client';

import { NOTE_TYPE } from '@/lib/utils';

export default function NoteTypeBadge({ type }) {
  const t = NOTE_TYPE[type] || NOTE_TYPE['Growth Note'];

  return (
    <span
      className="inline-flex items-center rounded-full text-xs px-2 py-0.5 font-medium"
      style={{ color: t.color, backgroundColor: t.bg }}
    >
      {t.label}
    </span>
  );
}
