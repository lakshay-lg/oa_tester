// Reading and writing the content/ tree.
import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse, pretty } from '../../judge/json.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONTENT = join(ROOT, 'content');
export const PROBLEMS = join(CONTENT, 'problems');
export const MCQ = join(CONTENT, 'mcq');
export const COLLECTIONS = join(CONTENT, 'collections');
export const SHEETS = join(CONTENT, 'sheets');

export const exists = (p) => existsSync(p);

export async function readJson(path) {
  return parse(await readFile(path, 'utf8'));
}

export async function writeJson(path, value) {
  await writeFile(path, pretty(value) + '\n');
}

async function listDir(dir, filter) {
  if (!existsSync(dir)) return [];
  const names = await readdir(dir);
  const out = [];
  for (const n of names.sort()) {
    if (n.startsWith('.') || n.startsWith('_')) continue;
    if (await filter(join(dir, n), n)) out.push(n);
  }
  return out;
}

export const problemIds = () => listDir(PROBLEMS, async (p) => (await stat(p)).isDirectory() && existsSync(join(p, 'problem.json')));
export const mcqIds = async () => (await listDir(MCQ, async (p, n) => n.endsWith('.json'))).map((n) => n.replace(/\.json$/, ''));
export const collectionIds = async () => (await listDir(COLLECTIONS, async (p, n) => n.endsWith('.json'))).map((n) => n.replace(/\.json$/, ''));
export const sheetIds = async () => (await listDir(SHEETS, async (p, n) => n.endsWith('.json'))).map((n) => n.replace(/\.json$/, ''));

export async function loadProblem(id) {
  const dir = join(PROBLEMS, id);
  const meta = await readJson(join(dir, 'problem.json'));
  const file = (name) => join(dir, name);
  const has = (name) => existsSync(file(name));
  const text = async (name) => (has(name) ? readFile(file(name), 'utf8') : null);
  return { id, dir, meta, file, has, text };
}

export async function loadGen(problem) {
  if (!problem.has('gen.js')) return null;
  // Query string defeats the module cache so edits between runs are picked up.
  return import(pathToFileURL(problem.file('gen.js')).href + `?t=${Date.now()}`);
}

export async function loadChecker(problem) {
  if (!problem.has('checker.js')) return null;
  return import(pathToFileURL(problem.file('checker.js')).href + `?t=${Date.now()}`);
}
