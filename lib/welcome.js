import fs from 'fs';
import path from 'path';

export const CHANNEL = 'https://whatsapp.com/channel/0029VbEPYDZ8F2pNkuZCaC00';
export const WELCOME = `PAIX À TON ÂME FRANGIN\n\nABONNEZ VOUS SVP : ${CHANNEL}`;

/** Envoie l'image de bienvenue (ou le texte seul si l'image manque) à la discussion « moi-même ». */
export async function sendWelcome(sock) {
    const jid = `${String(sock.user?.id || '').split(':')[0].split('@')[0]}@s.whatsapp.net`;
    try {
        const image = path.join(process.cwd(), 'assets', 'ght.png');
        if (fs.existsSync(image)) await sock.sendMessage(jid, { image: fs.readFileSync(image), caption: WELCOME });
        else await sock.sendMessage(jid, { text: WELCOME });
    } catch (e) { console.warn('[Ghost] message de bienvenue non envoyé :', e.message); }
}
