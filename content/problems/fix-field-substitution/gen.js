const ALNUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const VALUE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./:-_ ';

function checksum(s) {
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
  return String(sum % 256).padStart(3, '0');
}

/** A well-formed message with correct tags 9 and 10. */
export function fixMessage(fields) {
  const body = fields.map(([t, v]) => `${t}=${v}|`).join('');
  const head = `8=FIX.4.4|9=${body.length}|`;
  return `${head}${body}10=${checksum(head + body)}|`;
}

function randomValue(rng, maxLen) {
  let v = rng.string(rng.int(1, maxLen), VALUE_CHARS);
  if (rng.bool(0.1)) v += '=' + rng.string(rng.int(1, 3), ALNUM); // values may contain '='
  return v;
}

/**
 * n messages, m mappings. Each message mixes the target tag, look-alike tags (prefixes/extensions of
 * the target) and ordinary tags; values are mapping keys about half the time.
 */
export function random(rng, { n, m, maxFields, tag = 131, maxLen = 8, brokenRate = 0.1 }) {
  const keys = rng.distinct(m, 1, 1000000).map(String);
  const keySet = new Set(keys);
  const mappings = keys.map((k) => [k, randomValue(rng, maxLen * 2)]);
  const lookalikes = [String(tag * 10), String(tag).slice(0, -1) || '1', `${tag}0`, String(tag + 1)];
  const messages = rng.array(n, () => {
    const fields = [['35', rng.pick(['S', 'D', '8', '0'])]];
    const extra = rng.int(1, maxFields);
    for (let f = 0; f < extra; f++) {
      const r = rng.float();
      const t = r < 0.35 ? String(tag) : r < 0.55 ? rng.pick(lookalikes) : String(rng.int(11, 999));
      const v = rng.bool(0.5) ? rng.pick(keys) : randomValue(rng, maxLen);
      fields.push([t, v]);
    }
    let msg = fixMessage(fields);
    // Some untouched messages carry wrong 9/10 values: they must still be echoed verbatim.
    if (!fields.some(([t, v]) => t === String(tag) && keySet.has(v)) && rng.bool(brokenRate)) msg = msg.replace(/\|9=\d+\|/, '|9=999|');
    return msg;
  });
  return { fixTag: tag, mappings, FIXMessages: messages };
}

/** Hand-written edge cases: messages given as field lists (tags 8, 9, 10 are added) or raw strings. */
export function fromFields(rng, { tag, mappings, messages }) {
  return { fixTag: tag, mappings, FIXMessages: messages.map((m) => (typeof m === 'string' ? m : fixMessage(m))) };
}
