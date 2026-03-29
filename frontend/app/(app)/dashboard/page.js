'use client';

import { useState } from 'react';
import { useQuery } from 'convex/react';
import { anyApi } from 'convex/server';
import PersonCard from '@/components/PersonCard';
import { TRAJECTORY_ORDER } from '@/lib/utils';
import { OWNER_ID } from '@/lib/convex';

const FILTERS = ['All', 'Attention Needed', 'By Name A-Z'];

export default function DashboardPage() {
  const [filter, setFilter] = useState('All');

  // Convex reactive query — auto-updates when notes arrive via bot
  const people = useQuery(anyApi.people.getWithStats, { ownerId: OWNER_ID });

  if (people === undefined) {
    return <p className="text-text-muted text-sm py-8 text-center">Loading team...</p>;
  }

  // Apply filters
  let filtered = [...people];
  if (filter === 'Attention Needed') {
    filtered = filtered.filter(
      (p) => p.needs_attention || p.trajectory === 'At Risk' || p.trajectory === 'Drifting'
    );
  }
  if (filter === 'By Name A-Z') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Group by trajectory (in deliberate order)
  function groupedPeople() {
    if (filter === 'By Name A-Z') return [{ group: null, people: filtered }];

    const groups = [];
    for (const trajectory of TRAJECTORY_ORDER) {
      const inGroup = filtered.filter((p) => p.trajectory === trajectory);
      if (inGroup.length > 0) groups.push({ group: trajectory, people: inGroup });
    }
    return groups;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Team Floor</h1>
        <span className="text-sm text-text-muted">{people.length} people</span>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f
                ? 'bg-gold text-bg'
                : 'bg-bg-card border border-border text-text-secondary hover:text-text'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* People cards grouped by trajectory */}
      {groupedPeople().map(({ group, people: groupPeople }) => (
        <div key={group || 'all'} className="mb-8">
          {group && (
            <h2 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-3">
              {group}
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {groupPeople.map((person) => (
              <PersonCard key={person.id || person._id} person={person} />
            ))}
          </div>
        </div>
      ))}

      {filtered.length === 0 && (
        <p className="text-text-muted text-sm text-center py-8">No team members match this filter.</p>
      )}
    </div>
  );
}
