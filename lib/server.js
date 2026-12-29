import crypto from 'crypto';
import { mountPremium } from './premium.js';
import express from 'express';
import { createServer } from 'http';
import config from '../config.js';
const packageInfo = {
    name: config.botName || 'Ghost',
    version: config.version || '6.0.0',
    description: config.description || 'Passerelle WhatsApp de Ghost',
    author: config.author || 'G-SOCIETY'
};
const app = express();
const server = createServer(app);
const PORT = config.port || 5000;
app.get('/', (req, res) => {
    const uptimeSeconds = Math.floor(process.uptime());
    const hours = Math.floor(uptimeSeconds / 3600);
    const minutes = Math.floor((uptimeSeconds % 3600) / 60);
    const seconds = uptimeSeconds % 60;
    const uptimeString = `${hours}h ${minutes}m ${seconds}s`;
    res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${packageInfo.name.toUpperCase()} Status</title>
        <style>
            :root { --primary: #25d366; --bg: #0f172a; --card-bg: rgba(30, 41, 59, 0.7); }
            body { 
                margin: 0; padding: 0; background: var(--bg); color: white; 
                font-family: 'Inter', system-ui, sans-serif;
                display: flex; justify-content: center; align-items: center; min-height: 100vh;
            }
            .container {
                background: var(--card-bg); backdrop-filter: blur(12px);
                border: 1px solid rgba(255,255,255,0.1); padding: 30px;
                border-radius: 24px; width: 90%; max-width: 400px; text-align: center;
                box-shadow: 0 20px 50px rgba(0,0,0,0.5);
            }
            .status-badge {
                display: inline-flex; align-items: center; background: rgba(37, 211, 102, 0.1);
                color: var(--primary); padding: 5px 15px; border-radius: 50px;
                font-size: 0.8rem; font-weight: bold; margin-bottom: 20px;
            }
            .dot { height: 8px; width: 8px; background: var(--primary); border-radius: 50%; margin-right: 8px; box-shadow: 0 0 10px var(--primary); }
            h1 { margin: 0; font-size: 1.8rem; letter-spacing: 1px; }
            .desc { color: #94a3b8; margin: 10px 0 25px 0; font-size: 0.9rem; }
            .grid { display: grid; gap: 12px; }
            .item { 
                background: rgba(0,0,0,0.2); padding: 12px 18px; border-radius: 12px;
                display: flex; justify-content: space-between; align-items: center;
            }
            .label { color: #64748b; font-size: 0.75rem; text-transform: uppercase; font-weight: 800; }
            .val { font-weight: 600; font-family: monospace; color: #f1f5f9; }
            footer { margin-top: 25px; font-size: 0.7rem; color: #475569; letter-spacing: 1px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="status-badge"><span class="dot"></span> SYSTÈME EN LIGNE</div>
            <h1>${packageInfo.name.toUpperCase()}</h1>
            <p class="desc">${packageInfo.description}</p>
            
            <div class="grid">
                <div class="item"><span class="label">Version</span><span class="val">${packageInfo.version}</span></div>
                <div class="item"><span class="label">Propriétaire</span><span class="val">${packageInfo.author}</span></div>
                <div class="item"><span class="label">Temps actif</span><span class="val">${uptimeString}</span></div>
            </div>

            <footer>DÉVELOPPÉ PAR G-SOCIETY</footer>
        </div>
    </body>
    </html>
    `);
});
app.get('/pair', (req, res) => {
    const token = process.env.WEB_TOKEN;
    res.set('Cache-Control', 'no-store');
    if (!token || req.query.token !== token) return res.status(403).send('Accès refusé. Définis WEB_TOKEN puis ouvre /pair?token=TA_VALEUR');
    const pairing = global.ghostPairing;
    if (!pairing || Date.now() - pairing.at > 120000) return res.send('Aucun code actif (déjà lié, pas encore généré ou expiré). Redémarre le bot puis recharge la page.');
    res.send(`Code de liaison : ${pairing.code}`);
});
import { mountBridge } from './ghost-bridge.js';
import { mountTenantRoutes, restoreTenants, getTenantSock } from './tenants.js';
import { wire, startScheduler } from './ghost-tasks.js';
mountTenantRoutes(app, express);
mountPremium(app, express, number => getTenantSock(crypto.createHash('sha256').update(`ghost:${number}`).digest('hex').slice(0, 12)));
app.get('/premium', (req, res) => res.sendFile(new URL('../public/premium.html', import.meta.url).pathname));
app.get('/anniv.js', (req, res) => res.sendFile(new URL('../public/anniv.js', import.meta.url).pathname));
mountBridge(app, express, id => Boolean(getTenantSock(id)));
wire({ tenant: getTenantSock });
startScheduler();
server.once('listening', () => { restoreTenants(); });
app.get('/health', (req, res) => {
    const mem = process.memoryUsage();
    res.json({
        status: 'ok',
        uptime: Math.floor(process.uptime()),
        memory: {
            rss: `${Math.round(mem.rss / 1024 / 1024) }MB`,
            heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024) }MB`,
            heapTotal: `${Math.round(mem.heapTotal / 1024 / 1024) }MB`
        },
        version: packageInfo.version,
        bot: packageInfo.name,
        timestamp: new Date().toISOString()
    });
});
app.get('/process', (req, res) => {
    const { send } = req.query;
    if (!send)
        return res.status(400).json({ error: 'Paramètre send manquant' });
    res.json({ status: 'Reçu', data: send });
});
app.get('/chat', (req, res) => {
    const { message, to } = req.query;
    if (!message || !to)
        return res.status(400).json({ error: 'Paramètre message ou to manquant' });
    res.json({ status: 200, info: 'Message reçu (intégration non configurée)' });
});
export { app, server, PORT };
