'use client';

import Link from 'next/link';
import { useQuery } from 'convex/react';
import { anyApi } from 'convex/server';
import NoteCard from '@/components/NoteCard';
import { fmtRelative } from '@/lib/utils';
import TrajectoryBadge from '@/components/TrajectoryBadge';
import { OWNER_ID } from '@/lib/convex';

export default function RadarPage() {
  // Convex reactive queries
  const issueNotes = useQuery(anyApi.notes.listByType, {
    ownerId: OWNER_ID,
    types: ['Loss', 'Feedback Area'],
    sinceDaysAgo: 30,
  });
  const peopleWithStats = useQuery(anyApi.people.getWithStats, { ownerId: OWNER_ID });

  if (issueNotes === undefined || peopleWithStats === undefined) {
    return <p className="text-text-muted text-sm py-8 text-center">Loading radar...</p>;
  }

  const stalePeople = peopleWithStats.filter((p) => p.needs_attention);

  return (
    <div>
      <h1 className="text-xl font-semibold mb-6">Risk Radar</h1>

      {/* Going Dark — stale people */}
      {stalePeople.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-3">
            Going Dark — no notes in 14+ days
          </h2>
          <div className="space-y-2">
            {stalePeople.map((person) => (
              <Link key={person.id || person._id} href={`/person/${person.id || person._id}`}>
                <div className="border border-at-risk/20 rounded-lg p-4 bg-bg-card hover:bg-bg-hover transition-colors flex items-center justify-between">
                  <div>
                    <span className="font-medium text-text">{person.name}</span>
                    <span className="text-sm text-text-secondary ml-2">{person.role}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <TrajectoryBadge trajectory={person.trajectory} />
                    <span className="text-xs text-at-risk">
                      {fmtRelative(person.days_since_last_note)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recent Issues */}
      <section>
        <h2 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-3">
          Recent Issues — last 30 days
        </h2>
        {issueNotes.length > 0 ? (
          <div className="space-y-3">
            {issueNotes.map((note) => (
              <NoteCard key={note.id || note._id} note={note} showPerson />
            ))}
          </div>
        ) : (
          <p className="text-text-muted text-sm text-center py-8">No issues in the last 30 days.</p>
        )}
      </section>

      {stalePeople.length === 0 && issueNotes.length === 0 && (
        <p className="text-text-muted text-sm text-center py-8">All clear. No risks detected.</p>
      )}
    </div>
  );
}
