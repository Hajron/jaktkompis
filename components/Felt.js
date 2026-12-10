import { View, Text, TextInput, StyleSheet } from 'react-native';
import { farger, rom, tekst, radius, hoyde } from '../theme/theme';

// Tekstfelt med etikett og valideringsfeil under.
// ...resten sender alle andre props (value, onChangeText, keyboardType osv.)
// rett videre til TextInput, så komponenten kan brukes til alle felttyper.
export default function Felt({ etikett, feil, style, multiline, ...resten }) {
  return (
    <View style={[styles.container, style]}>
      {etikett ? <Text style={styles.etikett}>{etikett}</Text> : null}
      <TextInput
        style={[styles.felt, multiline && styles.feltStort, feil && styles.feltFeil]}
        placeholderTextColor={farger.tekstSvak}
        multiline={multiline}
        {...resten}
      />
      {feil ? <Text style={styles.feilTekst}>{feil}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: rom.m,
  },
  etikett: {
    ...tekst.etikett,
    color: farger.tekstSvak,
    marginBottom: rom.s,
  },
  felt: {
    ...tekst.brodtekst,
    color: farger.tekst,
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.s,
    padding: rom.m,
  },
  feltStort: {
    height: hoyde.tekstfeltStort,
    textAlignVertical: 'top',
  },
  feltFeil: {
    borderColor: farger.varsel,
  },
  feilTekst: {
    ...tekst.smatekst,
    color: farger.varsel,
    marginTop: rom.xs,
  },
});
