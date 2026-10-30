// Hash routing (#/problems?company=x), so the site works from any GitHub Pages sub-path.
import { useEffect, useState } from 'htm/preact';

export function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { path: '/' + parts.join('/'), parts, query: Object.fromEntries(new URLSearchParams(qs)) };
}

/** Builds "#/a/b?x=1" from path parts and a query object (empty values are dropped). */
export function href(path, query = {}) {
  const q = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null && v !== false));
  // ":" and "," are fine in a fragment; leaving them readable keeps links like ?list=sheet:cses legible.
  const s = q.toString().replace(/%3A/gi, ':').replace(/%2C/gi, ',');
  return '#' + path + (s ? '?' + s : '');
}

export function navigate(to, { replace = false } = {}) {
  const target = to.startsWith('#') ? to : '#' + to;
  if (replace) history.replaceState(null, '', target), window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = target;
}

/** Updates only the query string, without adding a history entry. */
export function setQuery(patch) {
  const r = parseHash();
  navigate(href(r.path, { ...r.query, ...patch }), { replace: true });
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash());
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
