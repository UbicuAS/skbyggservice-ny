// Strukturerte data (JSON-LD) som ligger på alle sider.
import {
  ANSATTE, DOMENE, EPOST, FACEBOOK, FIRMA, FYLKE, GASELLE_AAR, KOMMUNE, ORGNR,
  POSTNR, POSTSTED, SENTRAL_GODKJENNING, STIFTET, TJENESTER, TLF_URI,
} from './firma.mjs';

const rent = (t) => t.replaceAll('&shy;', '');
const omraade = (name) => ({ '@type': 'AdministrativeArea', name });

export const ORGANISASJON = {
  '@context': 'https://schema.org',
  '@type': 'GeneralContractor',
  '@id': `${DOMENE}/#firma`,
  name: FIRMA,
  url: `${DOMENE}/`,
  telephone: TLF_URI,
  email: EPOST,
  image: `${DOMENE}/merkevare/delebilde.jpg`,
  foundingDate: String(STIFTET),
  numberOfEmployees: { '@type': 'QuantitativeValue', value: ANSATTE },
  identifier: {
    '@type': 'PropertyValue',
    propertyID: 'Organisasjonsnummer',
    value: ORGNR.replaceAll(' ', ''),
  },
  address: {
    '@type': 'PostalAddress',
    postalCode: POSTNR,
    addressLocality: POSTSTED,
    addressRegion: FYLKE,
    addressCountry: 'NO',
  },
  description:
    `${FIRMA} er et snekker- og tømrerfirma fra ${POSTSTED} i ${KOMMUNE}. Nybygg, tilbygg, ` +
    `rehabilitering, graving, drenering og massetransport for private og bedrifter i ${FYLKE}.`,
  slogan: 'Bygget for å stå.',
  logo: `${DOMENE}/merkevare/logo.svg`,
  sameAs: [FACEBOOK],
  areaServed: [omraade(KOMMUNE), omraade('Hamar'), omraade(FYLKE)],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Tjenester',
    itemListElement: TJENESTER.map(([, tittel, tekst]) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: rent(tittel),
        description: tekst,
        areaServed: omraade(FYLKE),
      },
    })),
  },
  knowsAbout: TJENESTER.map(([, tittel]) => rent(tittel)),
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    name: 'Sentral godkjenning for ansvarsrett',
    credentialCategory: 'Sentral godkjenning',
    url: SENTRAL_GODKJENNING.register,
    recognizedBy: { '@type': 'GovernmentOrganization', name: 'Direktoratet for byggkvalitet', url: 'https://dibk.no' },
  },
  award: `Gaselle-bedrift ${GASELLE_AAR} (Dagens Næringsliv)`,
};

export const NETTSTED = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${DOMENE}/#nettsted`,
  name: FIRMA,
  url: `${DOMENE}/`,
  inLanguage: 'nb-NO',
  publisher: { '@id': `${DOMENE}/#firma` },
};

export const brodsmuler = (smuler) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: smuler.map(([name, url], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: `${DOMENE}${url}`,
  })),
});
