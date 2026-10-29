// Starter code shown in the editor for a fresh attempt. A problem can override either language
// with starter.cpp / starter.py in its folder.
import { cppType, pyType, cppDefault, pyDefault, usesType } from './types.js';
import { CPP_NODE_DEFS } from './harness-cpp.js';

const PY_HEADER = 'from typing import List, Optional, Dict, Tuple\nimport sys, math, heapq, bisect, itertools, functools\nfrom collections import Counter, defaultdict, deque\n';

function cppParam(p, passing, longName) {
  if (p.cpp) return `${p.cpp} ${p.name}`;
  const base = cppType(p.t, longName);
  const scalar = ['int', 'long', 'double', 'bool', 'char'].includes(p.t.k) || p.t.k === 'listnode' || p.t.k === 'treenode';
  if (scalar || passing === 'value') return `${base} ${p.name}`;
  if (passing === 'cref') return `const ${base}& ${p.name}`;
  return `${base}& ${p.name}`;
}

const nodeComments = (types, lang) => {
  const out = [];
  if (types.some((t) => usesType(t, 'listnode'))) {
    out.push(lang === 'cpp'
      ? '/**\n * Definition for singly-linked list (provided by the judge):\n' + CPP_NODE_DEFS.listnode.split('\n').map((l) => ' * ' + l).join('\n') + '\n */'
      : '# Definition for singly-linked list (provided by the judge):\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next');
  }
  if (types.some((t) => usesType(t, 'treenode'))) {
    out.push(lang === 'cpp'
      ? '/**\n * Definition for a binary tree node (provided by the judge):\n' + CPP_NODE_DEFS.treenode.split('\n').map((l) => ' * ' + l).join('\n') + '\n */'
      : '# Definition for a binary tree node (provided by the judge):\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right');
  }
  return out.length ? out.join('\n') + '\n\n' : '';
};

export function cppSignatureLine(sig) {
  const longName = sig.cppLong || 'long long';
  const params = sig.params.map((p) => cppParam(p, sig.cppParams || 'ref', longName)).join(', ');
  return `${cppType(sig.ret, longName)} ${sig.name}(${params})`;
}

export function pySignatureLine(sig) {
  const self = sig.style === 'class' ? ['self'] : [];
  const params = [...self, ...sig.params.map((p) => `${p.name}: ${pyType(p.t)}`)].join(', ');
  return `def ${sig.name}(${params}) -> ${pyType(sig.ret)}:`;
}

export function cppStarter(problem, sig) {
  if (problem.mode === 'stdio') {
    return '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    return 0;\n}\n';
  }
  if (problem.mode === 'design') {
    const longName = sig.cppLong || 'long long';
    const ctor = sig.ctor.params.map((p) => cppParam(p, sig.cppParams || 'ref', longName)).join(', ');
    const methods = Object.entries(sig.methods).map(([name, m]) => {
      const ps = m.params.map((p) => cppParam(p, sig.cppParams || 'ref', longName)).join(', ');
      const def = cppDefault(m.ret);
      return `    ${cppType(m.ret, longName)} ${name}(${ps}) {\n        ${def ? `return ${def};` : ''}\n    }`;
    }).join('\n\n');
    const types = [...sig.ctor.params.map((p) => p.t), ...Object.values(sig.methods).flatMap((m) => [...m.params.map((p) => p.t), m.ret])];
    return `${nodeComments(types, 'cpp')}class ${sig.className} {\npublic:\n    ${sig.className}(${ctor}) {\n\n    }\n\n${methods}\n};\n`;
  }
  const def = cppDefault(sig.ret);
  const types = [...sig.params.map((p) => p.t), sig.ret];
  const body = (pad) => `${pad}// write your code here\n${def ? `${pad}return ${def};\n` : ''}`;
  if (sig.style === 'class') {
    return `${nodeComments(types, 'cpp')}class Solution {\npublic:\n    ${cppSignatureLine(sig)} {\n${body('        ')}    }\n};\n`;
  }
  return `#include <bits/stdc++.h>\nusing namespace std;\n\n${nodeComments(types, 'cpp')}${cppSignatureLine(sig)} {\n${body('    ')}}\n`;
}

export function pyStarter(problem, sig) {
  if (problem.mode === 'stdio') {
    return 'import sys\n\n\ndef main():\n    data = sys.stdin.read().split()\n\n\nmain()\n';
  }
  if (problem.mode === 'design') {
    const ctor = ['self', ...sig.ctor.params.map((p) => `${p.name}: ${pyType(p.t)}`)].join(', ');
    const methods = Object.entries(sig.methods).map(([name, m]) => {
      const ps = ['self', ...m.params.map((p) => `${p.name}: ${pyType(p.t)}`)].join(', ');
      return `    def ${name}(${ps}) -> ${pyType(m.ret)}:\n        ${pyDefault(m.ret) ? `return ${pyDefault(m.ret)}` : 'pass'}`;
    }).join('\n\n');
    const types = [...sig.ctor.params.map((p) => p.t), ...Object.values(sig.methods).flatMap((m) => [...m.params.map((p) => p.t), m.ret])];
    return `${PY_HEADER}\n${nodeComments(types, 'py')}class ${sig.className}:\n    def __init__(${ctor}):\n        pass\n\n${methods}\n`;
  }
  const def = pyDefault(sig.ret);
  const types = [...sig.params.map((p) => p.t), sig.ret];
  if (sig.style === 'class') {
    return `${PY_HEADER}\n${nodeComments(types, 'py')}class Solution:\n    ${pySignatureLine(sig)}\n        ${def ? `return ${def}` : 'pass'}\n`;
  }
  return `${PY_HEADER}\n${nodeComments(types, 'py')}${pySignatureLine(sig)}\n    # write your code here\n    ${def ? `return ${def}` : 'pass'}\n`;
}
