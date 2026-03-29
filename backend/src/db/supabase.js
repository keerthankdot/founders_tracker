/**
 * Supabase Database Adapter — STUBBED for production migration.
 *
 * Implements the same interface as convex.js.
 * To activate: set ACTIVE_DB=supabase in env, fill in Supabase env vars,
 * and implement the TODOs below.
 *
 * The existing supabase/schema.sql has the full schema ready to go.
 * Estimated migration effort: half a day.
 */

function stub(method) {
  return async function (...args) {
    console.log(`[Supabase stub] ${method}() called with:`, args);
    throw new Error(`Supabase adapter not implemented. Method: ${method}`);
  };
}

module.exports = {
  getPeople: stub('getPeople'),
  getPeopleWithStats: stub('getPeopleWithStats'),
  matchPerson: stub('matchPerson'),
  getUndiscussedNotes: stub('getUndiscussedNotes'),
  getUrgentNotes: stub('getUrgentNotes'),
  insertNote: stub('insertNote'),
  deleteLastNote: stub('deleteLastNote'),
  getOwnerUserId: stub('getOwnerUserId'),
};
