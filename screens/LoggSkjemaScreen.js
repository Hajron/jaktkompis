import { useEffect, useState } from 'react';
import {
  View, Text, Switch, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { hentLoggInnlegg, opprettLogg, oppdaterLogg } from '../lib/logg';
import Felt from '../components/Felt';
import Knapp from '../components/Knapp';
import FeilBoks from '../components/FeilBoks';
import Laster from '../components/Laster';
import { farger, rom, tekst, radius } from '../theme/theme';

const MAKS_TITTEL = 80;
const MAKS_ART = 50;
const MAKS_NOTAT = 1000;

// DEL 2 + 5: Samme skjema brukes til å opprette (Create) og endre (Update).
// Får skjermen en id i route.params, er det redigering.
export default function LoggSkjemaScreen({ route, navigation }) {
  const id = route.params?.id;
  const erRedigering = Boolean(id);

  const [tittel, setTittel] = useState('');
  const [art, setArt] = useState('');
  const [felt, setFelt] = useState(false);
  const [antall, setAntall] = useState(''); // tekst i feltet, gjøres om til tall ved lagring
  const [notat, setNotat] = useState('');

  // Ved redigering tas det opprinnelige innlegget vare på, så felt skjemaet
  // ikke viser (tidspunkt, posisjon, vær) ikke blir overskrevet med null.
  const [original, setOriginal] = useState(null);

  const [feil, setFeil] = useState({});
  const [serverFeil, setServerFeil] = useState('');
  const [laster, setLaster] = useState(erRedigering);
  const [lagrer, setLagrer] = useState(false);

  // Fyller skjemaet med eksisterende verdier ved redigering.
  useEffect(() => {
    if (!erRedigering) return;

    async function hentEksisterende() {
      try {
        const innlegg = await hentLoggInnlegg(id);
        setOriginal(innlegg);
        setTittel(innlegg.tittel);
        setArt(innlegg.art ?? '');
        setFelt(innlegg.felt);
        setAntall(innlegg.antall != null ? String(innlegg.antall) : '');
        setNotat(innlegg.notat ?? '');
      } catch (e) {
        setServerFeil(e.message);
      } finally {
        setLaster(false);
      }
    }

    hentEksisterende();
  }, [id, erRedigering]);

  // DEL 5: validering før innsending. Reglene speiler check-reglene i databasen.
  function validerSkjema() {
    const nyeFeil = {};
    const t = tittel.trim();

    if (!t) {
      nyeFeil.tittel = 'Tittel må fylles ut';
    } else if (t.length < 2) {
      nyeFeil.tittel = 'Tittelen må være minst 2 tegn';
    } else if (t.length > MAKS_TITTEL) {
      nyeFeil.tittel = `Tittelen kan være maks ${MAKS_TITTEL} tegn`;
    }

    if (art.trim().length > MAKS_ART) {
      nyeFeil.art = `Art kan være maks ${MAKS_ART} tegn`;
    }

    const a = antall.trim();
    if (a && (!/^\d+$/.test(a) || Number(a) < 1)) {
      nyeFeil.antall = 'Antall må være et helt tall større enn 0';
    }

    if (notat.length > MAKS_NOTAT) {
      nyeFeil.notat = `Notatet kan være maks ${MAKS_NOTAT} tegn`;
    }

    setFeil(nyeFeil);
    return Object.keys(nyeFeil).length === 0;
  }

  async function lagre() {
    if (!validerSkjema()) return;

    setLagrer(true);
    setServerFeil('');

    const innlegg = {
      ...original, // beholder tidspunkt, posisjon og vær ved redigering
      tittel: tittel.trim(),
      art: art.trim(),
      felt,
      antall: antall.trim() ? Number(antall.trim()) : null,
      notat: notat.trim(),
    };

    try {
      if (erRedigering) {
        await oppdaterLogg(id, innlegg);
      } else {
        await opprettLogg(innlegg);
      }
      // Lista og detaljskjermen henter på nytt når de får fokus.
      navigation.goBack();
    } catch (e) {
      setServerFeil(e.message);
      setLagrer(false);
    }
  }

  if (laster) {
    return <Laster />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.innhold} keyboardShouldPersistTaps="handled">
        <Felt
          etikett="Tittel"
          value={tittel}
          onChangeText={setTittel}
          feil={feil.tittel}
          placeholder="F.eks. Morgenpost ved Storhaugen"
          maxLength={MAKS_TITTEL}
        />

        <Felt
          etikett="Art (valgfritt)"
          value={art}
          onChangeText={setArt}
          feil={feil.art}
          placeholder="Elg, rådyr, rype …"
        />

        <View style={styles.bryterRad}>
          <View style={styles.bryterTekst}>
            <Text style={styles.bryterTittel}>Felt vilt</Text>
            <Text style={styles.bryterHjelp}>Slå på hvis du felte noe</Text>
          </View>
          <Switch
            value={felt}
            onValueChange={setFelt}
            trackColor={{ true: farger.aksent, false: farger.linje }}
          />
        </View>

        <Felt
          etikett="Antall (valgfritt)"
          value={antall}
          onChangeText={setAntall}
          feil={feil.antall}
          placeholder="1"
          keyboardType="number-pad"
        />

        <Felt
          etikett="Notat (valgfritt)"
          value={notat}
          onChangeText={setNotat}
          feil={feil.notat}
          placeholder="Vær, vind, observasjoner …"
          multiline
        />
        <Text style={styles.teller}>
          {notat.length}/{MAKS_NOTAT}
        </Text>

        <FeilBoks melding={serverFeil} style={styles.serverFeil} />

        <Knapp
          tittel={erRedigering ? 'Lagre endringer' : 'Lagre innlegg'}
          onPress={lagre}
          laster={lagrer}
          style={styles.knapp}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: farger.bakgrunn,
  },
  innhold: {
    padding: rom.m,
    paddingBottom: rom.xl,
  },
  bryterRad: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rom.m,
    padding: rom.m,
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.s,
  },
  bryterTekst: {
    flex: 1,
  },
  bryterTittel: {
    ...tekst.brodtekst,
    color: farger.tekst,
    fontWeight: '600',
  },
  bryterHjelp: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    marginTop: rom.xs / 2,
  },
  teller: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    textAlign: 'right',
    marginTop: rom.xs,
  },
  serverFeil: {
    marginTop: rom.m,
  },
  knapp: {
    marginTop: rom.l,
  },
});
