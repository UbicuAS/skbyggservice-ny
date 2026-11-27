import { defineConfig } from 'astro/config';
import { DOMENE } from './src/data/firma.mjs';

export default defineConfig({
  site: DOMENE,
  build: {
    format: 'directory',
    // Innholdssikkerheten (CSP) tillater ikke inline stil.
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  // Verktøylinja legger inn inline-skript som CSP blokkerer.
  devToolbar: { enabled: false },
});
