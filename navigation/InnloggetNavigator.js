import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import JaktlagScreen from '../screens/JaktlagScreen';
import DetaljScreen from '../screens/DetaljScreen';
import NyttMedlemScreen from '../screens/NyttMedlemScreen';
import MinStatusScreen from '../screens/MinStatusScreen';
import LoggScreen from '../screens/LoggScreen';
import LoggDetaljScreen from '../screens/LoggDetaljScreen';
import LoggSkjemaScreen from '../screens/LoggSkjemaScreen';
import VaerScreen from '../screens/VaerScreen';
import { farger, rom, tekst } from '../theme/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack = skjerm over skjerm, med tilbakeknapp. Ligger inni første fane.
function JaktlagStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Jaktlag"
        component={JaktlagScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Detalj"
        component={DetaljScreen}
        options={{ title: 'Detaljer' }}
      />
      <Stack.Screen
        name="NyttMedlem"
        component={NyttMedlemScreen}
        options={{ title: 'Nytt medlem' }}
      />
    </Stack.Navigator>
  );
}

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
        name="LagFane"
        component={JaktlagStack}
        options={{
          title: 'Jaktlaget',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="LoggFane"
        component={LoggStack}
        options={{
          title: 'Logg',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Vaer"
        component={VaerScreen}
        options={{
          title: 'Vær',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="partly-sunny" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MinStatus"
        component={MinStatusScreen}
        options={{
          title: 'Min status',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
