import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defaultTreeAdapter, parse, type DefaultTreeAdapterTypes } from 'parse5';

const output = resolve('out');
const files = await readdir(output, { recursive: true, withFileTypes: true });

function* descendants(node: DefaultTreeAdapterTypes.Node): Generator<DefaultTreeAdapterTypes.Node> {
  yield node;
  if ('childNodes' in node) {
    for (const child of node.childNodes) yield* descendants(child);
  }
}

for (const file of files) {
  if (!file.isFile() || !file.name.endsWith('.html')) continue;

  const path = resolve(file.parentPath, file.name);
  const html = await readFile(path, 'utf8');
  const dom = parse(html, { sourceCodeLocationInfo: true });
  const nodes = Array.from(descendants(dom)).filter(defaultTreeAdapter.isElementNode);
  const head = nodes.find((node) => node.tagName === 'head');
  const headStart = head?.sourceCodeLocation?.startTag;
  if (!head || !headStart) throw new Error(`No HTML head found in ${path}`);
  const hashes = new Set<string>();

  for (const node of nodes) {
    if (node.tagName !== 'script' || node.attrs.some(({ name }) => name === 'src')) continue;
    const text = node.childNodes.filter(defaultTreeAdapter.isTextNode).map(({ value }) => value).join('');
    if (text) hashes.add(`'sha256-${createHash('sha256').update(text).digest('base64')}'`);
  }

  // This attribute comes from the validated origin rendered by the status page.
  const backendOrigin = nodes.find((node) => node.tagName === 'main')
    ?.attrs.find(({ name }) => name === 'data-backend-origin')?.value;
  const analyticsEndpoint = nodes.find((node) => node.tagName === 'script' &&
    node.attrs.some(({ name, value }) => name === 'src' && value === 'https://gc.zgo.at/count.js'))
    ?.attrs.find(({ name }) => name === 'data-goatcounter')?.value;
  const connectSources = [
    backendOrigin && new URL(backendOrigin).origin,
    analyticsEndpoint && new URL(analyticsEndpoint).origin,
  ].filter(Boolean);
  const imageOrigins = new Set<string>();
  for (const node of nodes) {
    if (node.tagName !== 'img') continue;
    const source = node.attrs.find(({ name }) => name === 'src')?.value;
    if (source?.startsWith('https://')) imageOrigins.add(new URL(source).origin);
  }
  const policy = [
    "default-src 'self'",
    ['script-src', "'self'", ...hashes, ...(analyticsEndpoint ? ['https://gc.zgo.at'] : [])].join(' '),
    "style-src 'self' 'unsafe-inline'",
    ["img-src", "'self'", "data:", ...imageOrigins, ...(analyticsEndpoint ? [analyticsEndpoint] : [])].join(' '),
    ...(connectSources.length ? [`connect-src 'self' ${connectSources.join(' ')}`] : []),
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  // Keep the encoding declaration early and apply the policy before any script.
  const charset = head.childNodes.find((node) =>
    defaultTreeAdapter.isElementNode(node) && node.tagName === 'meta' && node.attrs.some(({ name }) => name === 'charset'),
  );
  const offset = charset?.sourceCodeLocation?.endOffset ?? headStart.endOffset;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  await writeFile(path, html.slice(0, offset) + meta + html.slice(offset));
}
