import { DOMENE, FORHANDSVISNING } from '../data/firma.mjs';

// I forhåndsvisningen med vilje INGEN Disallow. Hver side har noindex i <head>,
// og Google ser bare det merket hvis den får hente siden. En Disallow ville gjort
// merket usynlig, og en lenke fra et annet sted kunne da fått adressen inn i
// søkeresultatene likevel (Googles egen dokumentasjon om noindex).
export function GET() {
  const tekst = FORHANDSVISNING
    ? '# Forhåndsvisning – ikke en side i drift.\n' +
      '# Hver side har <meta name="robots" content="noindex">.\n' +
      'User-agent: *\n' +
      'Allow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${DOMENE}/sitemap.xml\n`;
  return new Response(tekst);
}
