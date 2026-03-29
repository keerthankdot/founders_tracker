require('dotenv/config');

const express = require('express');
const config = require('./config');
const { handleMessage } = require('./handlers/commands');

// Load the active adapter
const adapters = {
  telegram: () => require('./adapters/telegram'),
  whatsapp: () => require('./adapters/whatsapp'),
};

const adapterLoader = adapters[config.activeAdapter];
if (!adapterLoader) {
  console.error(`Unknown adapter: ${config.activeAdapter}. Use "telegram" or "whatsapp".`);
  process.exit(1);
}

const adapter = adapterLoader();

// Health check server (Railway needs a port to bind)
const app = express();

app.get('/', (req, res) => {
  res.json({ status: 'ok', adapter: config.activeAdapter, uptime: process.uptime() });
});

app.listen(config.port, () => {
  console.log(`Health check server on port ${config.port}`);
});

// Start the messaging adapter
adapter.start(handleMessage);

// Graceful shutdown
function shutdown() {
  console.log('Shutting down...');
  adapter.stop();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
