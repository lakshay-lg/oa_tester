const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

// random: each node hangs from a random earlier node (w > 0: from one of the w previous ones), depth ≤ 2500;
// deep: a spine of up to 5000 nodes, the rest hang from random spine nodes; brooms: chains of up to 2500 nodes
// from the root; star; binary; path: one chain of n nodes (only for problems solved without recursion).
function parents(rng, n, shape = 'random', w = 0) {
  const par = new Int32Array(n), depth = new Int32Array(n);
  par[0] = -1;
  for (let i = 1; i < n; i++) {
    let p;
    if (shape === 'deep') p = i < 5000 ? i - 1 : rng.int(0, Math.min(n, 5000) - 1);
    else if (shape === 'brooms') p = (i - 1) % 2500 === 0 ? 0 : i - 1;
    else if (shape === 'star') p = 0;
    else if (shape === 'binary') p = (i - 1) >> 1;
    else if (shape === 'path') p = i - 1;
    else {
      p = rng.int(w ? Math.max(0, i - w) : 0, i - 1);
      while (depth[p] >= 2500) p = par[p];
    }
    par[i] = p;
    depth[i] = depth[p] + 1;
  }
  return par;
}

// Random labels 1 … n; keepRoot puts label 1 on the root.
function shuffledLabels(rng, n, keepRoot) {
  const label = rng.perm(n, 1);
  if (keepRoot) {
    const i = label.indexOf(1);
    [label[0], label[i]] = [label[i], label[0]];
  }
  return label;
}

// Random labels with the root as 1 and every parent numbered below its children (a random top-down order).
function topLabels(rng, par) {
  const n = par.length, kids = Array.from({ length: n }, () => []);
  for (let i = 1; i < n; i++) kids[par[i]].push(i);
  const label = new Int32Array(n), ready = [0];
  for (let next = 1; ready.length; next++) {
    const j = rng.int(0, ready.length - 1), v = ready[j];
    ready[j] = ready[ready.length - 1];
    ready.pop();
    label[v] = next;
    for (const c of kids[v]) ready.push(c);
  }
  return label;
}

// Every edge as "a b", in random order and orientation.
function edgeLines(rng, par, label) {
  const out = [];
  for (let i = 1; i < par.length; i++) out.push(rng.bool() ? `${label[i]} ${label[par[i]]}` : `${label[par[i]]} ${label[i]}`);
  return rng.shuffle(out);
}

// The boss of nodes 2 … n, in label order.
function bossLine(par, label) {
  const boss = new Array(par.length - 1);
  for (let i = 1; i < par.length; i++) boss[label[i] - 2] = label[par[i]];
  return boss.join(' ');
}

// Values in [1, hi]; updates "1 s x" with probability upd, otherwise questions "2 a b" (the last query is a
// question). Node 1 is the root.
export function tree(rng, { n, nMin, q, shape = 'random', w = 0, hi = 1000000000, upd = 0.5 }) {
  const len = size(rng, n, nMin), cnt = q ?? len, par = parents(rng, len, shape, w);
  const edges = edgeLines(rng, par, shuffledLabels(rng, len, true));
  const qs = rng.array(cnt, (i) => (i < cnt - 1 && rng.bool(upd) ? `1 ${rng.int(1, len)} ${rng.int(1, hi)}` : `2 ${rng.int(1, len)} ${rng.int(1, len)}`));
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${edges.map((e) => e + '\n').join('')}${qs.join('\n')}\n`;
}
