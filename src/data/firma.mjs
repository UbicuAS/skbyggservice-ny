// Faste opplysninger om selskapet.
// Hentet fra Enhetsregisteret og kundens Facebook-side 7. oktober 2026
// (org.nr. 925 496 774). Tjenestene skal bekreftes av kunden før lansering.
// Gateadresse vises ikke på siden før kunden har bestemt det.
export const FIRMA = 'SK Byggservice AS';
export const KORTNAVN = 'SK Byggservice';
export const ORGNR = '925 496 774';
export const POSTNR = '2388';
export const POSTSTED = 'Brumunddal';
export const KOMMUNE = 'Ringsaker';
export const FYLKE = 'Innlandet';
export const TLF_VIS = '415 73 173';
export const TLF_URI = '+4741573173';
export const EPOST = 'steffen@skbyggservice.no';
export const STIFTET = 2020;
export const ANSATTE = 7;
export const FACEBOOK = 'https://www.facebook.com/SKbyggserviceas';
export const UBICU_URL = 'https://ubicu.no';
export const GASELLE_AAR = 2025;

// Én bryter styrer alt som skiller forhåndsvisning fra drift. Se README.md.
export const FORHANDSVISNING = true;
export const DOMENE = FORHANDSVISNING
  ? 'https://skbyggservice.ubicu.cloud'
  : 'https://skbyggservice.no';

// Kontaktskjemaet trenger en mottaker på serveren (f.eks. skjema.php på et
// webhotell). Til den finnes, sender skjemaet ingenting: knappen er ikke en
// send-knapp, og skriptet forklarer hvordan man tar kontakt i stedet.
export const SKJEMA_AKTIVT = false;
export const SKJEMA_MOTTAKER = '/skjema.php';

// Siden laster bare egne filer. GitHub Pages kan ikke sette HTTP-headere, så
// innholdssikkerheten står som meta-tagg. Inline stil og skript er ikke lov.
export const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; " +
  "img-src 'self' data:; font-src 'self'; media-src 'self'; " +
  "connect-src 'self'; object-src 'none'; base-uri 'self'; " +
  "form-action 'self'; upgrade-insecure-requests";

export const NAV = [
  ['/#tjenester', 'Tjenester'],
  ['/prosjekter/', 'Prosjekter'],
  ['/#om-oss', 'Om oss'],
  ['/#prosess', 'Slik jobber vi'],
  ['/samarbeidspartnere/', 'Samarbeid'],
];

export const SAMARBEIDSPARTNERE = [
  {
    id: 'ubicu',
    navn: 'Ubicu AS',
    fag: 'Byggesøknader og tegninger',
    logo: 'merkevare/ubicu-logo-hvit.svg',
    logoMaal: [362, 101],
    url: UBICU_URL,
    lenketekst: 'ubicu.no',
    tekst:
      'Trenger jobben byggesøknad, gjør vi den sammen med Ubicu. De lager tegningene, ' +
      'sender nabovarsel og tar rollen som ansvarlig søker overfor kommunen – med ' +
      '3D-visualisering, så du ser bygget før det står der. Så bygger vi.',
  },
];

// [nøkkel, tittel, tekst]. Nøkkelen kobler raden til valget i skjemaet.
export const TJENESTER = [
  ['nybygg', 'Nybygg og tilbygg',
    'Hus, hytter, garasjer og tilbygg. Vi reiser reisverket, tetter bygget ' +
    'og gjør det ferdig innvendig – med de samme folkene hele veien.'],
  ['rehabilitering', 'Rehabili&shy;tering',
    'Bad og vaskerom, vinduer og dører, kledning, etterisolering og innvendig ' +
    'oppussing. Vi tar vare på det som er godt, og bytter ut det som ikke er det.'],
  ['massetransport', 'Graving og masse&shy;transport',
    'Vi graver med egen gravemaskin – grøfter, drenering, tomt og uteområder – ' +
    'og kjører pukk, singel, matjord og andre masser til private og bedrifter, ' +
    'akkurat den typen og mengden du trenger.'],
  ['grunnarbeid', 'Drenering og grunnarbeid',
    'Ny drenering, grunnarbeid og planering rundt huset, med egne maskiner. ' +
    'Når jobben trenger mer enn to hender, stiller vi med utstyret.'],
];

// Sentral godkjenning (DiBK), kontrollert i det offentlige registeret 8. okt 2026.
export const SENTRAL_GODKJENNING = {
  gyldigTil: '2027-02-19',
  register: `https://sgregister.dibk.no/enterprises/${ORGNR.replaceAll(' ', '')}`,
  tiltaksklasse: 1,
  // DiBKs offisielle merke. Brukes uendret.
  merke: 'merkevare/sentralt-godkjent.png',
  omraader: [
    'Tømrerarbeid og montering av trekonstruksjoner',
    'Veg- og grunnarbeider',
    'Vannforsynings- og avløpsanlegg',
    'Landskapsutforming',
  ],
};

// Siden skal aldri påstå en godkjenning som har gått ut: bygget stopper når
// datoen er passert, og varsler 60 dager før.
export function sjekkGodkjenning(idag = new Date()) {
  const { gyldigTil, register } = SENTRAL_GODKJENNING;
  const dag = idag.toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' });
  if (dag > gyldigTil) {
    throw new Error(
      `STOPP: sentral godkjenning gikk ut ${gyldigTil}. Sjekk ${register} ` +
      'og rett datoen i SENTRAL_GODKJENNING – eller fjern godkjenningen fra siden.',
    );
  }
  const dagerIgjen = (Date.parse(gyldigTil) - Date.parse(dag)) / 86_400_000;
  if (dagerIgjen < 60) {
    console.warn(`OBS: sentral godkjenning går ut ${gyldigTil}. Sjekk om den er fornyet.`);
  }
}
sjekkGodkjenning();
