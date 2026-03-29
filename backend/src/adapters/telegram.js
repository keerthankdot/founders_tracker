const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');

let bot = null;

/**
 * Start the Telegram adapter in polling mode.
 * @param {(msg: {senderId: string, text: string, timestamp: number}) => Promise<{text: string}>} onMessage
 */
function start(onMessage) {
  bot = new TelegramBot(config.telegramBotToken, { polling: true });

  bot.on('message', async (msg) => {
    // Normalize to adapter interface
    const senderId = String(msg.from.id);
    const text = msg.text;
    const timestamp = msg.date * 1000; // Telegram sends seconds, we use ms

    // Ignore messages without text (stickers, photos, etc.)
    if (!text) return;

    // Access control: silently ignore non-whitelisted senders
    if (senderId !== config.allowedSenderId) return;

    try {
      const reply = await onMessage({ senderId, text, timestamp });
      if (reply && reply.text) {
        await sendReply(msg.chat.id, reply);
      }
    } catch (err) {
      console.error('Error handling message:', err);
      await sendReply(msg.chat.id, { text: 'Something went wrong. Try again.' });
    }
  });

  bot.on('polling_error', (err) => {
    console.error('Telegram polling error:', err.message);
  });

  console.log('Telegram adapter started (polling mode)');
}

/**
 * Send a reply back to a Telegram chat.
 * @param {string|number} chatId
 * @param {{text: string}} reply
 */
async function sendReply(chatId, reply) {
  if (!bot) return;
  await bot.sendMessage(chatId, reply.text, { parse_mode: 'Markdown' });
}

function stop() {
  if (bot) {
    bot.stopPolling();
    console.log('Telegram adapter stopped');
  }
}

module.exports = { start, sendReply, stop };
