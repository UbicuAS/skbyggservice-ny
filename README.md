# SK Byggservice AS – ny nettside

Forslag til ny nettside for **SK Byggservice AS** (org.nr. 925 496 774), laget
av Ubicu AS.

- **Forhåndsvisning:** https://skbyggservice.ubicu.cloud/ (GitHub Pages).
  Blir **testside** etter lansering, der kunden ser og godkjenner endringer
  før de legges ut på domenet.
- **Kundens domene:** skbyggservice.no – parkert hos Domeneshop, ingen side i
  drift (kontrollert 19. okt 2026). **Ikke rørt.** Siden skal ligge på et
  webhotell hos Domeneshop. DNS og e-post røres ikke.

Bygget med **Astro** (fra 27. nov 2026, Marius: Astro på alle nettsider).
Resultatet er fortsatt ren statisk HTML i `dist/`. Før det var byggesteget
`bygg.py`, som finnes i historikken. Astro-utgaven ble kontrollert mot den:
alle 17 sidene er like i tagger, attributter og tekst, og `robots.txt`,
`sitemap.xml` og `site.webmanifest` er byte-like.

---

## ⚠️ Forhåndsvisning kontra drift – én bryter

`FORHANDSVISNING` i `src/data/firma.mjs` styrer alt som skiller forhåndsvisningen
fra en side i drift:

| | Forhåndsvisning (`True`) | Drift (`False`) |
|---|---|---|
| `<meta name="robots">` | `noindex, nofollow, noarchive` | `index, follow …` |
| `robots.txt` | ingen sitemap | med sitemap |
| Domene i canonical, OG, sitemap, JSON-LD | skbyggservice.ubicu.cloud | skbyggservice.no |
| Banner over toppfeltet | «Forhåndsvisning – utkast, ikke publisert» | borte |

**robots.txt har med vilje ingen `Disallow` i forhåndsvisningen.** Google ser
bare `noindex`-merket hvis den får hente siden. Med `Disallow` kunne adressen
havnet i søk likevel, uten innhold, hvis noen lenker til den.

GitHub Pages kan ikke sette HTTP-headere. Derfor står både `noindex` og
innholdssikkerheten (CSP) som meta-tagger.

### Lansering

1. Kunden godkjenner tekst, bilder og logo.
2. Kontaktskjemaet kobles til en mottaker (`SKJEMA_AKTIVT`, se under).
3. Bygget lager to utgaver (gjøres ved lansering, i dag bare én):
   - **testutgave** i `dist/`, som vises på skbyggservice.ubicu.cloud:
     `noindex`, banner «Testversjon», ubicu.cloud i canonical/OG/JSON-LD
   - **driftsutgave** i en egen mappe utenfor repoet: indekserbar, uten banner,
     skbyggservice.no i canonical/OG/sitemap/JSON-LD
4. Legg ut driftsutgaven på kundens domene etter Ubicus metode for statiske
   sider på webhotell.
5. GitHub Pages og DNS-raden `skbyggservice` i ubicu.cloud **blir stående**,
   fordi forhåndsvisningen blir testside. Skal testsiden en dag legges ned,
   skrus Pages av og DNS-raden slettes **samtidig**, så det ikke blir en
   hengende CNAME.

### Endringer etter lansering

1. Endringen lastes opp til GitHub og vises på testsiden.
2. Kunden ser den og godkjenner den.
3. Driftsutgaven bygges fra samme commit og legges ut på skbyggservice.no.
   Forrige versjon arkiveres på webhotellet.
4. Commiten merkes med en tag `drift-ÅÅÅÅ-MM-DD`.

Kontaktskjemaet og `.htaccess` virker bare på webhotellet og testes der, ikke
på testsiden.

## Kontaktskjemaet

`SKJEMA_AKTIVT = false` (i `src/data/firma.mjs`): skjemaet sender ingenting.
Knappen er ikke en send-knapp, og skriptet viser en beskjed om å ringe eller
sende e-post. Ingen opplysninger forlater nettleseren. Før lansering trengs en
mottaker på serveren (PHP på webhotellet, med spamvern), og så settes bryteren
til `true`.

## Bygge og kontrollere

