import 'dotenv/config';

const required = ['BOT_TOKEN', 'OWNER_NUMBER', 'TELEGRAM_OWNER_ID'];
for (const key of required) {
  if (!process.env[key] || process.env[key].startsWith('PASTE_')) {
    console.error(`Missing ${key}. Copy .env.example to .env and configure it.`);
    process.exit(1);
  }
}

export const config = {
  token: process.env.BOT_TOKEN,
  ownerNumber: process.env.OWNER_NUMBER.replace(/\D/g, ''),
  telegramOwnerId: String(process.env.TELEGRAM_OWNER_ID),
  prefix: process.env.PREFIX || '/',
  language: process.env.LANGUAGE || 'both',
  name: process.env.BOT_NAME || '乂𝐗𝐌𝐀𝐇𝐈 𝐁𝐀𝐁𝐘♡',
  authDir: 'auth_info'
};
