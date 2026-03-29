/**
 * WhatsApp Cloud API Adapter — STUBBED for production migration.
 *
 * Implements the same interface as telegram.js:
 *   - start(onMessage)
 *   - sendReply(senderId, reply)
 *   - stop()
 *
 * To activate: set ACTIVE_ADAPTER=whatsapp in env, fill in WhatsApp-specific
 * env vars (META_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WEBHOOK_VERIFY_TOKEN),
 * and implement the TODOs below.
 *
 * Estimated migration effort: half a day.
 */

function start(onMessage) {
  // TODO: Set up Express route for WhatsApp webhook
  // POST /webhook — receive incoming messages
  // GET /webhook — webhook verification (Meta challenge)
  //
  // Normalize incoming webhook payload to:
  //   { senderId: phone_number, text: message_text, timestamp: unix_ms }
  //
  // Access control: check senderId against ALLOWED_SENDER_ID (phone number)

  console.log('WhatsApp adapter is stubbed. Set ACTIVE_ADAPTER=telegram for now.');
}

async function sendReply(senderId, reply) {
  // TODO: POST to https://graph.facebook.com/v21.0/{phone_number_id}/messages
  // with the reply text as a WhatsApp text message.

  console.log(`[WhatsApp stub] Would send to ${senderId}: ${reply.text}`);
}

function stop() {
  // TODO: Close webhook server if running
}

module.exports = { start, sendReply, stop };
