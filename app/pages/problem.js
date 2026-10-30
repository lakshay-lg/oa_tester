import { html } from 'htm/preact';
import { problemMeta } from '../lib/content.js';
import { useDocumentTitle } from '../ui.js';
import { Workspace } from '../workspace/workspace.js';

export function ProblemPage({ id, route }) {
  const meta = problemMeta(id);
  useDocumentTitle(meta ? meta.title : 'Problem');
  return html`<${Workspace} id=${id} query=${route?.query} />`;
}
