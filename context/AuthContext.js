import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// DEL 1: Én felles kilde for innloggingstilstanden.
// Provideren legges rundt hele appen i App.js. Alle komponenter under den
// kan hente økt og bruker med useAuth(), uten at det sendes som props.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [laster, setLaster] = useState(true);

  useEffect(() => {
    // Henter økten som Supabase har lagret i AsyncStorage.
    // Det er dette som gjør at innloggingen huskes når appen startes på nytt.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLaster(false);
    });

    // Lytter på innlogging, utlogging og fornyet token.
    // Skjermene navigerer aldri selv – de endrer bare økten, og App.js reagerer.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_hendelse, nySession) => {
      setSession(nySession);
    });

    // Opprydding når provideren fjernes, ellers blir lytteren liggende.
    return () => subscription.unsubscribe();
  }, []);

  async function loggUt() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error('Kunne ikke logge ut. Prøv igjen.');
  }

  const verdi = {
    session,
    bruker: session?.user ?? null,
    laster,
    loggUt,
  };

  return <AuthContext.Provider value={verdi}>{children}</AuthContext.Provider>;
}

// Egen hook, så skjermene slipper å importere både useContext og AuthContext.
export function useAuth() {
  const verdi = useContext(AuthContext);
  if (!verdi) {
    throw new Error('useAuth må brukes inne i <AuthProvider>');
  }
  return verdi;
}
