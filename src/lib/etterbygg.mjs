// Skriver sitemap.xml og (bare i drift) llms.txt etter at sidene er bygget.
// Datoen i sitemapen oppdateres bare når siden faktisk har endret innhold:
// verktoy/sitemap-datoer.json holder innholdshash og dato per side.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import {
  ANSATTE, DOMENE, EPOST, FACEBOOK, FIRMA, FORHANDSVISNING, FYLKE, GASELLE_AAR, KOMMUNE,
  ORGNR, POSTSTED, SENTRAL_GODKJENNING as G, STIFTET, TJENESTER, TLF_VIS, UBICU_URL,
} from '../data/firma.mjs';

const DATOFIL = resolve(process.cwd(), 'verktoy', 'sitemap-datoer.json');

function prosjekter() {
  return JSON.parse(readFileSync(resolve(process.cwd(), 'src', 'data', 'prosjekter.json'), 'utf-8')).prosjekter;
}

function sitemap(ut) {
  const sider = ['/', '/prosjekter/', '/samarbeidspartnere/', '/personvern/',
    ...prosjekter().map((p) => `/prosjekter/${p.slug}/`)];
  const lagret = existsSync(DATOFIL) ? JSON.parse(readFileSync(DATOFIL, 'utf-8')) : {};
  const modus = FORHANDSVISNING ? 'forhandsvisning' : 'drift';
  const gamle = lagret[modus] ?? {};
  const idag = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' });
  const nye = {};
  for (const s of sider) {
    const fil = resolve(ut, s === '/' ? 'index.html' : `${s.replace(/^\/|\/$/g, '')}/index.html`);
    const hash = createHash('sha256').update(readFileSync(fil)).digest('hex').slice(0, 16);
    const forrige = gamle[s];
    nye[s] = forrige && forrige.hash === hash ? forrige : { hash, dato: idag };
  }
  lagret[modus] = nye;
  writeFileSync(DATOFIL, JSON.stringify(lagret, null, 1) + '\n', 'utf-8');
  const rader = sider.map((s) => `<url><loc>${DOMENE}${s}</loc><lastmod>${nye[s].dato}</lastmod></url>`).join('\n');
  writeFileSync(resolve(ut, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${rader}\n</urlset>\n`, 'utf-8');
}

// Kort faktaside for AI-tjenester (llmstxt.org). Bare i drift – forhåndsvisningen
// skal ikke gi AI-tjenester en adresse som forsvinner.
function llms(ut) {
  if (FORHANDSVISNING) return;
  const rent = (t) => t.replaceAll('&shy;', '');
  const tjenester = TJENESTER.map(([, t, x]) => `- **${rent(t)}:** ${x}`).join('\n');
  const liste = prosjekter().map((p) => `- [${p.tittel}](${DOMENE}/prosjekter/${p.slug}/)`).join('\n');
  const tekst = `# ${FIRMA}

> Snekker- og tømrerfirma fra ${POSTSTED} i ${KOMMUNE} (${FYLKE}). Nybygg, tilbygg, rehabilitering,
> graving, drenering og massetransport for private og bedrifter.

- Organisasjonsnummer: ${ORGNR}
- Etablert: ${STIFTET} · Ansatte: ${ANSATTE}
- Område: ${KOMMUNE}, Hamar og ${FYLKE}
- Sentralt godkjent av Direktoratet for byggkvalitet som utførende i tiltaksklasse ${G.tiltaksklasse}: ${G.omraader.map((o) => o.toLowerCase()).join(', ')}. Se ${G.register}
- Gaselle-bedrift ${GASELLE_AAR} (Dagens Næringsliv)
- Byggesøknader og tegninger i samarbeid med Ubicu AS (${UBICU_URL})
- Telefon: ${TLF_VIS} · E-post: ${EPOST}
- Facebook: ${FACEBOOK}

## Tjenester

${tjenester}

## Sider

- [Forside](${DOMENE}/)
- [Prosjekter](${DOMENE}/prosjekter/)
- [Samarbeidspartnere](${DOMENE}/samarbeidspartnere/)
- [Personvern](${DOMENE}/personvern/)

## Prosjekter

${liste}
`;
  writeFileSync(resolve(ut, 'llms.txt'), tekst, 'utf-8');
}

export default function etterbygg() {
  return {
    name: 'skbyggservice-etterbygg',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const ut = fileURLToPath(dir);
        sitemap(ut);
        llms(ut);
      },
    },
  };
}
