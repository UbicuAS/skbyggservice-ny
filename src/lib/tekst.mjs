import { FIRMA, POSTSTED } from '../data/firma.mjs';

export const esc = (t) =>
  String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');

export const nr = (i) => String(i).padStart(2, '0');

// Lange ord som ellers sprenger bredden på smale mobiler (320–375 px).
const MYKE_DELINGER = {
  Etterisolering: 'Etter&shy;isolering',
  Massetransport: 'Masse&shy;transport',
  Rehabilitering: 'Rehabili&shy;tering',
  Garasjebygg: 'Garasje&shy;bygg',
};

// Escaper og legger inn myke orddelinger – bare til synlige overskrifter (set:html).
export function myk(tekst) {
  let ut = esc(tekst);
  for (const [ord, delt] of Object.entries(MYKE_DELINGER)) ut = ut.replaceAll(ord, delt);
  return ut;
}

// «Hamar · 2026 · 4 bilder» – sted bare der det finnes.
export function prosjektmeta(p, bilder = true) {
  const deler = [p.sted, p.tid];
  if (bilder) deler.push(`${p.bilder.length} bilder`);
  return deler.filter(Boolean).join(' · ');
}

// Metabeskrivelse: tittel, sted, hvem – og så de første arbeidsoperasjonene som får plass.
export function prosjektbeskrivelse(p, stedTekst, maks = 158) {
  let tekst = `${p.tittel}${stedTekst}, utført av ${FIRMA} fra ${POSTSTED}.`;
  const arbeid = (p.arbeid ?? []).map((a) => a.replace(/\.+$/, ''));
  if (arbeid.length && `${tekst} ${arbeid[0]}.`.length <= maks) {
    tekst = `${tekst} ${arbeid[0]}`;
    for (const a of arbeid.slice(1)) {
      const neste = `${tekst}, ${a[0].toLowerCase()}${a.slice(1)}`;
      if (neste.length + 1 > maks) break;
      tekst = neste;
    }
    tekst += '.';
  }
  return tekst;
}
