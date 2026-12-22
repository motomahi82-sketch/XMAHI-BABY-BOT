import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from './config.js';
import { commands } from './commands/registry.js';
import { patchState } from './state.js';
import { setWhatsAppSocket } from './telegram.js';

let socket;
let connecting = false;

export function getWhatsAppSocket() { return socket; }
export async function connectWhatsApp(phoneNumber) {
  if (connecting) return { ok: false, message: 'Connection is already starting.' };
  connecting = true;
  try {
    const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
    socket = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      browser: ['XMAHI BABY', 'Chrome', '1.0.0'],
      markOnlineOnConnect: false
    });
    setWhatsAppSocket(socket);
    socket.ev.on('creds.update', saveCreds);
    socket.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      if (connection === 'open') {
        patchState({ connected: true, connectedAt: Date.now() });
        console.log('✅ WhatsApp connected.');
      }
      if (connection === 'close') {
        patchState({ connected: false });
        const code = lastDisconnect?.error?.output?.statusCode;
        if (code !== DisconnectReason.loggedOut) {
          console.log('WhatsApp disconnected; reconnecting...');
          setTimeout(() => connectWhatsApp().catch(console.error), 4000);
        } else {
          console.log('WhatsApp logged out. Remove auth_info only if you want to pair again.');
        }
      }
    });

    if (phoneNumber && !state.creds.registered) {
      const code = await socket.requestPairingCode(phoneNumber.replace(/\D/g, ''));
      return { ok: true, message: `WhatsApp pairing code: ${code}` };
    }
    return { ok: true, message: 'WhatsApp connection is starting. Check /status shortly.' };
  } catch (error) {
    connecting = false;
    throw error;
  } finally {
    setTimeout(() => { connecting = false; }, 3000);
  }
}

const handledSockets = new WeakSet();
export async function handleWhatsAppMessages() {
  if (!socket || handledSockets.has(socket)) return;
  handledSockets.add(socket);
  socket.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;
      const chat = msg.key.remoteJid;
      const senderJid = msg.key.participant || chat;
      const sender = senderJid.split('@')[0].replace(/\D/g, '');
      const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
      if (!text.startsWith(config.prefix)) continue;
      const [name, ...args] = text.slice(config.prefix.length).trim().split(/\\s+/);
      const cmd = commands.get((name || '').toLowerCase());
      if (!cmd) continue;
      try {
        const isAdmin = async (jid, user) => {
          if (!jid.endsWith('@g.us')) return false;
          const meta = await socket.groupMetadata(jid);
          const p = meta.participants.find(x => x.id === user);
          return Boolean(p?.admin);
        };
        await cmd.handler({ sock: socket, msg, args, sender, isAdmin });
      } catch (err) {
        console.error(`Command ${name} failed:`, err);
        await socket.sendMessage(chat, { text: '❌ Command failed. Check bot logs and permissions.' });
      }
    }
  });
}
