import { runQuizCommand } from '../lib/quiz-engine.js';

export default {
    command: 'quizz',
    aliases: ['qz'],
    category: 'games',
    description: 'Liste des quiz, classement et arrêt de partie',
    usage: '!quizz | !quizz top | !quizz stop | !quizz go',
    handler: (sock, message, args, context = {}) => runQuizCommand(sock, message, args, context, null)
};
