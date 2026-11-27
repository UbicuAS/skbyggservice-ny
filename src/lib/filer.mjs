import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OFFENTLIG = resolve(process.cwd(), 'public');

// Kort hash av en fils innhold, brukt som versjon i URL-en. GitHub Pages har
// kort cache, og uten versjon kan nettleseren vise en gammel kopi.
export function versjonert(rel) {
  const hash = createHash('sha256').update(readFileSync(resolve(OFFENTLIG, rel))).digest('hex');
  return `/${rel}?v=${hash.slice(0, 10)}`;
}

export function svgMaal(rel) {
  const topp = readFileSync(resolve(OFFENTLIG, rel), 'utf-8').slice(0, 400);
  const b = topp.match(/width="([0-9.]+)"/);
  const h = topp.match(/height="([0-9.]+)"/);
  if (!b || !h) throw new Error(`Mangler width/height i ${rel}`);
  return [Math.round(Number(b[1])), Math.round(Number(h[1]))];
}
