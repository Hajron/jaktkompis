import { useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { tilNorskFeil } from '../lib/feilmeldinger';
import Felt from '../components/Felt';
import Knapp from '../components/Knapp';
import FeilBoks from '../components/FeilBoks';
import { farger, rom, tekst, radius } from '../theme/theme';

const jaktformer = ['Post', 'Stykkjakt'];

export default function NyttMedlemScreen({ navigation }) {
  const [navn, setNavn] = useState('');
  const [rolle, setRolle] = useState('');
  const [jaktform, setJaktform] = useState('Post');
  const [omrade, setOmrade] = useState('');
  const [telefon, setTelefon] = useState('');
  const [feil, setFeil] = useState({});
  const [serverFeil, setServerFeil] = useState('');
  const [lagrer, setLagrer] = useState(false);

  // DEL 5: validering av brukerinput
  function validerSkjema() {
    const nyeFeil = {};

    if (!navn.trim()) {
      nyeFeil.navn = 'Navn må fylles ut';
    } else if (navn.trim().length < 2) {
      nyeFeil.navn = 'Navnet er for kort';
    }

    if (!rolle.trim()) {
      nyeFeil.rolle = 'Rolle må fylles ut';
    }

    if (!omrade.trim()) {
      nyeFeil.omrade = 'Område må fylles ut';
    }

    if (telefon.trim() && !/^[\d\s+]{8,}$/.test(telefon.trim())) {
      nyeFeil.telefon = 'Ugyldig telefonnummer';
    }

    setFeil(nyeFeil);
    return Object.keys(nyeFeil).length === 0;
  }

  // DEL 2: oppretter ny rad i Supabase
  async function lagre() {
    if (!validerSkjema()) return;

    setLagrer(true);
    setServerFeil('');

    const klokkeslett = new Date().toTimeString().slice(0, 5);

    const { error } = await supabase.from('medlemmer').insert({
      navn: navn.trim(),
      rolle: rolle.trim(),
      jaktform,
      omrade: omrade.trim(),
      status: jaktform === 'Post' ? 'På post' : 'I bevegelse',
      sist_sett: klokkeslett,
      telefon: telefon.trim() || null,
    });

    setLagrer(false);

    if (error) {
      setServerFeil(tilNorskFeil(error, 'Kunne ikke lagre medlemmet. Prøv igjen.'));
    } else {
      navigation.goBack();
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.innhold}>
        <Felt
          etikett="Navn"
          value={navn}
          onChangeText={setNavn}
          feil={feil.navn}
          placeholder="Ola Nordmann"
        />

        <Felt
          etikett="Rolle"
          value={rolle}
          onChangeText={setRolle}
          feil={feil.rolle}
          placeholder="Poststående, hundefører, los"
        />

        <Text style={styles.etikett}>Jaktform</Text>
        <View style={styles.knapperad}>
          {jaktformer.map((j) => (
            <Pressable
              key={j}
              style={[styles.valg, jaktform === j && styles.valgAktiv]}
              onPress={() => setJaktform(j)}
            >
              <Text style={[styles.valgTekst, jaktform === j && styles.valgTekstAktiv]}>
                {j}
              </Text>
            </Pressable>
          ))}
        </View>

        <Felt
          etikett="Område"
          value={omrade}
          onChangeText={setOmrade}
          feil={feil.omrade}
          placeholder="Storhaugen"
        />

        <Felt
          etikett="Telefon (valgfritt)"
          value={telefon}
          onChangeText={setTelefon}
          feil={feil.telefon}
          placeholder="900 12 345"
          keyboardType="phone-pad"
        />

        <FeilBoks melding={serverFeil} style={styles.serverFeil} />

        <Knapp
          tittel="Legg til i jaktlaget"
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
  etikett: {
    ...tekst.etikett,
    color: farger.tekstSvak,
    marginTop: rom.m,
    marginBottom: rom.s,
  },
  knapperad: {
    flexDirection: 'row',
  },
  valg: {
    flex: 1,
    paddingVertical: rom.s,
    marginRight: rom.s,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.s,
    backgroundColor: farger.flate,
  },
  valgAktiv: {
    borderColor: farger.aksent,
    backgroundColor: farger.aksent,
  },
  valgTekst: {
    ...tekst.smatekst,
    color: farger.tekst,
  },
  valgTekstAktiv: {
    color: farger.flate,
    fontWeight: '600',
  },
  serverFeil: {
    marginTop: rom.m,
  },
  knapp: {
    marginTop: rom.l,
  },
});
