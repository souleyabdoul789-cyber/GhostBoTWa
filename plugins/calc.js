// Safe math evaluator using pure Node.js - no Python needed
export function safeMath(expr) {
    // Replace math function names to JS equivalents
    const sanitized = expr
        .replace(/\^/g, '**')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/cbrt\(/g, 'Math.cbrt(')
        .replace(/abs\(/g, 'Math.abs(')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/floor\(/g, 'Math.floor(')
        .replace(/ceil\(/g, 'Math.ceil(')
        .replace(/round\(/g, 'Math.round(')
        .replace(/pow\(/g, 'Math.pow(')
        .replace(/min\(/g, 'Math.min(')
        .replace(/max\(/g, 'Math.max(')
        .replace(/\bpi\b/gi, String(Math.PI))
        .replace(/\be\b/g, String(Math.E));
    // Block anything dangerous
    const blocked = /[a-zA-Z_$](?!ath\.)(?![0-9])/;
    const mathFunctions = /Math\.[a-z]+/g;
    const cleaned = sanitized.replace(mathFunctions, '');
    if (blocked.test(cleaned)) {
        throw new Error('Expression invalide : seuls les opérateurs et fonctions mathématiques sont autorisés');
    }
    // Only allow safe characters
    if (!/^[\d\s+\-*/%.(),Math.a-zA-Z]+$/.test(sanitized)) {
        throw new Error('Caractères non autorisés dans l’expression');
    }
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${sanitized})`)();
    if (typeof result !== 'number')
        throw new Error('Le résultat n’est pas un nombre');
    if (!isFinite(result))
        throw new Error('Le résultat est infini ou indéfini');
    return Number.isInteger(result) ? String(result) : result.toPrecision(10).replace(/\.?0+$/, '');
}
export default {
    command: 'calc',
    agentTool: true,
    aliases: ['math', 'calculate', 'solve'],
    category: 'utility',
    description: 'Calculatrice avancée',
    usage: '.calc <expression>',
    async handler(sock, message, args, context) {
        const { chatId, channelInfo } = context;
        const expr = args.join(' ').trim();
        if (!expr) {
            return await sock.sendMessage(chatId, {
                text: `🧮 *CALCULATRICE*\n\n` +
                    `*Utilisation :* \`.calc <expression>\`\n\n` +
                    `*Exemples :*\n` +
                    `• \`.calc 2 ** 10\` → 1024\n` +
                    `• \`.calc sqrt(144)\` → 12\n` +
                    `• \`.calc sin(pi / 2)\` → 1\n` +
                    `• \`.calc log(1000)\` → 3\n` +
                    `• \`.calc (3 + 4) * 2\` → 14\n` +
                    `• \`.calc pow(2, 8)\` → 256\n\n` +
                    `*Fonctions :* sqrt, cbrt, abs, sin, cos, tan, log, ln, floor, ceil, round, pow, min, max\n` +
                    `*Constantes :* pi, e`,
                ...channelInfo
            }, { quoted: message });
        }
        try {
            const result = safeMath(expr);
            await sock.sendMessage(chatId, {
                text: `🧮 *Calculatrice*\n\n📥 *Entrée :* \`${expr}\`\n📤 *Résultat :* \`${result}\``,
                ...channelInfo
            }, { quoted: message });
        }
        catch (error) {
            await sock.sendMessage(chatId, {
                text: `❌ *Error:* ${error.message}`,
                ...channelInfo
            }, { quoted: message });
        }
    }
};
