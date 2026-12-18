import { hasActiveQuiz } from './quiz-engine.js';

/** Conscience des jeux : par discussion, expire après 5 min sans message. */
const games = new Map();
const TTL = 300000;
const NAMES = /^(tictactoe|ttt|hangman|pendu|trivia|quiz|ghq|bts|naruto|onepiece|op|darkmoon|dmt|sololeveling|slv|culture|sudoku|math|wyr|truth|dare|momo|akinator|vquiz|vint|ghc|drm)/;

export function noteCommand(chatId, name, category = '', now = Date.now()) {
    if (/game|quiz|jeu/i.test(category) || NAMES.test(name)) games.set(chatId, { name, last: now });
}
export function activeGame(chatId, text = '', now = Date.now()) {
    if (hasActiveQuiz(chatId)) return 'quiz';
    const game = games.get(chatId);
    if (!game) return null;
    if (now - game.last > TTL || /^\W?(surrender|stop|abandon|fin du jeu)\b/i.test(text.trim())) {
        games.delete(chatId);
        return null;
    }
    game.last = now;
    return game.name;
}
