
import { config } from '../config.js';
import { getState } from '../state.js';

export const commands = new Map();

export function command(name, description, handler, options = {}) {
  commands.set(name, { name, description, handler, ...options });
}

const isGroup = (msg) => msg.key.remoteJid.endsWith('@g.us');

command('menu', 'Show command menu', async ({ sock, msg }) => {
  const list = [...commands.values()]
    .map(c => `${config.prefix}${c.name} — ${c.description}`)
    .join('\n');

  return sock.sendMessage(msg.key.remoteJid, {
    text: `👑 ${config.name}\nPOWERED BY MAHI\n\n${list}`
  });
});

command('help', 'Show help menu', async (ctx) =>
  commands.get('menu').handler(ctx)
);

command('ping', 'Check bot response', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: '🏓 Pong! XMAHI BABY is online.'
  })
);

command('alive', 'Check bot status', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: `✅ ${config.name} is alive!`
  })
);

command('owner', 'Show owner contact', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: `👑 Owner: ${config.ownerNumber}`
  })
);

command('status', 'Show connection status', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: `WhatsApp: ${getState().connected ? 'Connected' : 'Disconnected'}\nUptime: ${Math.floor(process.uptime())} seconds`
  })
);

command('time', 'Show Bangladesh time', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Dhaka'
    })
  })
);

command('echo', 'Repeat your text', async ({ sock, msg, args }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: args.join(' ') || 'কিছু লিখুন।'
  })
);

command('jid', 'Show chat ID', async ({ sock, msg }) =>
  sock.sendMessage(msg.key.remoteJid, {
    text: msg.key.remoteJid
  })
);

command('groupinfo', 'Show group information', async ({ sock, msg }) => {
  if (!isGroup(msg)) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'শুধু গ্রুপে ব্যবহার করুন।'
    });
  }

  const group = await sock.groupMetadata(msg.key.remoteJid);

  return sock.sendMessage(msg.key.remoteJid, {
    text: `👥 ${group.subject}\nMembers: ${group.participants.length}`
  });
});

command('admins', 'List group admins', async ({ sock, msg }) => {
  if (!isGroup(msg)) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'শুধু গ্রুপে ব্যবহার করুন।'
    });
  }

  const group = await sock.groupMetadata(msg.key.remoteJid);
  const admins = group.participants.filter(p => p.admin);

  const mentions = admins.map(p => p.id);
  const text = admins.map(p => `@${p.id.split('@')[0]}`).join('\n');

  return sock.sendMessage(msg.key.remoteJid, {
    text: `👑 Group Admins:\n${text || 'None'}`,
    mentions
  });
});

command('tagall', 'Mention all group members', async ({ sock, msg }) => {
  if (!isGroup(msg)) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'শুধু গ্রুপে ব্যবহার করুন।'
    });
  }

  const group = await sock.groupMetadata(msg.key.remoteJid);
  const mentions = group.participants.map(p => p.id);

  return sock.sendMessage(msg.key.remoteJid, {
    text: `📢 Attention everyone\n${mentions.map(x => `@${x.split('@')[0]}`).join(' ')}`,
    mentions
  });
});

async function requireBotAdmin(sock, jid) {
  const group = await sock.groupMetadata(jid);
  const botId = sock.user.id.split(':')[0].split('@')[0];

  const botMember = group.participants.find(
    p => p.id.split(':')[0].split('@')[0] === botId
  );

  return Boolean(botMember?.admin);
}

command('kick', 'Remove member: /kick 8801...', async ({ sock, msg, args }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  const number = (args[0] || '').replace(/\D/g, '');

  if (!number) {
    return sock.sendMessage(jid, {
      text: 'ব্যবহার: /kick 8801XXXXXXXXX'
    });
  }

  return sock.groupParticipantsUpdate(
    jid, [`${number}@s.whatsapp.net`], 'remove'
  );
}, { admin: true });

