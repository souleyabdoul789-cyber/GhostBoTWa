/** Droits premium. Le paiement n'aura qu'à écrire : saveSetting('premium', numéro, { until }). */
import store from './lightweight_store.js';
import { ADMINS } from './ghost-bridge.js';

export const PREMIUM_MESSAGE = 'Commande *Premium*. L’offre arrive bientôt, les commandes gratuites restent disponibles avec !menu.';
export async function isPremium(sock, message) {
    const number = String(sock?.user?.id || '').split(':')[0].split('@')[0];
    if (ADMINS.includes(number)) return true;
    try { return ((await store.getSetting('premium', number))?.until || 0) > Date.now(); } catch { return false; }
}
