# 乂𝐗𝐌𝐀𝐇𝐈 𝐁𝐀𝐁𝐘♡
**POWERED BY MAHI 👑**

WhatsApp Multi-Device bot with Telegram owner control.

## Requirements
- Node.js 20 or newer
- A Telegram bot token from BotFather
- Your Telegram numeric user ID
- A WhatsApp account/number for pairing

## Setup
1. Upload the project files to your GitHub repository.
2. In your hosting service, set the working directory to the repository root.
3. Copy `.env.example` to `.env` (or add the same values as hosting environment variables).
4. Set `BOT_TOKEN`, `OWNER_NUMBER` (international format, digits only), and `TELEGRAM_OWNER_ID`.
5. Run `npm install`, then `npm start`.
6. Open your Telegram bot and send `/start`.
7. Send `/pair 8801XXXXXXXXX` using your own WhatsApp number. Enter the pairing code in WhatsApp > Linked devices > Link with phone number.
8. After pairing, restart the service if needed. Keep `auth_info/` persistent on the host.

## Implemented WhatsApp commands
`/menu`, `/help`, `/ping`, `/alive`, `/owner`, `/status`, `/time`, `/echo`, `/jid`, `/groupinfo`, `/admins`, `/tagall`, `/kick`, `/promote`, `/demote`, `/mute`, `/unmute`, `/lock`, `/unlock`, `/warn`, `/delete`, `/setname`, `/shutdown`, `/calc`.

Group moderation commands require the bot account to be a group admin. Some commands also require the user invoking them to be an admin; owner-only commands require `OWNER_NUMBER`.

## Telegram owner commands
`/start`, `/menu`, `/help`, `/pair`, `/connect`, `/status`, `/send`, `/disconnect`.

## Important
- Never commit `.env`, Telegram tokens, or `auth_info/` to GitHub.
- Configure hosting secrets/environment variables instead of putting tokens in source code.
- Keep `auth_info/` on persistent storage; otherwise the WhatsApp session may be lost on redeploy.
- Baileys is an unofficial WhatsApp Web integration. WhatsApp may restrict accounts using unofficial clients. Use at your own risk and avoid spam or bulk unsolicited messaging.
- A command requiring external APIs (AI, weather, media downloads, translation, etc.) is not included as active until its API/provider is configured.
- This package is a functional starter with the implemented commands listed above; it does not falsely claim that 759+ commands are already implemented.
