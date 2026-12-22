
import { Telegraf } from 'telegraf';
import { config } from './config.js';
import { getState } from './state.js';
import {
  connectWhatsApp,
  handleWhatsAppMessages
} from './whatsapp.js';

let waSocket = null;

export function setWhatsAppSocket(socket) {
  waSocket = socket;
}

const bot = new Telegraf(config.token);

const authorized = (ctx) =>
  String(ctx.from?.id) === config.telegramOwnerId;

bot.use(async (ctx, next) => {
  if (!authorized(ctx)) {
    return ctx.reply('⛔ Access denied. Owner only.');
  }
  return next();
});

bot.start(async (ctx) => {
  try {
    await ctx.replyWithPhoto(
      { source: 'assets/xmahi-baby.webp' },
      {
        caption:
`👑 ${config.name}

POWERED BY MAHI

Welcome, Owner!
Use /menu to see controls.`
      }
    );
  } catch {
    await ctx.reply(`👑 ${config.name}\nPOWERED BY MAHI\nUse /menu`);
  }
});

bot.command('menu', (ctx) => ctx.reply(
`👑 XMAHI BABY CONTROL PANEL

/pair 8801XXXXXXXXX
/connect
/status
/send 8801XXXXXXXXX | message
/disconnect
/help`
));

bot.command('help', (ctx) =>
  ctx.reply('Commands: /pair, /connect, /status, /send, /disconnect, /menu')
);

bot.command('pair', async (ctx) => {
  const phone = ctx.message.text.split(/\s+/)[1];

  if (!phone) {
    return ctx.reply('ব্যবহার: /pair 8801XXXXXXXXX');
  }

  try {
    const result = await connectWhatsApp(phone);
    await ctx.reply(result.message);
    handleWhatsAppMessages();
  } catch (error) {
    await ctx.reply(`Pairing error: ${error.message}`);
  }
});

bot.command('connect', async (ctx) => {
  try {
    const result = await connectWhatsApp();
    await ctx.reply(result.message);
    handleWhatsAppMessages();
  } catch (error) {
    await ctx.reply(`Connection error: ${error.message}`);
  }
});

bot.command('status', (ctx) => {
  const state = getState();

  return ctx.reply(
    `WhatsApp: ${state.connected ? '🟢 Connected' : '🔴 Disconnected'}\n` +
    `Uptime: ${Math.floor(process.uptime())} seconds`
  );
});

bot.command('send', async (ctx) => {
  if (!waSocket) {
    return ctx.reply('WhatsApp is not connected.');
  }

  const raw = ctx.message.text.replace(/^\/send\s*/i, '');
  const [number, ...message] = raw.split('|');
  const phone = (number || '').replace(/\D/g, '');
  const text = message.join('|').trim();

  if (!phone || !text) {
    return ctx.reply(
      'ব্যবহার: /send 8801XXXXXXXXX | আপনার মেসেজ'
    );
  }

  try {
    await waSocket.sendMessage(
      `${phone}@s.whatsapp.net`,
      { text }
    );
    return ctx.reply('✅ Message sent.');
  } catch (error) {
    return ctx.reply(`Send failed: ${error.message}`);
  }
});

bot.command('disconnect', async (ctx) => {
  if (waSocket) {
    await waSocket.end(undefined);
    waSocket = null;
  }

  return ctx.reply(
    'WhatsApp socket stopped. Saved session remains on server.'
  );
});

export async function startTelegram() {
  await bot.launch();
  console.log('✅ Telegram control bot started.');

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
