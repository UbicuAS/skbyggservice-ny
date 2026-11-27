import { FIRMA, KORTNAVN } from '../data/firma.mjs';

export function GET() {
  const data = {
    name: FIRMA,
    short_name: KORTNAVN,
    lang: 'nb-NO',
    start_url: '/',
    display: 'browser',
    background_color: '#0d0c0a',
    theme_color: '#0d0c0a',
    icons: [{ src: '/merkevare/favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
  return new Response(JSON.stringify(data, null, 1) + '\n');
}
