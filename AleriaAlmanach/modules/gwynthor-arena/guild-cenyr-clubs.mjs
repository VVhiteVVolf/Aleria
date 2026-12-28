// Die Landessitze entsprechen den Hauptstadtfeldern in den Grafschaftsakten Cenyrs.
// Sobald ein Verein ein eigenes Zeichen hat, ersetzt sein sign den Platzhalter.
export const capitalClubs = [
  ['Talgarth', 'Klaueninsel'],
  ['Aberon', 'Sonnenküste'],
  ['Tredegar', 'Graue Weite'],
  ['Llanvane', 'Silberinsel'],
  ['Penbryn', 'Tal der Milane'],
  ['Mathragon', 'Vortigerns Ruh'],
  ['Cerrigarth', 'Weidebucht'],
  ['Glyndraith', 'Ährental']
].map(([city, county, sign]) => ({
  city, county, name: city, provisional: !sign, sign: sign || `./assets/gwynthor-arena/gilde/cenyr/${city.toLowerCase()}.svg`
}));

// Schlichte Prägemarken, damit noch keine Heraldik oder Vereinsnamen festgelegt werden.
export function provisionalBadge(city) {
  const monogram = city.slice(0, 2).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <title>${city} · vorläufiges Vereinszeichen</title>
  <defs>
    <linearGradient id="bronze" x2=".28" y2="1">
      <stop stop-color="#f8dca0"/><stop offset=".45" stop-color="#c59250"/><stop offset=".77" stop-color="#94633a"/><stop offset="1" stop-color="#e6c087"/>
    </linearGradient>
    <linearGradient id="enamel" x2="0" y2="1">
      <stop stop-color="#565862"/><stop offset="1" stop-color="#252837"/>
    </linearGradient>
  </defs>
  <circle cx="48" cy="48" r="46" fill="url(#bronze)" stroke="#4d3421" stroke-width="2"/>
  <circle cx="48" cy="48" r="41" fill="url(#enamel)" stroke="#56371d" stroke-width="2"/>
  <circle cx="48" cy="48" r="38" fill="none" stroke="#e4ba79" stroke-width="2" stroke-dasharray="1 4"/>
  <path fill="url(#bronze)" d="m48 12 4 7 11 2-11 2-4 7-4-7-11-2 11-2zM30 71l13 2 5-6 5 6 13-2-12 5-6 6-6-6z"/>
  <text x="48" y="61" fill="#ffe5ab" font-family="Georgia,serif" font-size="39" font-weight="bold" text-anchor="middle" letter-spacing="-1">${monogram}</text>
</svg>
`;
}