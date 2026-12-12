import { Ionicons } from '@expo/vector-icons';

// MET sender symbolkoder som «partlycloudy_day» eller «lightrainshowers_night».
// Her gjøres de om til norsk tekst og et passende ikon. Rekkefølgen betyr noe:
// «rainandthunder» skal bli torden, ikke regn.
const symboler = [
  { monster: /thunder/, tekst: 'Torden', ikon: 'thunderstorm-outline' },
  { monster: /sleet/, tekst: 'Sludd', ikon: 'rainy-outline' },
  { monster: /snow/, tekst: 'Snø', ikon: 'snow-outline' },
  { monster: /rain/, tekst: 'Regn', ikon: 'rainy-outline' },
  { monster: /fog/, tekst: 'Tåke', ikon: 'cloudy-outline' },
  { monster: /^cloudy/, tekst: 'Skyet', ikon: 'cloud-outline' },
  { monster: /partlycloudy/, tekst: 'Delvis skyet', ikon: 'partly-sunny-outline', natt: 'cloudy-night-outline' },
  { monster: /fair/, tekst: 'Lettskyet', ikon: 'partly-sunny-outline', natt: 'cloudy-night-outline' },
  { monster: /clearsky/, tekst: 'Klarvær', ikon: 'sunny-outline', natt: 'moon-outline' },
];

function finnSymbol(kode) {
  if (!kode) return null;
  return symboler.find((s) => s.monster.test(kode)) ?? null;
}

export function vaerTekst(kode) {
  return finnSymbol(kode)?.tekst ?? 'Ukjent';
}

export default function VaerIkon({ symbol, size, color }) {
  const treff = finnSymbol(symbol);
  const erNatt = symbol?.endsWith('_night');
  const navn = treff ? (erNatt && treff.natt ? treff.natt : treff.ikon) : 'help-circle-outline';
  return <Ionicons name={navn} size={size} color={color} />;
}
