import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import KartScreen from '../screens/KartScreen';
import LoggScreen from '../screens/LoggScreen';
import LoggDetaljScreen from '../screens/LoggDetaljScreen';
import LoggSkjemaScreen from '../screens/LoggSkjemaScreen';
import VaerScreen from '../screens/VaerScreen';
import ProfilScreen from '../screens/ProfilScreen';
import { farger, rom, tekst } from '../theme/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack = skjerm over skjerm, med tilbakeknapp.
// Jaktloggen: liste → detalj → skjema (nytt eller rediger).
function LoggStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Logg"
        component={LoggScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LoggDetalj"
        component={LoggDetaljScreen}
        options={{ title: 'Logginnlegg' }}
      />
      <Stack.Screen
        name="LoggSkjema"
        component={LoggSkjemaScreen}
        // Tittelen avhenger av om skjemaet får en id (redigering) eller ikke.
        options={({ route }) => ({
          title: route.params?.id ? 'Rediger innlegg' : 'Nytt innlegg',
        })}
      />
    </Stack.Navigator>
  );
}

// Ikon for hver fane. Fylt ikon når fanen er valgt, omriss ellers.
function fanIkon(navn) {
  return ({ color, size, focused }) => (
    <Ionicons name={focused ? navn : `${navn}-outline`} size={size} color={color} />
  );
}

// DEL 4: Tabs = bunnmeny. Vises bare for innloggede brukere (se App.js).
export default function InnloggetNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: farger.aksent,
        tabBarInactiveTintColor: farger.tekstSvak,
        tabBarLabelStyle: tekst.fane,
        tabBarStyle: {
          backgroundColor: farger.flate,
          borderTopColor: farger.linje,
          paddingTop: rom.xs,
        },
      }}
    >
      <Tab.Screen
        name="Kart"
        component={KartScreen}
        options={{ title: 'Kart', tabBarIcon: fanIkon('map') }}
      />
      <Tab.Screen
        name="LoggFane"
        component={LoggStack}
        options={{ title: 'Logg', tabBarIcon: fanIkon('book') }}
      />
      <Tab.Screen
        name="Vaer"
        component={VaerScreen}
        options={{ title: 'Vær', tabBarIcon: fanIkon('partly-sunny') }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfilScreen}
        options={{ title: 'Profil', tabBarIcon: fanIkon('person') }}
      />
    </Tab.Navigator>
  );
}
