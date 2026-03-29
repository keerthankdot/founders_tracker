const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');
const store = require('./store');

const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });

/**
 * Build the system prompt with the current list of team member names.
 */
function buildSystemPrompt(peopleNames) {
  return `You are a note parser for a private team intelligence system. A founder sends you natural language observations about their team members. Your job is to extract structured data from each message.

Team members: ${peopleNames.join(', ')}

Extract these fields from the message:

1. **person** — The team member's name. Match against the team members list above. Use first name if unambiguous. If no person is mentioned or you can't match, set to null.

2. **content** — The core observation, cleaned up for storage. Keep it specific and factual. Remove filler words but preserve all details (names, dates, projects, outcomes). Do NOT summarize aggressively — keep the founder's voice.

3. **note_type** — One of exactly these values:
   - "Win" — A positive achievement, success, or milestone
   - "Loss" — A missed deadline, error, failure, or negative outcome
   - "Growth Note" — A neutral observation about development, learning, or potential
   - "Feedback Area" — A behavioral pattern or skill gap that needs addressing

4. **urgency** — One of exactly these values:
   - "Note Only" — Just recording, no action needed (DEFAULT if unclear)
   - "Discuss Next 1:1" — Bring up in the next scheduled conversation
   - "Discuss This Week" — Needs attention this week
   - "Urgent" — Needs immediate attention

Respond with ONLY valid JSON, no markdown, no explanation:
{"person": "Full Name" | null, "content": "...", "note_type": "...", "urgency": "..."}

Rules:
- Default urgency to "Note Only" if the message doesn't signal time pressure
- Look for urgency signals: "need to discuss", "this week", "urgent", "ASAP", "before the 1:1" → map to appropriate level
- If the message uses the structured format "Person / Type / Content", parse accordingly
- If you can't determine note_type, default to "Growth Note"
- Always return the full name from the team members list, not the partial name from the message`;
}

/**
 * Parse a natural language message into a structured note using Claude Haiku.
 *
 * @param {string} text — The raw message from the founder
 * @returns {Promise<{person: string|null, content: string, noteType: string, urgency: string}>}
 */
async function parseNote(text) {
  const people = await store.getPeople();
  const peopleNames = people.map((p) => p.name);

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: buildSystemPrompt(peopleNames),
    messages: [{ role: 'user', content: text }],
  });

  const raw = response.content[0].text.trim();

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // If Haiku returns markdown-wrapped JSON, try to extract it
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error(`Failed to parse Claude response: ${raw}`);
    }
  }

  return {
    person: parsed.person || null,
    content: parsed.content,
    noteType: parsed.note_type || 'Growth Note',
    urgency: parsed.urgency || 'Note Only',
  };
}

module.exports = { parseNote };
