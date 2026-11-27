import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const BILDER = resolve(process.cwd(), 'public', 'bilder');
export const KORT_SIZES = '(min-width: 960px) 33vw, (min-width: 620px) 50vw, 100vw';

// Bredde og høyde fra webp-hodet, så srcset, width og height blir riktige.
function webpMaal(fil) {
  const b = readFileSync(fil);
  if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error(`Ikke en webp-fil: ${fil}`);
  }
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') {
    const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
    return [1 + (((b1 & 0x3f) << 8) | b0), 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))];
  }
  if (type === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  throw new Error(`Ukjent webp-variant i ${fil}`);
}

const lager = new Map();

// Alle webp-variantene av et bilde, sortert på bredde: [[bredde, url, høyde]].
export function varianter(navn) {
  if (!lager.has(navn)) {
    const moenster = new RegExp(`^${navn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-(\\d+)\\.webp$`);
    const funnet = readdirSync(BILDER)
      .filter((f) => moenster.test(f))
      .map((f) => {
        const [b, h] = webpMaal(resolve(BILDER, f));
        return [b, `/bilder/${f}`, h];
      })
      .sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : 1));
    if (!funnet.length) throw new Error(`Mangler bildevarianter for «${navn}» i public/bilder – kjør verktoy/lag_bilder.py`);
    lager.set(navn, funnet);
  }
  return lager.get(navn);
}

export const srcset = (navn) => varianter(navn).map(([b, u]) => `${u} ${b}w`).join(', ');
