// Theme = palette family × light/dark/system. index.html applies the saved theme before first paint;
// this module changes it at runtime and keeps "system" in sync with the OS setting.
import { load, save } from './store.js';
import { useEffect, useState } from 'htm/preact';

export const FAMILIES = {
  workbench: {
    name: 'Workbench',
    desc: 'Drafting grid, Archivo + Martian Mono, square edges',
    fonts: 'family=Archivo:wdth,wght@62..125,100..900&family=Martian+Mono:wdth,wght@75..112.5,100..800',
    swatch: { light: ['#F4F2EC', '#1B1A17', '#C2410C'], dark: ['#141413', '#ECE9E2', '#FF7A3D'] },
  },
  editorial: {
    name: 'Editorial',
    desc: 'Paper and ink blue, Bricolage Grotesque + Instrument Sans',
    fonts: 'family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400..700',
    swatch: { light: ['#EEF1F4', '#16202E', '#2346C4'], dark: ['#131B26', '#E3E9F1', '#93AAFF'] },
  },
  console: {
    name: 'Midnight console',
    desc: 'Terminal greens, Atkinson Hyperlegible Next + Mono',
    fonts: 'family=Atkinson+Hyperlegible+Mono:wght@200..800&family=Atkinson+Hyperlegible+Next:wght@200..800',
    swatch: { light: ['#E9EDE4', '#121814', '#3F6E0A'], dark: ['#0A0D0C', '#DCE5DF', '#B8F24C'] },
  },
};
export const MODES = { light: 'Light', dark: 'Dark', system: 'System' };

const media = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
const subs = new Set();
let current = normalise(load('theme', {}));

function normalise(t) {
  return { family: FAMILIES[t?.family] ? t.family : 'workbench', mode: MODES[t?.mode] ? t.mode : 'system' };
}

export const resolvedMode = (t = current) => (t.mode === 'system' ? (media?.matches ? 'dark' : 'light') : t.mode);

function apply() {
  const root = document.documentElement;
  const mode = resolvedMode();
  root.dataset.family = current.family;
  root.dataset.theme = mode;
  root.dataset.mode = current.mode;
  const link = document.getElementById('theme-fonts');
  const url = `https://fonts.googleapis.com/css2?${FAMILIES[current.family].fonts}&display=swap`;
  if (link && link.href !== url) link.href = url;
  const panel = getComputedStyle(root).getPropertyValue('--panel').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && panel) meta.content = panel;
  for (const fn of [...subs]) fn({ ...current, resolved: mode });
}

export function getTheme() { return { ...current, resolved: resolvedMode() }; }

export function setTheme(patch) {
  current = normalise({ ...current, ...patch });
  save('theme', current);
  apply();
}

media?.addEventListener?.('change', () => { if (current.mode === 'system') apply(); });
window.addEventListener('storage', (e) => { if (e.key === 'arena:theme') { current = normalise(load('theme', {})); apply(); } });

export function useTheme() {
  const [t, setT] = useState(getTheme());
  useEffect(() => { subs.add(setT); return () => subs.delete(setT); }, []);
  return t;
}

apply();
