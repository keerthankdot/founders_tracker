/**
 * Adapter Interface — the contract between messaging platforms and handlers.
 *
 * Adapters normalize incoming messages to:
 *   { senderId: string, text: string, timestamp: number }
 *
 * Handlers return:
 *   { text: string }
 *
 * Every adapter must implement:
 *   - start(onMessage)  — begin listening. Calls onMessage(normalizedMsg) for each incoming message.
 *   - sendReply(senderId, reply) — send a { text } reply back to the sender.
 *   - stop()             — graceful shutdown.
 */

/**
 * @typedef {Object} NormalizedMessage
 * @property {string} senderId
 * @property {string} text
 * @property {number} timestamp - Unix ms
 */

/**
 * @typedef {Object} Reply
 * @property {string} text
 */

/**
 * @typedef {Object} Adapter
 * @property {(onMessage: (msg: NormalizedMessage) => Promise<Reply>) => void} start
 * @property {(senderId: string, reply: Reply) => Promise<void>} sendReply
 * @property {() => void} stop
 */

module.exports = {};
