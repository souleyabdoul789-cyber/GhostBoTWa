const MAX_TEXT = 4000;

export function normalizeBrainDecision(data) {
    const envelope = data?.choices?.[0]?.message || data?.message || data;
    let parsed = envelope;
    let content = envelope?.content;
    if (typeof content === 'string') {
        const candidate = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
        if (candidate.startsWith('{') && candidate.endsWith('}')) {
            try {
                const decoded = JSON.parse(candidate);
                if (decoded && typeof decoded === 'object') parsed = { ...envelope, ...decoded };
            } catch { /* texte libre : une réponse ordinaire reste possible */ }
        }
    }
    let reply = parsed?.reply ?? parsed?.content ?? data?.reply ?? '';
    if (Array.isArray(reply)) reply = reply.map(part => part?.text || '').join(' ');
    const rawCalls = parsed?.tool_calls || data?.tool_calls || [];
    const toolCalls = (Array.isArray(rawCalls) ? rawCalls : []).map(call => {
        const fn = call?.function || call;
        let args = fn?.arguments ?? call?.args ?? [];
        if (typeof args === 'string') {
            try { args = JSON.parse(args); } catch { /* arguments textuels autorisés */ }
        }
        return { id: call?.id || fn?.id || '', name: fn?.name || call?.name, arguments: args };
    });
    const action = String(parsed?.action ?? (toolCalls.length ? 'tool_call' : (parsed?.respond === false || data?.respond === false ? 'ignore' : 'reply'))).toLowerCase();
    const respond = !['ignore', 'silent', 'none', 'wait'].includes(action) &&
        parsed?.respond !== false && data?.respond !== false;
    return { action, respond, reply: String(reply || '').trim().slice(0, MAX_TEXT), toolCalls, assistantMessage: envelope && typeof envelope === 'object' ? envelope : null };
}
