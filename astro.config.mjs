import { defineConfig } from 'astro/config';
import { DOMENE } from './src/data/firma.mjs';
import etterbygg from './src/lib/etterbygg.mjs';

export default defineConfig({
  site: DOMENE,
  integrations: [etterbygg()],
  build: {
    format: 'directory',
    // Innholdssikkerheten (CSP) tillater ikke inline stil.
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  // Verktøylinja legger inn inline-skript som CSP blokkerer.
  devToolbar: { enabled: false },
});
