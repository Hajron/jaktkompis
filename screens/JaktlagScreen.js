import { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import MedlemKort from '../components/MedlemKort';
import Laster from '../components/Laster';
import FeilBoks from '../components/FeilBoks';
import TomTilstand from '../components/TomTilstand';
import { farger, rom, tekst, radius, hoyde } from '../theme/theme';

// Databasen bruker snake_case, appen bruker camelCase.
function tilAppFormat(rad) {
  return {
    id: rad.id,
    navn: rad.navn,
    rolle: rad.rolle,
    jaktform: rad.jaktform,
    omrade: rad.omrade,
    status: rad.status,
    sistSett: rad.sist_sett,
    telefon: rad.telefon,
  };
}

export default function JaktlagScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [medlemmer, setMedlemmer] = useState([]);
  const [laster, setLaster] = useState(true);
  const [oppdaterer, setOppdaterer] = useState(false);
  const [feil, setFeil] = useState('');

  async function hentMedlemmer() {
    setFeil('');

    const { data, error } = await supabase
      .from('medlemmer')
      .select('*')
      .order('navn');

    if (error) {
      setFeil('Kunne ikke hente jaktlaget.');
    } else {
      setMedlemmer(data.map(tilAppFormat));
    }

    setLaster(false);
  }

  // Datahenting med useEffect når skjermen åpnes
  useEffect(() => {
    hentMedlemmer();
  }, []);

  // Henter pa nytt nar man kommer tilbake fra skjemaet
  useEffect(() => {
    const avslutt = navigation.addListener('focus', hentMedlemmer);
    return avslutt;
  }, [navigation]);

  async function oppdater() {
    setOppdaterer(true);
    await hentMedlemmer();
    setOppdaterer(false);
  }

  const antallUte = medlemmer.filter((m) => m.status !== 'Pause').length;

  if (laster) {
    return <Laster />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerTekst}>
          <Text style={styles.tittel}>Jaktlaget</Text>
          <Text style={styles.undertittel}>
            {antallUte} av {medlemmer.length} er ute i terrenget
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.leggTil, pressed && styles.leggTilTrykket]}
          onPress={() => navigation.navigate('NyttMedlem')}
        >
          <Ionicons name="add" size={rom.l} color={farger.flate} />
        </Pressable>
      </View>

      {/* DEL 6: feilmelding med mulighet til å prøve igjen */}
      <FeilBoks melding={feil} onProvIgjen={hentMedlemmer} style={styles.feilBoks} />

      <FlatList
        data={medlemmer}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MedlemKort
            medlem={item}
            onTrykk={() => navigation.navigate('Detalj', { medlem: item })}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={oppdaterer}
            onRefresh={oppdater}
            tintColor={farger.aksent}
          />
        }
        ListEmptyComponent={
          // Ved feil vises bare feilboksen, ikke «tom liste» i tillegg.
          feil ? null : (
            <TomTilstand ikon="people-outline" tekst="Ingen i laget er registrert ennå." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: farger.bakgrunn,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rom.m,
    paddingTop: rom.l,
    paddingBottom: rom.m,
  },
  headerTekst: {
    flex: 1,
  },
  tittel: {
    ...tekst.tittel,
    color: farger.tekst,
  },
  undertittel: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
    marginTop: rom.xs,
  },
  leggTil: {
    width: hoyde.ikonknapp,
    height: hoyde.ikonknapp,
    borderRadius: radius.m,
    backgroundColor: farger.aksent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leggTilTrykket: {
    opacity: 0.7,
  },
  feilBoks: {
    marginHorizontal: rom.m,
    marginBottom: rom.s,
  },
});