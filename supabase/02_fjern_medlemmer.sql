-- Fjerner medlemmer-tabellen fra arbeidskrav 2.
-- Den var ikke knyttet til brukere, og alle innloggede kunne lese alt.
-- Erstattet av jaktloggen (logg), der RLS sørger for at brukere bare ser egne data.
drop table if exists medlemmer;