Krever Node 22.12 eller nyere, og Python med Pillow til kontrollen.

```bash
npm ci
npm run build                  # skriver siden til dist/
python verktoy/kontroller.py   # stopper ved feil – kjør før hver push
```

**Bygg ikke på `Z:`.** `node_modules` er ca. 140 MB og hører ikke hjemme på
delingen. Bygg i en kopi på `C:`. Den lokale forhåndsvisningen
(`preview.py skbyggservice`) serverer `dist/`, så kopier det bygde resultatet
dit før du ser på det.

Bygget stopper hvis den sentrale godkjenningen har gått ut, og varsler 60
dager før (`sjekkGodkjenning()` i `src/data/firma.mjs`).

## Utlegging av testsiden

`.github/workflows/pages.yml` bygger, kjører `kontroller.py` og legger `dist/`
ut på GitHub Pages ved hver push til `main`. Pages må stå på kilden
**«GitHub Actions»** (før Astro var kilden `main`-branchen direkte).

## Filer

```
src/data/firma.mjs        firmaopplysninger, tjenester, godkjenning og bryterne
src/data/prosjekter.json  prosjektene og «Slik jobber vi»-stegene
src/data/strukturert.mjs  JSON-LD som ligger på alle sider
src/pages/                sidene, robots.txt og site.webmanifest
src/layouts/Side.astro    <head>, toppfelt og bunn
src/components/           toppfelt, bunn, bilde, prosjektkort og ikoner
src/lib/etterbygg.mjs     skriver sitemap.xml og llms.txt etter bygget
public/css/stil.css       stilarket, med designtokens øverst
public/js/side.js         meny, innsig, tellere, skjema og hero-animasjonen
public/bilder/            webp i flere bredder (lages med verktoy/lag_bilder.py)
public/merkevare/         logo, favicon og delebilde
public/fonter/            Inter og JetBrains Mono, selvhostet (SIL OFL 1.1)
verktoy/kontroller.py     kontroll før publisering
verktoy/lag_bilder.py     nettversjoner av et bilde, uten metadata (EXIF/GPS)
verktoy/spor_logo.py      sporer kundens logo fra bildefil til SVG
verktoy/sitemap-datoer.json  dato per side i sitemapen, endres bare når siden endres
public/CNAME, .nojekyll   GitHub Pages – lette å slette i vanvare, ikke gjør det
```

**Prosjekter** legges inn i `src/data/prosjekter.json`. Sted oppgis bare der
firmaet selv har oppgitt det, og aldri mer presist enn kommune. Aldri adresse,
kundenavn, husnummer, bilnummer eller personer. `"forside": true` gir plass
blant de tre på forsiden.

## Heroen

Bakgrunnen er et **AI-generert stemningsbilde** (Higgsfield, `gpt_image_2_5`,
7. okt 2026). Det er merket «Illustrasjon» på siden og skal aldri framstilles som
et prosjekt kunden har gjort. Bevegelsen er laget med CSS og `js/side.js`:

- arbeidslyset «slås på» med et lite blaff, og bildet zoomer langsomt inn mot lyset
- lyset flimrer svakt, og sagflis svever i lyskjeglen (canvas, sterkest nær lyset)
- med mus beveger bildet og flisa seg litt ulikt, så det oppleves dybde
- tommestokken nederst tegnes inn fra venstre, og «STÅ.» fylles nedenfra

Animasjonen tegnes ikke når heroen er ute av syne eller fanen er skjult. Med
«redusert bevegelse» i operativsystemet står alt stille.

**Video:** legg en `public/bilder/hero.mp4` i mappa og bygg på nytt. Da brukes video
automatisk, med bildet som plakat.

## Merkevare

Aksentfargen `--aksent` er logoens oransje. Logoen spores fra kundens egen
bildefil med `verktoy/spor_logo.py`, som også måler fargene
(`merkevare/logo-farger.txt`). Står det en annen verdi der enn i `stil.css`,
er det målingen som gjelder.

Skrifter: **Inter** (900 til overskrifter, 400/500 til brødtekst) og
**JetBrains Mono** (små etiketter). Begge er selvhostet. Siden gjør ingen kall
til Google Fonts eller andre tredjeparter.
