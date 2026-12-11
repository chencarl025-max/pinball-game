import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const source = realpathSync(fileURLToPath(new URL('.', import.meta.url)));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const assets = ['game', 'screenshots'];
const pictures = readdirSync(join(source, 'screenshots')).filter(name => !name.startsWith('.'));
if (pictures.length < 3 || pictures.length > 4) throw new Error('The dossier needs three or four gameplay screenshots.');
mkdirSync(output, { recursive: true });
const destination = realpathSync(output);
if (destination === source || assets.some(name => (destination + sep).startsWith(join(source, name) + sep))) {
  throw new Error('Choose a separate output directory, such as out/.');
}

// Finish validation before replacing a previous build. Move its three managed
// entries aside during publication so renamed screenshots cannot linger in out/.
const stage = mkdtempSync(join(destination, '.brinehook-'));
const files = [...assets, 'dossier.json'];
const previous: string[] = [];
const installed: string[] = [];
const publishLock = join(destination, '.brinehook-publishing');
let publishing = false;
try {
  for (const name of assets) cpSync(join(source, name), join(stage, name), { recursive: true });
  const dossier = buildDossier(stage, limits);
  if (Buffer.byteLength(dossier) > 1572864) throw new Error('Dossier exceeds the competition limit of 1.5 MiB.');
  writeFileSync(join(stage, 'dossier.json'), dossier);
  mkdirSync(publishLock);
  publishing = true;
  for (const name of files) {
    const target = join(destination, name);
    if (existsSync(target)) {
      renameSync(target, join(stage, 'old-' + name));
      previous.push(name);
    }
    renameSync(join(stage, name), target);
    installed.push(name);
  }
} catch (error) {
  for (const name of installed.reverse()) renameSync(join(destination, name), join(stage, name));
  for (const name of previous.reverse()) renameSync(join(stage, 'old-' + name), join(destination, name));
  throw error;
} finally {
  if (publishing) rmSync(publishLock, { recursive: true });
  rmSync(stage, { recursive: true, force: true });
}
