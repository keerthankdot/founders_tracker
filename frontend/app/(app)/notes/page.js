'use client';

import { useState } from 'react';
import { useQuery } from 'convex/react';
import { anyApi } from 'convex/server';
import NoteCard from '@/components/NoteCard';
import { OWNER_ID } from '@/lib/convex';

export default function NotesPage() {
  const [personFilter, setPersonFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [discussedFilter, setDiscussedFilter] = useState('all');

  // Convex reactive queries
  const notes = useQuery(anyApi.notes.listRecent, { ownerId: OWNER_ID });
  const people = useQuery(anyApi.people.list, { ownerId: OWNER_ID });

  if (notes === undefined || people === undefined) {
    return <p className="text-text-muted text-sm py-8 text-center">Loading notes...</p>;
  }

  // Apply client-side filters
  let filtered = notes;
  if (personFilter !== 'all') filtered = filtered.filter((n) => n.person_id === personFilter || n.personId === personFilter);
  if (typeFilter !== 'all') filtered = filtered.filter((n) => n.note_type === typeFilter);
  if (urgencyFilter !== 'all') filtered = filtered.filter((n) => n.urgency === urgencyFilter);
  if (discussedFilter === 'discussed') filtered = filtered.filter((n) => n.discussed);
  if (discussedFilter === 'undiscussed') filtered = filtered.filter((n) => !n.discussed);

  const selectClass = 'bg-bg border border-border-light rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:border-gold';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">All Notes</h1>
        <span className="text-sm text-text-muted">{filtered.length} of {notes.length}</span>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        <select value={personFilter} onChange={(e) => setPersonFilter(e.target.value)} className={selectClass}>
          <option value="all">All people</option>
          {people.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectClass}>
          <option value="all">All types</option>
          <option value="Win">Win</option>
          <option value="Loss">Loss</option>
          <option value="Growth Note">Growth Note</option>
          <option value="Feedback Area">Feedback Area</option>
        </select>

        <select value={urgencyFilter} onChange={(e) => setUrgencyFilter(e.target.value)} className={selectClass}>
          <option value="all">All urgency</option>
          <option value="Note Only">Note Only</option>
          <option value="Discuss Next 1:1">Next 1:1</option>
          <option value="Discuss This Week">This Week</option>
          <option value="Urgent">Urgent</option>
        </select>

        <select value={discussedFilter} onChange={(e) => setDiscussedFilter(e.target.value)} className={selectClass}>
          <option value="all">All status</option>
          <option value="undiscussed">Undiscussed</option>
          <option value="discussed">Discussed</option>
        </select>
      </div>

      {/* Notes list */}
      <div className="space-y-3">
        {filtered.map((note) => (
          <NoteCard key={note.id || note._id} note={note} showPerson />
        ))}
        {filtered.length === 0 && (
          <p className="text-text-muted text-sm text-center py-8">No notes match these filters.</p>
        )}
      </div>
    </div>
  );
}
