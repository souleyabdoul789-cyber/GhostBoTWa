import axios from 'axios';
import { channelInfo } from '../lib/messageConfig.js';

export default {
    command: 'weather',
    agentTool: true,
    aliases: ['forecast', 'climate'],
    category: 'info',
    description: 'Obtenir la météo actuelle d’une ville',
    usage: '.weather <city>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const city = args.join(' ').trim();
        if (!city) {
            return await sock.sendMessage(chatId, {
                text: '*Indique une ville à rechercher.*\nExemple : .weather Niamey',
                ...channelInfo
            }, { quoted: message });
        }
        try {
            const apiKey = process.env.OPENWEATHER_API_KEY;
            let text;
            if (apiKey) {
                const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`, { timeout: 12000 });
                const weather = response.data;
                text = `Météo actuelle — ${weather.name}, ${weather.sys.country}\n` +
                    `Conditions : ${weather.weather?.[0]?.description || 'non renseignées'}\n` +
                    `Température : ${weather.main?.temp} °C (ressentie ${weather.main?.feels_like} °C)\n` +
                    `Humidité : ${weather.main?.humidity}%\n` +
                    `Vent : ${weather.wind?.speed} m/s`;
            } else {
                const geo = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
                    params: { name: city, count: 1, language: 'fr', format: 'json' }, timeout: 12000
                });
                const place = geo.data?.results?.[0];
                if (!place) throw new Error('Ville introuvable.');
                const forecast = await axios.get('https://api.open-meteo.com/v1/forecast', {
                    params: {
                        latitude: place.latitude, longitude: place.longitude,
                        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
                        timezone: 'auto'
                    }, timeout: 12000
                });
                const current = forecast.data?.current;
                if (!current) throw new Error('Données météo indisponibles.');
                text = `Météo actuelle — ${place.name}, ${place.country}\n` +
                    `Température : ${current.temperature_2m} °C (ressentie ${current.apparent_temperature} °C)\n` +
                    `Humidité : ${current.relative_humidity_2m}%\n` +
                    `Précipitations : ${current.precipitation} mm\n` +
                    `Vent : ${current.wind_speed_10m} km/h\n` +
                    `Code météo : ${current.weather_code}`;
            }
            await sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
        } catch (error) {
            console.error('Weather plugin error:', error?.message || error);
            await sock.sendMessage(chatId, {
                text: `❌ Je n’ai pas pu récupérer la météo de ${city}. Vérifie le nom de la ville ou réessaie plus tard.`,
                ...channelInfo
            }, { quoted: message });
        }
    }
};
