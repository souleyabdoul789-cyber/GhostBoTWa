/** Réglages de grappe prêts à l'emploi : priment sur .env, sans le modifier. */
import dotenv from 'dotenv';
dotenv.config({ path: '.env.cluster', override: true });
if (process.env.SERVER_PORT) process.env.PORT = process.env.SERVER_PORT;
