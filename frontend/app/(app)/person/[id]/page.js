'use client';

import { useState, use } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { anyApi } from 'convex/server';
import TrajectoryBadge from '@/components/TrajectoryBadge';
import NoteCard from '@/components/NoteCard';
import { fmtDate, fmtRelative, TRAJECTORY_ORDER } from '@/lib/utils';
import { OWNER_ID } from '@/lib/convex';

const TABS = [
  { key: 'undiscussed', label: 'Undiscussed' },
  { key: 'all',         label: 'All Notes' },
  { key: 'wins',        label: 'Wins' },
  { key: 'issues',      label: 'Issues' },
];

export default function PersonPage({ params }) {
  const { id } = use(params);
  const [tab, setTab] = useState('undiscussed');

  // Convex reactive queries — auto-update when data changes
  const person = useQuery(anyApi.people.get, { id });
  const notes = useQuery(anyApi.notes.listByPerson, { personId: id });
  const peopleWithStats = useQuery(anyApi.people.getWithStats, { ownerId: OWNER_ID });

  const updateTrajectory = useMutation(anyApi.mutations.updateTrajectory);

  // Get this person's stats from the stats query
  const stats = peopleWithStats?.find((p) => (p.id || p._id) === id);

  if (person === undefined || notes === undefined) {
    return <p className="text-text-muted text-sm py-8 text-center">Loading...</p>;
  }

  if (!person) {
    return <p className="text-text-muted text-sm py-8 text-center">Person not found.</p>;
  }

  // Filter notes by tab
  let filtered = notes;
  if (tab === 'undiscussed') filtered = notes.filter((n) => !n.discussed);
  if (tab === 'wins') filtered = notes.filter((n) => n.note_type === 'Win');
  if (tab === 'issues') filtered = notes.filter((n) => n.note_type === 'Loss' || n.note_type === 'Feedback Area');

  async function handleTrajectoryChange(newTrajectory) {
    await updateTrajectory({ personId: id, trajectory: newTrajectory });
  }

  return (
    <div>
      {/* Person header */}
      <div className="border border-border rounded-xl p-5 bg-bg-card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{person.name}</h1>
            <p className="text-sm text-text-secondary mt-0.5">{person.role}</p>
            {person.department && (
              <p className="text-xs text-text-muted mt-1">{person.department}</p>
            )}
          </div>

          {/* Trajectory selector */}
          <div className="flex items-center gap-2">
            <select
              value={person.trajectory}
              onChange={(e) => handleTrajectoryChange(e.target.value)}
              className="bg-bg border border-border-light rounded-lg px-3 py-1.5 text-sm text-text focus:outline-none focus:border-gold cursor-pointer"
            >
              {TRAJECTORY_ORDER.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-border text-sm">
          <div>
            <span className="text-text-muted">Notes: </span>
            <span className="text-text font-medium">{stats?.notes_count ?? notes.length}</span>
          </div>
          <div>
            <span className="text-text-muted">Last note: </span>
            <span className="text-text font-medium">{fmtRelative(stats?.days_since_last_note)}</span>
          </div>
          {person.startDate && (
            <div>
              <span className="text-text-muted">Joined: </span>
              <span className="text-text font-medium">{fmtDate(person.startDate)}</span>
            </div>
          )}
          <div className="ml-auto">
            <TrajectoryBadge trajectory={person.trajectory} size="lg" />
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-gold text-gold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            {t.label}
            {t.key === 'undiscussed' && (
              <span className="ml-1.5 text-xs opacity-60">
                ({notes.filter((n) => !n.discussed).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notes timeline */}
      <div className="space-y-3">
        {filtered.map((note) => (
          <NoteCard key={note.id || note._id} note={note} />
        ))}
        {filtered.length === 0 && (
          <p className="text-text-muted text-sm text-center py-8">
            {tab === 'undiscussed' ? 'All caught up. No undiscussed notes.' : 'No notes match this filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
