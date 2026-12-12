import { supabase } from './supabase';
import { tilNorskFeil } from './feilmeldinger';

// DEL 2: Datalaget for jaktloggen. Skjermene kaller bare disse funksjonene
// og vet ikke at dataene kommer fra Supabase.
//
// Supabase kaster ikke feil, men returnerer { data, error }. Her gjøres det om
// til exceptions med norsk melding, slik at skjermene kan bruke try/catch.

// Database (snake_case) → app (camelCase)
function tilAppFormat(rad) {
  return {
    id: rad.id,
    eierId: rad.user_id,
    tittel: rad.tittel,
    tidspunkt: rad.tidspunkt,
    art: rad.art,
    felt: rad.felt,
    antall: rad.antall,
    notat: rad.notat,
    lat: rad.lat,
    lng: rad.lng,
    vaer: rad.vaer,
  };
}

// App → database. Bare feltene skjemaet kan endre; id og user_id settes av databasen.
// || null gjør tom tekst om til null. ?? null beholder false og 0.
// Er tidspunkt undefined, sendes det ikke, og databasen bruker now().
function tilDbFormat(innlegg) {
  return {
    tittel: innlegg.tittel,
    tidspunkt: innlegg.tidspunkt,
    art: innlegg.art || null,
    felt: innlegg.felt ?? false,
    antall: innlegg.antall ?? null,
    notat: innlegg.notat || null,
    lat: innlegg.lat ?? null,
    lng: innlegg.lng ?? null,
    vaer: innlegg.vaer ?? null,
  };
}

// Read: alle innlegg brukeren har lov til å se. RLS filtrerer, ikke appen.
export async function hentLogg() {
  const { data, error } = await supabase
    .from('logg')
    .select('*')
    .order('tidspunkt', { ascending: false });

  if (error) throw new Error(tilNorskFeil(error, 'Kunne ikke hente loggen.'));
  return data.map(tilAppFormat);
}

// Read: ett innlegg. .single() gir feil (PGRST116) hvis raden ikke finnes
// eller RLS skjuler den.
export async function hentLoggInnlegg(id) {
  const { data, error } = await supabase
    .from('logg')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw new Error(tilNorskFeil(error, 'Kunne ikke hente innlegget.'));
  return tilAppFormat(data);
}

// Create. .select() trengs for å få den nye raden tilbake (med id og standardverdier).
export async function opprettLogg(innlegg) {
  const { data, error } = await supabase
    .from('logg')
    .insert(tilDbFormat(innlegg))
    .select()
    .single();

  if (error) throw new Error(tilNorskFeil(error, 'Kunne ikke lagre innlegget.'));
  return tilAppFormat(data);
}

// Update. Treffer ikke RLS noen rad, gir .single() feil i stedet for stille suksess.
export async function oppdaterLogg(id, innlegg) {
  const { data, error } = await supabase
    .from('logg')
    .update(tilDbFormat(innlegg))
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(tilNorskFeil(error, 'Kunne ikke lagre endringene.'));
  return tilAppFormat(data);
}

// Delete. RLS gir ikke feil når du prøver å slette noe du ikke eier – den
// sletter bare 0 rader. .select() returnerer de slettede radene, så vi kan sjekke.
export async function slettLogg(id) {
  const { data, error } = await supabase
    .from('logg')
    .delete()
    .eq('id', id)
    .select();

  if (error) throw new Error(tilNorskFeil(error, 'Kunne ikke slette innlegget.'));
  if (data.length === 0) {
    throw new Error('Fant ikke innlegget, eller du har ikke tilgang til å slette det.');
  }
}
