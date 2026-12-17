import { describe, expect, it } from 'vitest';
import { normalizeBrainDecision } from '../../lib/ghost-decision.js';

describe('décisions du cerveau Ghost', () => {
  it('autorise le silence sans réponse automatique', () => {
    expect(normalizeBrainDecision({ action: 'ignore' })).toMatchObject({ action: 'ignore', respond: false, reply: '' });
  });

  it('transmet une réponse choisie par le cerveau', () => {
    expect(normalizeBrainDecision({ action: 'reply', reply: 'Je peux t’aider.' })).toMatchObject({ action: 'reply', respond: true, reply: 'Je peux t’aider.' });
  });

  it('reconnaît les décisions autonomes de mention et de message privé', () => {
    expect(normalizeBrainDecision({ action: 'mention', reply: 'Tu veux discuter ?' }).action).toBe('mention');
    expect(normalizeBrainDecision({ action: 'dm', reply: 'Bonjour.' }).action).toBe('dm');
  });

  it('respecte respond=false même si le texte contient une réponse', () => {
    expect(normalizeBrainDecision({ respond: false, reply: 'texte' }).respond).toBe(false);
  });
});
