const store = require('./store');
const { parseNote } = require('./parse-note');

// Trajectory emoji map
const TRAJECTORY_EMOJI = {
  'Rising': '🟢',
  'Steady': '🟡',
  'Drifting': '🟠',
  'At Risk': '🔴',
  'New': '🔵',
};

/**
 * Format a date for display.
 */
function fmtDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// Cache owner user ID so we don't look it up every time
let cachedOwnerId = null;

async function getOwnerId() {
  if (!cachedOwnerId) {
    cachedOwnerId = await store.getOwnerUserId();
  }
  return cachedOwnerId;
}

/**
 * Handle /prep <name> — last 5-6 undiscussed notes for a person.
 */
async function handlePrep(args) {
  const name = args.trim();
  if (!name) {
    return { text: 'Usage: `/prep <name>`\nExample: `/prep Rohit`' };
  }

  const person = await store.matchPerson(name);
  if (!person) {
    const people = await store.getPeople();
    const names = people.map((p) => p.name).join(', ');
    return { text: `Couldn't match "${name}". Team members: ${names}` };
  }

  const notes = await store.getUndiscussedNotes(person.id);
  if (notes.length === 0) {
    return { text: `No undiscussed notes for ${person.name}. All caught up.` };
  }

  const header = `*1:1 Prep — ${person.name}*\n${person.role} | ${person.trajectory}\n`;
  const lines = notes.map((n, i) => {
    const emoji = n.note_type === 'Win' ? '✅' : n.note_type === 'Loss' ? '❌' : n.note_type === 'Feedback Area' ? '⚠️' : '📝';
    const urgencyTag = n.urgency !== 'Note Only' ? ` [${n.urgency}]` : '';
    return `${i + 1}. ${emoji} *${n.note_type}*${urgencyTag} — ${fmtDate(n.created_at)}\n   ${n.content}`;
  });

  return { text: header + '\n' + lines.join('\n\n') };
}

/**
 * Handle /floor — one-line status per person.
 */
async function handleFloor() {
  const people = await store.getPeopleWithStats();
  if (people.length === 0) {
    return { text: 'No team members found.' };
  }

  const lines = people.map((p) => {
    const emoji = TRAJECTORY_EMOJI[p.trajectory] || '⚪';
    const days = p.days_since_last_note != null ? `${p.days_since_last_note}d ago` : 'no notes';
    const attention = p.needs_attention ? ' ⏰' : '';
    return `${emoji} *${p.name}* — ${p.trajectory} | Last note: ${days}${attention}`;
  });

  return { text: '*Team Floor*\n\n' + lines.join('\n') };
}

/**
 * Handle /urgent — undiscussed notes marked Discuss This Week or Urgent.
 */
async function handleUrgent() {
  const notes = await store.getUrgentNotes();
  if (notes.length === 0) {
    return { text: 'No urgent items. All clear.' };
  }

  // Group by person
  const grouped = {};
  for (const n of notes) {
    const personName = n.people?.name || 'Unknown';
    if (!grouped[personName]) grouped[personName] = [];
    grouped[personName].push(n);
  }

  const sections = Object.entries(grouped).map(([name, personNotes]) => {
    const lines = personNotes.map((n) => {
      const emoji = n.urgency === 'Urgent' ? '🚨' : '⚡';
      return `  ${emoji} [${n.urgency}] ${n.content}`;
    });
    return `*${name}*\n${lines.join('\n')}`;
  });

  return { text: '*Urgent & This Week*\n\n' + sections.join('\n\n') };
}

/**
 * Handle /help — command list.
 */
function handleHelp() {
  return {
    text: `*Team Memory Bot*

/prep <name> — 1:1 prep notes for a person
/floor — Team overview (trajectory + staleness)
/urgent — Undiscussed urgent items
/undo — Delete the last note
/help — This message

Or just send a message like:
_"Rohit missed the Noise deck deadline again, third time. Need to discuss this week."_

I'll parse it and save it as a note.`,
  };
}

/**
 * Handle /undo — delete the most recent note.
 */
async function handleUndo() {
  const deleted = await store.deleteLastNote();
  if (!deleted) {
    return { text: 'No notes to undo.' };
  }

  const personName = deleted.people?.name || 'Unknown';
  return {
    text: `Deleted last note:\n❌ *${deleted.note_type}* for ${personName}\n_"${deleted.content}"_`,
  };
}

/**
 * Handle a natural language note (non-command message).
 */
async function handleNote(text) {
  const parsed = await parseNote(text);

  if (!parsed.person) {
    const people = await store.getPeople();
    const names = people.map((p) => p.name).join(', ');
    return {
      text: `Couldn't match a person. Did you mean: ${names}?`,
    };
  }

  const person = await store.matchPerson(parsed.person);
  if (!person) {
    const people = await store.getPeople();
    const names = people.map((p) => p.name).join(', ');
    return {
      text: `Couldn't match "${parsed.person}". Did you mean: ${names}?`,
    };
  }

  const ownerId = await getOwnerId();
  if (!ownerId) {
    return { text: 'No owner account found in Supabase. Run seed data first.' };
  }

  await store.insertNote({
    personId: person.id,
    content: parsed.content,
    noteType: parsed.noteType,
    urgency: parsed.urgency,
    source: 'Observed',
    createdBy: ownerId,
  });

  return {
    text: `✓ Noted for *${person.name}*\nType: ${parsed.noteType}\nUrgency: ${parsed.urgency}`,
  };
}

/**
 * Route an incoming message to the appropriate handler.
 * This is the single entry point called by the adapter.
 *
 * @param {{senderId: string, text: string, timestamp: number}} msg
 * @returns {Promise<{text: string}>}
 */
async function handleMessage(msg) {
  const { text } = msg;

  if (text.startsWith('/prep')) {
    return handlePrep(text.replace(/^\/prep(@\w+)?/, '').trim());
  }
  if (text.startsWith('/floor')) {
    return handleFloor();
  }
  if (text.startsWith('/urgent')) {
    return handleUrgent();
  }
  if (text.startsWith('/help') || text === '/start') {
    return handleHelp();
  }
  if (text.startsWith('/undo')) {
    return handleUndo();
  }

  // Not a command — treat as a natural language note
  return handleNote(text);
}

module.exports = { handleMessage };
