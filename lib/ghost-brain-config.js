const DEFAULT_LOCAL_URL = 'http://127.0.0.1:8080/v1/chat/completions';
const DEFAULT_GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

function boundedNumber(value, fallback, min, max) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

export function getBrainConfig(env = process.env) {
    const mode = String(env.GHOST_BRAIN_MODE || 'groq').trim().toLowerCase();
    if (mode === 'groq' || mode === 'remote') {
        const groq = mode === 'groq';
        return {
            mode: groq ? 'groq' : 'remote',
            provider: groq ? 'groq' : 'openai-compatible',
            local: false,
            url: String(groq ? (env.GROQ_API_URL || DEFAULT_GROQ_URL) : (env.GHOST_API_URL || '')).trim(),
            model: String(groq ? (env.GROQ_MODEL || 'openai/gpt-oss-20b') : (env.GHOST_REMOTE_MODEL_ID || 'ghost')).trim(),
            apiKey: String(groq ? (env.GROQ_API_KEY || '') : (env.GHOST_API_KEY || '')).trim(),
            temperature: boundedNumber(env.GHOST_TEMPERATURE, 0.7, 0.01, 2),
            maxTokens: Math.round(boundedNumber(env.GHOST_MAX_TOKENS, 320, 64, 2048))
        };
    }
    return {
        mode: 'local',
        local: true,
        url: String(env.GHOST_LOCAL_API_URL || DEFAULT_LOCAL_URL).trim(),
        model: String(env.GHOST_LOCAL_MODEL_ID || 'ghost-local').trim(),
        temperature: boundedNumber(env.GHOST_TEMPERATURE, 0.65, 0, 1.5),
        topP: boundedNumber(env.GHOST_TOP_P, 0.9, 0.1, 1),
        maxTokens: Math.round(boundedNumber(env.GHOST_MAX_TOKENS, 256, 64, 768))
    };
}

function normalizeToolList(availableTools) {
    return (Array.isArray(availableTools) ? availableTools : []).filter(tool =>
        tool && tool.type === 'function' && tool.function && typeof tool.function.name === 'string'
    );
}

function mapLocalMessages(messages) {
    return (Array.isArray(messages) ? messages : []).map(message => {
        if (message.role === 'tool') {
            return {
                role: 'user',
                content: `Résultat réel de l’outil ${message.name || ''} : ${String(message.content ?? '')}. Interprète ce résultat sans inventer.`
            };
        }
        if (message.role === 'assistant' && Array.isArray(message.tool_calls)) {
            return {
                role: 'assistant',
                content: String(message.content || JSON.stringify({
                    action: 'tool_call',
                    reply: '',
                    tool_calls: message.tool_calls.map(call => ({
                        name: call.function?.name || call.name,
                        arguments: call.function?.arguments || call.arguments || '{}'
                    }))
                }))
            };
        }
        return { role: message.role, content: String(message.content ?? '') };
    });
}

export function buildBrainRequest(payload, config) {
    const availableTools = normalizeToolList(payload?.available_tools);
    const inputMessages = Array.isArray(payload?.messages) ? payload.messages : [];

    if (!config?.local) {
        const messages = inputMessages.map(message => {
            const mapped = { role: message.role, content: message.content ?? '' };
            for (const key of ['tool_calls', 'tool_call_id', 'name']) {
                if (message[key] !== undefined) mapped[key] = message[key];
            }
            return mapped;
        });
        const body = {
            model: config.model,
            messages,
            temperature: config.temperature,
            max_completion_tokens: config.maxTokens,
            stream: false
        };
        if (/gpt-oss/.test(config.model)) {
            body.reasoning_effort = 'low';
            body.max_completion_tokens = Math.max(1024, config.maxTokens);
        }
        if (availableTools.length) {
            body.tools = availableTools;
            body.tool_choice = 'auto';
            body.parallel_tool_calls = false;
        }
        return body;
    }

    const messages = mapLocalMessages(inputMessages);
    const compactTools = availableTools.map(tool => ({
        name: tool.function.name,
        description: tool.function.description,
        parameters: tool.function.parameters
    }));
    const toolText = compactTools.length
        ? `\nOutils disponibles pour ce tour : ${JSON.stringify(compactTools)}. Si un outil est nécessaire, retourne action="tool_call" et tool_calls=[{"name":"ghost_nom_de_fonction","arguments":{"query":"..."}}]. Au tour suivant, tu recevras le résultat réel. N’invente jamais son résultat.`
        : '\nAucun outil n’est disponible pour ce tour.';
    const firstSystem = messages.find(message => message.role === 'system');
    if (firstSystem) firstSystem.content += toolText;
    else messages.unshift({ role: 'system', content: toolText.trim() });

    return {
        model: config.model,
        messages,
        temperature: config.temperature,
        top_p: config.topP,
        max_tokens: config.maxTokens,
        response_format: { type: 'json_object' },
        stream: false
    };
}

export { DEFAULT_LOCAL_URL, DEFAULT_GROQ_URL };
