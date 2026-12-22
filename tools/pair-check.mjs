#!/usr/bin/env node
/**
 * Diagnostic de liaison WhatsApp : node tools/pair-check.mjs 22788034961
 * Ouvre une connexion neuve, demande un code et affiche la réponse EXACTE de WhatsApp.
 */
import makeWASocket, { useMultiFileAuthState, fetchLatestBaileysVersion, Browsers, DisconnectReason } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import os from 'os';
import path from 'path';

const number = String(process.argv[2] || '').replace(/\D/g, '');
if (number.length < 8) { console.log('Utilisation : node tools/pair-check.mjs 22788034961'); process.exit(1); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-check-'));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const { state } = await useMultiFileAuthState(dir);
const { version } = await fetchLatestBaileysVersion().catch(() => ({}));
log('version WhatsApp Web utilisée :', (version || ['défaut']).join('.'));
const sock = makeWASocket({ ...(version ? { version } : {}), auth: state, logger: pino({ level: 'silent' }), printQRInTerminal: false, browser: Browsers.macOS('Chrome') });
let asked = false;
const ask = async () => {
    if (asked) return; asked = true;
    try { const code = await sock.requestPairingCode(number); log('CODE REÇU :', code.match(/.{1,4}/g).join('-'), '(tape-le dans WhatsApp dans les 60 secondes)'); }
    catch (e) { log('CODE REFUSÉ :', e.output?.statusCode ?? '', e.message); log('Détail :', JSON.stringify(e.output?.payload || e.data || {})); }
};
sock.ev.on('connection.update', async u => {
    if (u.connection) log('connexion :', u.connection);
    if (u.qr) { log('serveur WhatsApp joint (QR reçu)'); await ask(); }
    if (u.connection === 'open') { log('LIAISON RÉUSSIE. Appareil ajouté.'); setTimeout(() => process.exit(0), 1500); }
    if (u.connection === 'close') {
        const code = u.lastDisconnect?.error?.output?.statusCode;
        log('fermée, code', code, DisconnectReason[code] || '', u.lastDisconnect?.error?.message || '');
        if (code === DisconnectReason.restartRequired) log('(normal juste après la saisie du code : WhatsApp demande un redémarrage)');
        if (code === 401 || code === 403) log('WhatsApp refuse ce compte ou cet appareil.');
        if (code === 429 || /rate/i.test(u.lastDisconnect?.error?.message || '')) log('LIMITE : WhatsApp bloque temporairement les liaisons. Attends plusieurs heures.');
        if (code !== DisconnectReason.restartRequired) setTimeout(() => process.exit(0), 500);
    }
});
setTimeout(() => { log('délai de 3 minutes dépassé'); process.exit(0); }, 180000);
