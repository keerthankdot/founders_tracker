const config = {
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  allowedSenderId: process.env.ALLOWED_SENDER_ID,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  activeAdapter: process.env.ACTIVE_ADAPTER || 'telegram',
  activeDb: process.env.ACTIVE_DB || 'convex',
  port: parseInt(process.env.PORT, 10) || 3000,

  // Convex (demo)
  convexUrl: process.env.CONVEX_URL,

  // Supabase (production — stubbed for now)
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
};

// Validate required vars at startup
const required = ['telegramBotToken', 'allowedSenderId', 'anthropicApiKey'];

// Add db-specific required vars
if (config.activeDb === 'convex') {
  required.push('convexUrl');
} else if (config.activeDb === 'supabase') {
  required.push('supabaseUrl', 'supabaseServiceRoleKey');
}

for (const key of required) {
  if (!config[key]) {
    console.error(`Missing required env var for config.${key}`);
    process.exit(1);
  }
}

module.exports = config;
