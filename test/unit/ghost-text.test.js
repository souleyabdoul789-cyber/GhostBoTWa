import { describe, expect, it } from 'vitest';
import { containsGhostName } from '../../lib/ghost-text.js';

describe('détection du nom Ghost', () => {
  it.each(['ghost', 'Ghost', 'GHOST', '@Ghost', 'Hé Ghost, aide-moi', 'bonjour ghost fais ceci'])(
    'reconnaît %s sans tenir compte de la casse', (text) => {
      expect(containsGhostName(text)).toBe(true);
    }
  );

  it.each(['myghost', 'ghostwriter', 'g-host', 'bonjour'])(
    'ne déclenche pas sur %s', (text) => {
      expect(containsGhostName(text)).toBe(false);
    }
  );
});
