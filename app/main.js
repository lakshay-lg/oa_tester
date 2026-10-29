// Entry point: load the content index, then mount the app.
import { html, render } from 'htm/preact';
import { loadIndex } from './lib/content.js';
import './lib/theme.js';

const root = document.getElementById('app');

function Failure({ error }) {
  return html`<div class="page"><div class="panel"><div class="empty">
    <h1 class="display">The site could not start</h1>
    <p>${String(error?.message || error)}</p>
    <p class="small">If you opened <code>index.html</code> straight from disk, serve the folder instead (for example <code>node tools/arena.mjs serve</code>): browsers block module scripts and fetches on <code>file://</code> pages.</p>
    <button type="button" class="btn" onClick=${() => location.reload()}>Reload</button>
  </div></div></div>`;
}

// The device-speed benchmark takes ~0.2 s of main-thread time; do it while the browser is idle.
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
idle(() => import('../engines/device.js').then((d) => d.deviceInfo()));

try {
  await loadIndex();
  const { App } = await import('./app.js');
  render(html`<${App} />`, root);
} catch (error) {
  console.error(error);
  render(html`<${Failure} error=${error} />`, root);
}
