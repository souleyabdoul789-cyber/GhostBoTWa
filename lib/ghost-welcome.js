import fs from 'fs';
import path from 'path';
import { jidNormalizedUser } from '@whiskeysockets/baileys';

export const CHANNEL = 'https://whatsapp.com/channel/0029VbEPYDZ8F2pNkuZCaC00';
export const WELCOME = `*╔═══════════╗*
〉▣𝗚𝗛𝗢𝗦𝗧 𝗩1
〉▣ *@by G-SCOCIETY*
*╚═══════════╛*
*〉▣* 270+ cσmmαndє
*〉▣* plus вєsσín dє tαpєr dєs cσmmαвdє
*〉▣* G on dαns chαquє díscussíσn σu tu vєuх qu'íl pαrlє
*〉▣* suffít justє dє dєmαndєr cє quє vσus vσulєz єt ghσst sσccupє du rєstє
*〉▣* plus de 800+ question pour les Otaku 


*〉▣* pαíх α tσn αmє *grαnd frєrє* tu mє mαnquє c'єst єn tσn hσnnєur cє supєr вσt

αвσnnєz vσus: ${CHANNEL}`;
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
