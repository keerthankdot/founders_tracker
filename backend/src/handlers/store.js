const config = require('../config');

// Load the active database adapter
const adapters = {
  convex: () => require('../db/convex'),
  supabase: () => require('../db/supabase'),
};

const adapterLoader = adapters[config.activeDb];
if (!adapterLoader) {
  console.error(`Unknown database adapter: ${config.activeDb}. Use "convex" or "supabase".`);
  process.exit(1);
}

const db = adapterLoader();

// Re-export the adapter's methods. store.js is the public API for handlers.
// It NEVER imports convex or supabase modules directly.

module.exports = {
  getPeople: () => db.getPeople(),
  getPeopleWithStats: () => db.getPeopleWithStats(),
  matchPerson: (name) => db.matchPerson(name),
  getUndiscussedNotes: (personId, limit) => db.getUndiscussedNotes(personId, limit),
  getUrgentNotes: () => db.getUrgentNotes(),
  insertNote: (data) => db.insertNote(data),
  deleteLastNote: () => db.deleteLastNote(),
  getOwnerUserId: () => db.getOwnerUserId(),
};
