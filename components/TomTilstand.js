import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { farger, rom, tekst } from '../theme/theme';

// DEL 6: Egen visning når det ikke finnes data. Brukes som ListEmptyComponent.
export default function TomTilstand({ tekst: melding, ikon }) {
  return (
    <View style={styles.container}>
      {ikon ? <Ionicons name={ikon} size={rom.xl} color={farger.linje} /> : null}
      <Text style={styles.tekst}>{melding}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: rom.xl,
  },
  tekst: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
    textAlign: 'center',
    marginTop: rom.s,
  },
});
