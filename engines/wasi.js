// Minimal WASI host for compiled user programs: stdin, stdout, stderr, and fd 3 for judge results.
// Both `wasi_snapshot_preview1` and the older `wasi_unstable` namespace (clang 8) are provided.

export class ProcExit extends Error {
  constructor(code) { super(`exit(${code})`); this.code = code; }
}
export class OutputLimit extends Error {
  constructor() { super('output limit exceeded'); }
}

const E = { SUCCESS: 0, BADF: 8, INVAL: 28, NOSYS: 52, SPIPE: 70 };

/**
 * @param {object} o
 * @param {Uint8Array} o.stdin
 * @param {(fd: number, bytes: Uint8Array) => void} o.onWrite
 * @param {number} o.outputLimit bytes allowed on fds 1+2 together
 */
export function createWasi({ args = ['main'], env = {}, stdin = new Uint8Array(0), onWrite = () => {}, outputLimit = 1 << 26, now = () => performance.now() } = {}) {
  let memory = null;
  let stdinPos = 0;
  let written = 0;
  const enc = new TextEncoder();
  const argBytes = args.map((a) => enc.encode(a + '\0'));
  const envBytes = Object.entries(env).map(([k, v]) => enc.encode(`${k}=${v}\0`));
  const view = () => new DataView(memory.buffer);
  const bytes = () => new Uint8Array(memory.buffer);

  const writeStrings = (list, ptrs, buf) => {
    const v = view(), b = bytes();
    for (const s of list) { v.setUint32(ptrs, buf, true); ptrs += 4; b.set(s, buf); buf += s.length; }
    return E.SUCCESS;
  };
  const sizes = (list, countPtr, sizePtr) => {
    const v = view();
    v.setUint32(countPtr, list.length, true);
    v.setUint32(sizePtr, list.reduce((s, x) => s + x.length, 0), true);
    return E.SUCCESS;
  };

  const impl = {
    args_get: (argv, buf) => writeStrings(argBytes, argv, buf),
    args_sizes_get: (c, s) => sizes(argBytes, c, s),
    environ_get: (ptrs, buf) => writeStrings(envBytes, ptrs, buf),
    environ_sizes_get: (c, s) => sizes(envBytes, c, s),
    clock_res_get: (id, out) => { view().setBigUint64(out, 1000n, true); return E.SUCCESS; },
    clock_time_get: (id, precision, out) => {
      const ns = id === 0 ? BigInt(Date.now()) * 1000000n : BigInt(Math.round(now() * 1e6));
      view().setBigUint64(out, ns, true);
      return E.SUCCESS;
    },
    fd_write: (fd, iovs, iovsLen, nwritten) => {
      if (fd < 1 || fd > 3) return E.BADF;
      const v = view();
      let total = 0;
      for (let i = 0; i < iovsLen; i++) {
        const ptr = v.getUint32(iovs + i * 8, true);
        const len = v.getUint32(iovs + i * 8 + 4, true);
        if (len) {
          if (fd !== 3) { written += len; if (written > outputLimit) throw new OutputLimit(); }
          onWrite(fd, bytes().slice(ptr, ptr + len));
        }
        total += len;
      }
      v.setUint32(nwritten, total, true);
      return E.SUCCESS;
    },
    fd_read: (fd, iovs, iovsLen, nread) => {
      if (fd !== 0) return E.BADF;
      const v = view();
      let total = 0;
      for (let i = 0; i < iovsLen && stdinPos < stdin.length; i++) {
        const ptr = v.getUint32(iovs + i * 8, true);
        const len = v.getUint32(iovs + i * 8 + 4, true);
        const n = Math.min(len, stdin.length - stdinPos);
        bytes().set(stdin.subarray(stdinPos, stdinPos + n), ptr);
        stdinPos += n; total += n;
        if (n < len) break;
      }
      v.setUint32(nread, total, true);
      return E.SUCCESS;
    },
    fd_fdstat_get: (fd, out) => {
      if (fd > 3) return E.BADF;
      const v = view();
      v.setUint8(out, 2); // character device
      v.setUint16(out + 2, 0, true);
      v.setBigUint64(out + 8, 0xffffffffffffffffn, true);
      v.setBigUint64(out + 16, 0xffffffffffffffffn, true);
      return E.SUCCESS;
    },
    fd_fdstat_set_flags: () => E.SUCCESS,
    fd_filestat_get: (fd, out) => {
      if (fd > 3) return E.BADF;
      bytes().fill(0, out, out + 64);
      view().setUint8(out + 16, 2);
      return E.SUCCESS;
    },
    fd_prestat_get: () => E.BADF,
    fd_prestat_dir_name: () => E.BADF,
    fd_seek: () => E.SPIPE,
    fd_tell: () => E.SPIPE,
    fd_close: () => E.SUCCESS,
    fd_sync: () => E.SUCCESS,
    fd_datasync: () => E.SUCCESS,
    proc_exit: (code) => { throw new ProcExit(code); },
    proc_raise: (sig) => { throw new ProcExit(128 + sig); },
    random_get: (buf, len) => {
      const b = bytes();
      for (let off = 0; off < len; off += 65536) {
        const n = Math.min(65536, len - off);
        const tmp = new Uint8Array(n);
        crypto.getRandomValues(tmp);
        b.set(tmp, buf + off);
      }
      return E.SUCCESS;
    },
    sched_yield: () => E.SUCCESS,
    poll_oneoff: () => E.NOSYS,
  };
  const ns = new Proxy(impl, { get: (t, name) => (name in t ? t[name] : () => E.NOSYS) });
  return {
    imports: { wasi_snapshot_preview1: ns, wasi_unstable: ns },
    setMemory(m) { memory = m; },
  };
}