command('promote', 'Promote member: /promote 8801...', async ({ sock, msg, args }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  const number = (args[0] || '').replace(/\D/g, '');

  if (!number) {
    return sock.sendMessage(jid, {
      text: 'ব্যবহার: /promote 8801XXXXXXXXX'
    });
  }

  return sock.groupParticipantsUpdate(
    jid, [`${number}@s.whatsapp.net`], 'promote'
  );
}, { admin: true });

command('demote', 'Demote member: /demote 8801...', async ({ sock, msg, args }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  const number = (args[0] || '').replace(/\D/g, '');

  if (!number) {
    return sock.sendMessage(jid, {
      text: 'ব্যবহার: /demote 8801XXXXXXXXX'
    });
  }

  return sock.groupParticipantsUpdate(
    jid, [`${number}@s.whatsapp.net`], 'demote'
  );
}, { admin: true });

command('mute', 'Only admins can send messages', async ({ sock, msg }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  return sock.groupSettingUpdate(jid, 'announcement');
}, { admin: true });

command('unmute', 'Allow all members to send messages', async ({ sock, msg }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  return sock.groupSettingUpdate(jid, 'not_announcement');
}, { admin: true });

command('lock', 'Lock group information', async ({ sock, msg }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  return sock.groupSettingUpdate(jid, 'locked');
}, { admin: true });

command('unlock', 'Unlock group information', async ({ sock, msg }) => {
  const jid = msg.key.remoteJid;

  if (!isGroup(msg)) {
    return sock.sendMessage(jid, { text: 'শুধু গ্রুপে ব্যবহার করুন।' });
  }

  if (!(await requireBotAdmin(sock, jid))) {
    return sock.sendMessage(jid, { text: 'Bot must be a group admin.' });
  }

  return sock.groupSettingUpdate(jid, 'unlocked');
}, { admin: true });

command('warn', 'Warn a mentioned member', async ({ sock, msg }) => {
  const mentions =
    msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

  if (!mentions.length) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'কাউকে mention করে /warn লিখুন।'
    });
  }

  return sock.sendMessage(msg.key.remoteJid, {
    text: `⚠️ Warning: ${mentions.map(x => `@${x.split('@')[0]}`).join(', ')}`,
    mentions
  });
}, { admin: true });

command('delete', 'Delete a replied message', async ({ sock, msg }) => {
  const context = msg.message?.extendedTextMessage?.contextInfo;

  if (!context?.stanzaId) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'মেসেজে reply করে /delete দিন।'
    });
  }

  return sock.sendMessage(msg.key.remoteJid, {
    delete: {
      remoteJid: msg.key.remoteJid,
      fromMe: false,
      id: context.stanzaId,
      participant: context.participant
    }
  });
}, { admin: true });

command('setname', 'Change bot profile name', async ({ sock, msg, args, sender }) => {
  if (sender !== config.ownerNumber) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: '⛔ Owner only.'
    });
  }

  const name = args.join(' ').trim();

  if (!name) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'ব্যবহার: /setname নতুন নাম'
    });
  }

  return sock.updateProfileName(name);
}, { owner: true });

command('shutdown', 'Stop bot process', async ({ sock, msg, sender }) => {
  if (sender !== config.ownerNumber) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: '⛔ Owner only.'
    });
  }

  await sock.sendMessage(msg.key.remoteJid, {
    text: 'Bot is shutting down.'
  });

  process.exit(0);
}, { owner: true });

command('calc', 'Basic calculator: /calc 12*(4+2)', async ({ sock, msg, args }) => {
  const expression = args.join('').trim();

  if (!expression || !/^[0-9+\-*/().% ]+$/.test(expression)) {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'উদাহরণ: /calc 12*(4+2)'
    });
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();

    if (!Number.isFinite(result)) throw new Error('Invalid result');

    return sock.sendMessage(msg.key.remoteJid, {
      text: `🧮 Result: ${result}`
    });
  } catch {
    return sock.sendMessage(msg.key.remoteJid, {
      text: 'হিসাবটি সঠিক নয়।'
    });
  }
});
