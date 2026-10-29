# Vendored runtime files

Everything the site needs at runtime ships in this folder, so it keeps working without third-party CDNs
(Google Fonts is the only external request). Each folder keeps its upstream license.

| Folder | What | Version / source | License |
|---|---|---|---|
| `clang/` | Clang 8 + LLD compiled to WebAssembly, libc++ sysroot, in-memory FS (`*.gz` are gzip-compressed and inflated in the browser) | [binji/wasm-clang](https://github.com/binji/wasm-clang) @ `648c4a8` | Apache-2.0 with LLVM exceptions (`LICENSE`, `LICENSE.llvm`) |
| `clang/shared.mjs` | wasm-clang's JS driver, turned into an ES module | same commit, modified (see header) | Apache-2.0 |
| `pyodide/` | CPython 3.14 for WebAssembly (core runtime + standard library only) | Pyodide 314.0.7 (npm `pyodide`) | MPL-2.0 |
| `sqljs/` | SQLite compiled to WebAssembly | sql.js 1.15.2 | MIT |
| `codemirror/` | CodeMirror 6 + Lezer parsers + vim keymap, as unbundled ES modules mapped by the import map in `index.html` | @codemirror/* 6.x, @lezer/* 1.x, @replit/codemirror-vim 6.4.0 | MIT |
| `preact/htm-preact.js` | Preact 10 + hooks + htm, single-file standalone build | htm 3.1.1 (`preact/standalone.module.js`) | MIT / Apache-2.0 |
| `marked/` | Markdown renderer | marked 18.1.2 | MIT |

To update a package, replace its files and bump the version in this table. Engine files are cached by the
browser per URL, so changing a file name (or the `ENGINE_VERSION` in `engines/assets.js`) forces a re-download.
