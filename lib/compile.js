import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
const execAsync = promisify(exec);
const LIB_DIR = path.join(process.cwd(), 'lib');
const BIN_DIR = path.join(LIB_DIR, 'bin');
const SOURCES = [
    { src: 'dna.cpp', bin: 'dna' },
    { src: 'cipher.cpp', bin: 'cipher' },
    { src: 'rle.cpp', bin: 'rle' },
    { src: 'analyze.cpp', bin: 'analyze' },
];
export async function compileAll() {
    if (!fs.existsSync(BIN_DIR)) {
        fs.mkdirSync(BIN_DIR, { recursive: true });
    }
    for (const { src, bin } of SOURCES) {
        const srcPath = path.join(LIB_DIR, src);
        const binPath = path.join(BIN_DIR, bin);
        if (!fs.existsSync(srcPath)) {
            console.warn(`[compile] Source not found: ${srcPath}`);
            continue;
        }
        if (fs.existsSync(binPath)) {
            const srcMtime = fs.statSync(srcPath).mtimeMs;
            const binMtime = fs.statSync(binPath).mtimeMs;
            if (binMtime >= srcMtime) {
                console.log(`[compile] ${bin} up to date`);
                continue;
            }
        }
        try {
            console.log(`[compile] Compilation de ${src}...`);
            let compiled = false;
            let lastError = null;
            // Termux fournit généralement clang++ plutôt que g++.
            for (const compiler of ['g++', 'clang++']) {
                try {
                    await execAsync(`${compiler} -O2 -std=c++17 -o "${binPath}" "${srcPath}"`, { timeout: 30000 });
                    compiled = true;
                    break;
                }
                catch (error) {
                    lastError = error;
                }
            }
            if (!compiled) throw lastError || new Error('Aucun compilateur C++ disponible');
            fs.chmodSync(binPath, 0o755);
            console.log(`[compile] ✓ ${bin} compilé`);
        }
        catch (err) {
            console.error(`[compile] ✗ Échec de compilation de ${src}: ${err.stderr || err.message}`);
        }
    }
}
export function getBin(name) {
    return path.join(BIN_DIR, name);
}
