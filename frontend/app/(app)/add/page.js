'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { anyApi } from 'convex/server';
import { OWNER_ID } from '@/lib/convex';

export default function AddNotePage() {
  const [personId, setPersonId] = useState('');
  const [content, setContent] = useState('');
  const [noteType, setNoteType] = useState('Growth Note');
  const [urgency, setUrgency] = useState('Note Only');
  const [context, setContext] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const router = useRouter();
  const people = useQuery(anyApi.people.list, { ownerId: OWNER_ID });
  const insertNote = useMutation(anyApi.mutations.insertNote);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await insertNote({
        personId,
        content,
        noteType,
        urgency,
        context: context || undefined,
        source: 'Observed',
        ownerId: OWNER_ID,
      });
      router.push(`/person/${personId}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  const inputClass = 'w-full bg-bg border border-border-light rounded-lg px-3 py-2.5 text-sm text-text focus:outline-none focus:border-gold transition-colors';
  const labelClass = 'block text-sm text-text-secondary mb-1.5';

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-xl font-semibold mb-6">Add Note</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Person */}
        <div>
          <label className={labelClass}>Person *</label>
          <select value={personId} onChange={(e) => setPersonId(e.target.value)} required className={inputClass}>
            <option value="" disabled>Select person</option>
            {(people || []).map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Content */}
        <div>
          <label className={labelClass}>What happened? *</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={4}
            placeholder="Be specific: names, dates, projects, outcomes..."
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Type + Urgency row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Type</label>
            <select value={noteType} onChange={(e) => setNoteType(e.target.value)} className={inputClass}>
              <option value="Growth Note">Growth Note</option>
              <option value="Win">Win</option>
              <option value="Loss">Loss</option>
              <option value="Feedback Area">Feedback Area</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Urgency</label>
            <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className={inputClass}>
              <option value="Note Only">Note Only</option>
              <option value="Discuss Next 1:1">Discuss Next 1:1</option>
              <option value="Discuss This Week">Discuss This Week</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Context */}
        <div>
          <label className={labelClass}>Context (optional)</label>
          <input
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Client call, standup, direct observation..."
            className={inputClass}
          />
        </div>

        {error && <p className="text-xs text-at-risk">{error}</p>}

        <button
          type="submit"
          disabled={submitting || !personId || !content}
          className="w-full px-4 py-3 rounded-lg bg-gold text-bg font-medium text-sm hover:bg-gold-dim transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save note'}
        </button>
      </form>

      <p className="text-xs text-text-muted text-center mt-6">
        Tip: The Telegram bot is faster. This form is the backup.
      </p>
    </div>
  );
}
