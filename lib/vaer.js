// DEL 3: Eksternt REST-API – værdata fra MET Norway (api.met.no).
//
// Vilkår som koden følger:
//  - User-Agent med appnavn og kontaktinfo på hver forespørsel (ellers 403).
//  - Koordinater med maks 4 desimaler. Vi bruker 3 (ca. 100 m) – nøyaktig nok
//    for et værvarsel, og gir flere treff i hurtigbufferen under.
//  - Ikke spør på nytt før tidspunktet i Expires-headeren.
// Data fra MET er lisensiert CC BY 4.0 og krediteres i appen.

const MET_URL = process.env.EXPO_PUBLIC_MET_URL;
const USER_AGENT = process.env.EXPO_PUBLIC_MET_USER_AGENT;

const NETTVERKSFEIL = 'Får ikke kontakt med værtjenesten. Sjekk nettforbindelsen og prøv igjen.';

// Svar huskes til de utløper (Expires), så vi ikke spør MET unødvendig ofte.
const hurtigbuffer = new Map();

function avrund(grader) {
  return Number(grader.toFixed(3));
}

// Felles henting med feilhåndtering. fetch kaster BARE ved nettverksbrudd –
// svar som 403 eller 500 må sjekkes med response.ok.
// Returnerer også når dataene ble hentet, når de utløper og om de kom fra
// hurtigbufferen, så skjermen kan vise brukeren hvor ferske de er.
async function hentJson(url) {
  if (!MET_URL || !USER_AGENT) {
    throw new Error('Værtjenesten er ikke satt opp. Sjekk EXPO_PUBLIC_MET_* i .env.');
  }

  const lagret = hurtigbuffer.get(url);
  if (lagret && Date.now() < lagret.utloper) {
    return { ...lagret, fraBuffer: true };
  }

  let svar;
  try {
    svar = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
  } catch {
    throw new Error(NETTVERKSFEIL);
  }

  if (!svar.ok) {
    if (svar.status === 403) {
      throw new Error('Værtjenesten avviste forespørselen. Prøv igjen senere.');
    }
    if (svar.status === 429) {
      throw new Error('Værtjenesten får for mange forespørsler akkurat nå. Prøv igjen om litt.');
    }
    throw new Error(`Værtjenesten svarte med en feil (${svar.status}). Prøv igjen senere.`);
  }

  const data = await svar.json();
  const utloper = Date.parse(svar.headers.get('expires')) || Date.now() + 10 * 60 * 1000;
  const resultat = { data, utloper, hentet: Date.now() };
  hurtigbuffer.set(url, resultat);
  return { ...resultat, fraBuffer: false };
}

// Gjør om ett tidspunkt i MET-varselet til appens format.
function tilVaerpunkt(punkt) {
  const detaljer = punkt.data.instant.details;
  const nesteTime = punkt.data.next_1_hours;
  return {
    tidspunkt: punkt.time,
    temperatur: detaljer.air_temperature,
    vindstyrke: detaljer.wind_speed,
    vindFra: detaljer.wind_from_direction,
    nedbor: nesteTime?.details?.precipitation_amount ?? null,
    symbol: nesteTime?.summary?.symbol_code ?? null,
  };
}

// Locationforecast 2.0 (compact): været nå og de neste timene.
export async function hentVaer(lat, lng) {
  const url = `${MET_URL}/locationforecast/2.0/compact?lat=${avrund(lat)}&lon=${avrund(lng)}`;
  const { data, hentet, utloper, fraBuffer } = await hentJson(url);
  const serie = data?.properties?.timeseries;

  if (!serie || serie.length === 0) {
    throw new Error('Værtjenesten har ikke noe varsel for denne posisjonen.');
  }

  return {
    naa: tilVaerpunkt(serie[0]),
    kommende: serie.slice(1, 7).map(tilVaerpunkt),
    hentet,
    utloper,
    fraBuffer,
  };
}

// Tidssone som «+01:00» – vinter- og sommertid hentes fra telefonen.
function tidssone() {
  const minutter = -new Date().getTimezoneOffset();
  const fortegn = minutter >= 0 ? '+' : '-';
  const timer = String(Math.floor(Math.abs(minutter) / 60)).padStart(2, '0');
  const min = String(Math.abs(minutter) % 60).padStart(2, '0');
  return `${fortegn}${timer}:${min}`;
}

// Sunrise 3.0: soloppgang og solnedgang i dag. time er null ved mørketid/midnattssol.
export async function hentSol(lat, lng) {
  const idag = new Date();
  const dato = `${idag.getFullYear()}-${String(idag.getMonth() + 1).padStart(2, '0')}-${String(idag.getDate()).padStart(2, '0')}`;
  const url = `${MET_URL}/sunrise/3.0/sun?lat=${avrund(lat)}&lon=${avrund(lng)}&date=${dato}&offset=${encodeURIComponent(tidssone())}`;
  const { data } = await hentJson(url);

  return {
    soloppgang: data?.properties?.sunrise?.time ?? null,
    solnedgang: data?.properties?.sunset?.time ?? null,
  };
}

// Det som lagres på et logginnlegg (jsonb): bare været i øyeblikket.
export function lagVaerOyeblikk(naa) {
  return {
    temperatur: naa.temperatur,
    vindstyrke: naa.vindstyrke,
    vindFra: naa.vindFra,
    nedbor: naa.nedbor,
    symbol: naa.symbol,
    hentet: new Date().toISOString(),
  };
}

// «SV» fra 225 grader. Vindretning oppgis alltid som retningen vinden kommer FRA.
const kompass = ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'];
export function vindretningTekst(grader) {
  if (grader == null) return '';
  return kompass[Math.round(grader / 45) % 8];
}
