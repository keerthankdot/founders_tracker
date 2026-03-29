const { ConvexHttpClient } = require('convex/browser');
const { anyApi } = require('convex/server');
const config = require('../config');

let client = null;

function getClient() {
  if (!client) {
    client = new ConvexHttpClient(config.convexUrl);
  }
  return client;
}

// The demo owner ID must match what's used in the seed script
const OWNER_ID = 'demo-owner';

/**
 * Get all people for the owner.
 */
async function getPeople() {
  const c = getClient();
  const people = await c.query(anyApi.people.list, { ownerId: OWNER_ID });
  return people.map((p) => ({
    id: p._id,
    name: p.name,
    role: p.role,
    department: p.department,
    trajectory: p.trajectory,
  }));
}

/**
 * Get people with computed stats.
 */
async function getPeopleWithStats() {
  const c = getClient();
  return await c.query(anyApi.people.getWithStats, { ownerId: OWNER_ID });
}

/**
 * Fuzzy match a person by name.
 */
async function matchPerson(name) {
  const c = getClient();
  return await c.query(anyApi.people.matchByName, { ownerId: OWNER_ID, name });
}

/**
 * Get undiscussed notes for a person.
 */
async function getUndiscussedNotes(personId, limit = 6) {
  const c = getClient();
  return await c.query(anyApi.notes.listUndiscussed, { personId, limit });
}

/**
 * Get urgent undiscussed notes across all people.
 */
async function getUrgentNotes() {
  const c = getClient();
  return await c.query(anyApi.notes.listUrgent, { ownerId: OWNER_ID });
}

/**
 * Insert a new note.
 */
async function insertNote({ personId, content, noteType, urgency, context, source }) {
  const c = getClient();
  const id = await c.mutation(anyApi.mutations.insertNote, {
    personId,
    content,
    noteType,
    urgency: urgency || 'Note Only',
    context: context || undefined,
    source: source || 'Observed',
    ownerId: OWNER_ID,
  });
  return { id };
}

/**
 * Delete the most recent note.
 */
async function deleteLastNote() {
  const c = getClient();
  return await c.mutation(anyApi.mutations.deleteLastNote, { ownerId: OWNER_ID });
}

/**
 * Get the owner user ID. For Convex demo, this is the hardcoded string.
 */
async function getOwnerUserId() {
  return OWNER_ID;
}

module.exports = {
  getPeople,
  getPeopleWithStats,
  matchPerson,
  getUndiscussedNotes,
  getUrgentNotes,
  insertNote,
  deleteLastNote,
  getOwnerUserId,
};
