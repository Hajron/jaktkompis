// Formatering av datoer og tall for visning. Skrevet for hånd i stedet for
// toLocaleString, så resultatet blir likt på iOS og Android.

const maneder = [
  'jan.', 'feb.', 'mars', 'apr.', 'mai', 'juni',
  'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.',
];

function toSifre(tall) {
  return String(tall).padStart(2, '0');
}

// «12. des. 2026»
export function formatDato(iso) {
  const d = new Date(iso);
  return `${d.getDate()}. ${maneder[d.getMonth()]} ${d.getFullYear()}`;
}

// «08:33»
export function formatKlokkeslett(iso) {
  const d = new Date(iso);
  return `${toSifre(d.getHours())}:${toSifre(d.getMinutes())}`;
}

// «12. des. 2026 kl. 08:33»
export function formatDatoTid(iso) {
  return `${formatDato(iso)} kl. ${formatKlokkeslett(iso)}`;
}

// «59.91234, 10.75123»
export function formatPosisjon(lat, lng) {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// «3,4» – norsk desimalkomma, én desimal
export function formatDesimal(tall) {
  return tall.toFixed(1).replace('.', ',');
}
