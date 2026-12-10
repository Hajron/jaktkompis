import { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import Felt from '../components/Felt';
import Knapp from '../components/Knapp';
import FeilBoks from '../components/FeilBoks';
import { farger, rom, tekst } from '../theme/theme';

export default function LoggInnScreen() {
  const [epost, setEpost] = useState('');
  const [passord, setPassord] = useState('');
  const [feil, setFeil] = useState({});
  const [serverFeil, setServerFeil] = useState('');
  const [laster, setLaster] = useState(false);

  // DEL 1/5: validering av brukerinput før kallet sendes
  function validerSkjema() {
    const nyeFeil = {};

    if (!epost.trim()) {
      nyeFeil.epost = 'E-post må fylles ut';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epost.trim())) {
      nyeFeil.epost = 'Ugyldig e-postadresse';
    }

    if (!passord) {
      nyeFeil.passord = 'Passord må fylles ut';
    } else if (passord.length < 6) {
      nyeFeil.passord = 'Passordet må være minst 6 tegn';
    }

    setFeil(nyeFeil);
    return Object.keys(nyeFeil).length === 0;
  }

  async function loggInn() {
    if (!validerSkjema()) return;

    setLaster(true);
    setServerFeil('');

    const { error } = await supabase.auth.signInWithPassword({
      email: epost.trim(),
      password: passord,
    });

    if (error) setServerFeil(error.message);
    setLaster(false);
  }

  async function registrer() {
    if (!validerSkjema()) return;

    setLaster(true);
    setServerFeil('');

    const { error } = await supabase.auth.signUp({
      email: epost.trim(),
      password: passord,
    });

    if (error) setServerFeil(error.message);
    setLaster(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.innhold}>
        <Text style={styles.tittel}>Jaktkompis</Text>
        <Text style={styles.undertittel}>Logg inn for å se jaktlaget ditt.</Text>

        <Felt
          etikett="E-post"
          value={epost}
          onChangeText={setEpost}
          feil={feil.epost}
          placeholder="navn@eksempel.no"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Felt
          etikett="Passord"
          value={passord}
          onChangeText={setPassord}
          feil={feil.passord}
          placeholder="Minst 6 tegn"
          secureTextEntry
          autoCapitalize="none"
        />

        <FeilBoks melding={serverFeil} style={styles.serverFeil} />

        <Knapp tittel="Logg inn" onPress={loggInn} laster={laster} style={styles.hovedknapp} />
        <Knapp
          tittel="Registrer ny bruker"
          variant="sekundar"
          onPress={registrer}
          disabled={laster}
          style={styles.sekundarknapp}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: farger.bakgrunn,
    justifyContent: 'center',
  },
  innhold: {
    padding: rom.l,
  },
  tittel: {
    ...tekst.tittel,
    color: farger.tekst,
  },
  undertittel: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
    marginTop: rom.xs,
    marginBottom: rom.s,
  },
  serverFeil: {
    marginTop: rom.m,
  },
  hovedknapp: {
    marginTop: rom.l,
  },
  sekundarknapp: {
    marginTop: rom.s,
  },
});
