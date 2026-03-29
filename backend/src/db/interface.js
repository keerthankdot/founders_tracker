/**
 * Database Adapter Interface — the contract between store.js and database platforms.
 *
 * Every adapter must implement these methods. store.js calls these methods
 * and NEVER imports Convex or Supabase modules directly.
 *
 * @typedef {Object} Person
 * @property {string} id
 * @property {string} name
 * @property {string} [role]
 * @property {string} [department]
 * @property {string} [trajectory]
 *
 * @typedef {Object} PersonWithStats
 * @property {string} id
 * @property {string} name
 * @property {string} [role]
 * @property {string} [department]
 * @property {string} trajectory
 * @property {number} notes_count
 * @property {string|null} last_note_date
 * @property {number|null} days_since_last_note
 * @property {boolean} needs_attention
 *
 * @typedef {Object} Note
 * @property {string} id
 * @property {string} person_id
 * @property {string} content
 * @property {string} note_type
 * @property {string} urgency
 * @property {string} [context]
 * @property {string} [source]
 * @property {boolean} discussed
 * @property {string} [discussed_date]
 * @property {string} created_at
 *
 * @typedef {Object} DbAdapter
 * @property {() => Promise<Person[]>} getPeople
 * @property {() => Promise<PersonWithStats[]>} getPeopleWithStats
 * @property {(name: string) => Promise<Person|null>} matchPerson
 * @property {(personId: string, limit?: number) => Promise<Note[]>} getUndiscussedNotes
 * @property {() => Promise<Note[]>} getUrgentNotes
 * @property {(data: {personId: string, content: string, noteType: string, urgency?: string, context?: string, source?: string}) => Promise<Note>} insertNote
 * @property {() => Promise<{id: string, content: string, note_type: string, people: {name: string}}|null>} deleteLastNote
 * @property {() => Promise<string|null>} getOwnerUserId
 */

module.exports = {};
