'use client';

import { useMutation } from 'convex/react';
import { anyApi } from 'convex/server';
import { fmtDate } from '@/lib/utils';
import NoteTypeBadge from './NoteTypeBadge';
import UrgencyBadge from './UrgencyBadge';

export default function NoteCard({ note, showPerson = false }) {
  const toggleDiscussed = useMutation(anyApi.mutations.toggleDiscussed);

  async function handleToggle() {
    await toggleDiscussed({ noteId: note._id || note.id });
  }

  return (
    <div className="border border-border rounded-lg p-4 bg-bg-card hover:bg-bg-hover transition-colors">
      <div className="flex items-start gap-3">
        {/* Discussed checkbox */}
        <button
          onClick={handleToggle}
          className="mt-0.5 flex-shrink-0 w-5 h-5 rounded border border-border-light flex items-center justify-center hover:border-gold transition-colors"
          style={note.discussed ? { backgroundColor: 'var(--color-gold)', borderColor: 'var(--color-gold)' } : {}}
          title={note.discussed ? 'Mark undiscussed' : 'Mark discussed'}
        >
          {note.discussed && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <NoteTypeBadge type={note.note_type || note.noteType} />
            <UrgencyBadge urgency={note.urgency} />
            {showPerson && note.people?.name && (
              <span className="text-xs text-text-secondary">{note.people.name}</span>
            )}
            <span className="text-xs text-text-muted ml-auto">{fmtDate(note.created_at)}</span>
          </div>

          {/* Content */}
          <p className={`text-sm leading-relaxed ${note.discussed ? 'text-text-muted line-through' : 'text-text'}`}>
            {note.content}
          </p>

          {/* Context */}
          {note.context && (
            <p className="text-xs text-text-muted mt-2">Context: {note.context}</p>
          )}
        </div>
      </div>
    </div>
  );
}
