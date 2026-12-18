import fs from 'fs';
import path from 'path';
import { jidNormalizedUser } from '@whiskeysockets/baileys';

export const CHANNEL = 'https://whatsapp.com/channel/0029VbEPYDZ8F2pNkuZCaC00';
export const WELCOME = `PAIX À TON ÂME FRANGIN\n\nABONNEZ VOUS SVP : ${CHANNEL}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Envoie l'image de bienvenue à la discussion « moi-même ». Renvoie true si WhatsApp a accepté le message. */
export async function sendWelcome(sock) {
    const image = path.join(process.cwd(), 'assets', 'ght.png');
    const content = fs.existsSync(image) ? { image: fs.readFileSync(image), caption: WELCOME } : { text: WELCOME };
    await sleep(4000);                       // laisse WhatsApp finir sa synchronisation
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const jid = jidNormalizedUser(sock.user?.id);
            await sock.sendMessage(jid, content);
            console.log(`[Ghost] message de bienvenue envoyé à ${jid}`);
            return true;
        } catch (e) {
            console.warn(`[Ghost] bienvenue, essai ${attempt}/3 : ${e.message}`);
            await sleep(3000 * attempt);
        }
    }
    return false;
}
