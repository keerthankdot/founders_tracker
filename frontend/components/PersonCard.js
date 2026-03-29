'use client';

import Link from 'next/link';
import TrajectoryBadge from './TrajectoryBadge';
import { fmtRelative } from '@/lib/utils';

export default function PersonCard({ person }) {
  const needsAttention = person.needs_attention;

  return (
    <Link href={`/person/${person.id || person._id}`}>
      <div className={`border rounded-lg p-4 bg-bg-card hover:bg-bg-hover transition-colors cursor-pointer ${needsAttention ? 'border-at-risk/30' : 'border-border'}`}>
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-text truncate">{person.name}</h3>
            <p className="text-sm text-text-secondary truncate">{person.role}</p>
          </div>
          {needsAttention && (
            <span className="text-xs text-at-risk flex-shrink-0" title="No notes in 14+ days">
              &#9200;
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <TrajectoryBadge trajectory={person.trajectory} />
          <span className="text-xs text-text-muted">
            {fmtRelative(person.days_since_last_note)}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border text-xs text-text-muted">
          <span>{person.notes_count || 0} notes</span>
          {person.department && <span>{person.department}</span>}
        </div>
      </div>
    </Link>
  );
}
