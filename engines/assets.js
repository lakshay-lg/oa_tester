// Downloads engine files once, keeps them in Cache Storage, reports progress, and inflates .gz files.
export const ENGINE_VERSION = '1';
const CACHE = `arena-engines-v${ENGINE_VERSION}`;
export const VENDOR = new URL('../vendor/', import.meta.url);

async function openCache() {
  try {
    if (!('caches' in self)) return null;
    const cache = await caches.open(CACHE);
    // Drop caches left by older engine versions.
    for (const name of await caches.keys()) if (name.startsWith('arena-engines-') && name !== CACHE) caches.delete(name);
    return cache;
  } catch { return null; }
}

async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * @param {string} path relative to vendor/
 * @param {(p: {path: string, loaded: number, total: number, cached: boolean}) => void} [onProgress]
 */
export async function fetchAsset(path, onProgress) {
  const url = new URL(path, VENDOR).href;
  const cache = await openCache();
  let resp = cache ? await cache.match(url) : null;
  const cached = !!resp;
  if (!resp) {
    resp = await fetch(url);
    if (!resp.ok) throw new Error(`could not download ${path} (HTTP ${resp.status})`);
    if (cache) { try { await cache.put(url, resp.clone()); } catch { /* quota: fine, the HTTP cache still helps */ } }
  }
  const total = Number(resp.headers.get('content-length')) || 0;
  let bytes;
  if (!resp.body || !onProgress) bytes = new Uint8Array(await resp.arrayBuffer());
  else {
    const reader = resp.body.getReader();
    const chunks = [];
    let loaded = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.length;
      onProgress({ path, loaded, total, cached });
    }
    bytes = new Uint8Array(loaded);
    let off = 0;
    for (const c of chunks) { bytes.set(c, off); off += c.length; }
  }
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = await inflate(bytes);
  return bytes;
}

/** Small binary blobs we build ourselves (the precompiled header) live in the same cache. */
export async function cacheGet(key) {
  const cache = await openCache();
  const resp = cache && (await cache.match(new URL(`_generated/${key}`, VENDOR).href));
  return resp ? new Uint8Array(await resp.arrayBuffer()) : null;
}

export async function cachePut(key, bytes) {
  const cache = await openCache();
  if (!cache) return;
  try { await cache.put(new URL(`_generated/${key}`, VENDOR).href, new Response(bytes, { headers: { 'content-type': 'application/octet-stream' } })); } catch { /* ignore */ }
}

export async function clearEngineCache() {
  if (!('caches' in self)) return;
  for (const name of await caches.keys()) if (name.startsWith('arena-engines-')) await caches.delete(name);
}

export async function engineCacheSize() {
  if (!('caches' in self)) return 0;
  const cache = await caches.open(CACHE);
  let total = 0;
  for (const req of await cache.keys()) {
    const r = await cache.match(req);
    const len = Number(r.headers.get('content-length'));
    total += len || (await r.clone().arrayBuffer()).byteLength;
  }
  return total;
}
