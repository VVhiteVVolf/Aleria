/** Main entrances for draft workshops and the earlier preparation pages. */
export const PREPARATION_GROUPS = Object.freeze([
  {id:'concepts',label:'Konzepte',title:'Konzepte'},
  {id:'realms',label:'Länder & Völker',title:'Länder, Völker und Stadtrepubliken',description:'Werkstätten für Geschichte, Gesellschaft, Wappen und politische Ordnung.'},
  {id:'argentum',label:'Argentum',title:'Kaiserreich Argentum',description:'Leukonia, Vardentia und Calidaria sind drei Provinzen desselben Reiches.'},
  {id:'administration',label:'Verwaltung',title:'Verwaltung und Ratsämter',description:'Ämter, Truppen und Schiffsbesatzungen zusammenstellen.'},
  {id:'archive',label:'Frühere Entwürfe',title:'Frühere Länderentwürfe',description:'Die Vorbereitungshauptseiten der bereits in den Kontinentatlas übernommenen Länder.'},
]);

const earlierRealms = [
  ['Aeldrunmar', 'Königreich Aeldrunmar', 'aeldrunmar/aeldrunmar.webp'],
  ['Aldingen', 'Großherzogtum Aldingen', 'aldingen/aldingen.webp'],
  ['Brevanor', 'Königreich Brevanor', 'brevanor/brevanor.webp'],
  ['Deitheach', 'Fürstentum Deitheach', 'deitheach/deitheach.webp'],
  ['Goldmund', 'Herzogtum Goldmund', 'goldmund/goldmund.webp'],
  ['Iathneach', 'Fürstentum Iathneach', 'iathneach/iathneach.webp'],
  ['Moinneach', 'Fürstentum Moinneach', 'moinneach/moinneach.png'],
  ['Talyndor', 'Königreich Talyndor', 'talyndor/talyndor.webp'],
  ['Triarchie', 'Triarchie · Besetztes Lothir', '', '../shared/cenyr-administration/assets/icons/territory.webp'],
  ['Uathneach', 'Fürstentum Uathneach', '', './Uathneach/assets/uathneach.webp'],
  ['Weisenfluh', 'Königreich Weisenfluh', 'weisenfluh/weisenfluh.webp']
].map(([folder, name, crest, image]) => ({
  id: folder.toLowerCase(), folder, name, group: 'archive', kind: 'Übernommen',
  image: image || `../Stammbäume/assets/images/houses/accepted-realms/${crest}`
}));

export const PREPARATIONS = Object.freeze([
  {
    id:'figurenwerkstatt',name:'Entwurfswerkstatt',folder:'Figurenwerkstatt',group:'concepts',
    kind:'Sechs Vorlagen',image:'../IconOrdner/ReiterIcons/Vorbereitungen-v2.webp',
    summary:'Figuren, Häuser, Orte, Fraktionen, Kreaturen und Gegenstände in einer Mappe entwerfen. Bildvarianten vergleichen, Entwürfe verknüpfen und Entscheidungen festhalten.',
    keywords:'Charakter Persönlichkeit Traits Haus Familie Wappen Gefährten Ortswerkstatt Fraktionswerkstatt Kreaturenwerkstatt Gegenstandsentwurf Item Planung'
  },
  {
    id:'regelwerkstatt',name:'Regelwerkstatt',folder:'Regelwerkstatt',group:'concepts',
    kind:'Attacken, Fähigkeiten, Zauber & Eigenschaften',image:'../Magie/assets/zauberzeichen/schulen/magie-v1.webp',
    summary:'Eigene Regeln schreiben, Proben und Wirkungen festlegen und die Entwürfe mit Icon und Zuordnung als Datei austauschen.',
    keywords:'Angriffe Kampfsystem Magie Zauberliste Zaubersprüche Spells Skills Traits Marotten Fertigkeiten Würfel Schaden Zustände Kampfaktionen'
  },
  {
    id:'kartenwerkstatt',name:'Kartenwerkstatt',folder:'Kartenwerkstatt',group:'concepts',
    kind:'Kampfkarten & Dungeons',image:'./Kartenwerkstatt/stamps/lantern.png',
    summary:'Eigene Karten mit Stamps, Licht und Schatten gestalten. Beute verteilen, Fallen und Rätsel vormerken und das Projekt als ZIP mitnehmen.',
    keywords:'Karteneditor Dungeon Battlemap Kampfkarte Stempel Fackeln Container Herausforderungen Abenteuer'
  },
  {
    id:'partnerwahl',name:'Partnerwahl',folder:'Partnerwahl',group:'concepts',
    kind:'Beziehungsplanung',image:'./Partnerwahl/assets/icons/planung.webp',
    summary:'Ehen, Vormundschaften, Rittervaterschaften und weitere Beziehungen aus den Stammbaumakten planen.',
    keywords:'Matchmaker Ehe Verlobung Mündel Vormundschaft Rittervaterschaft Freundschaft Fehde'
  },
  {id:'adharath',name:'Adharath · Dúinreach',folder:'Adharath',group:'realms',kind:'Nomadenvolk',crest:'assets/emblems/previews/realm-duinreach.webp',summary:'Zwölf wandernde albische Stämme bewahren das Erbe des verlorenen Fürstentums Dúinreach.'},
  {id:'blutstadt',name:'Die Blutstadt',folder:'Blutstadt',group:'realms',kind:'Stadt und Inselherrschaften',crest:'assets/crests/blutstadt.webp',summary:'Die ehemalige Kaiserstadt zwischen Alerischer Kirche, Gilden und mächtigen Bürgerhäusern.'},
  {id:'ishtaran',name:'Ishtaran',folder:'Ishtaran',group:'realms',kind:'Sultanat',crest:'assets/emblems/previews/source-07.webp',summary:'Das Erbe Maghneachs, die Dualität und die Häuser der Steppen- und Reiterkultur.'},
  {id:'kemetara',name:'Kemetara',folder:'Kemetara',group:'realms',kind:'Königreich',crest:'assets/previews/kemetara-realm.webp',summary:'Das deltaalbische Erbe Tuilneachs, die pharaonische Familie und der Glaube an die Hohen Drei.'},
  {id:'klythesia',name:'Klythesia',folder:'Klythesia',group:'realms',kind:'Gottkönigtum',crest:'assets/previews/klythesia-sign.webp',summary:'Kyreons Gottkönigtum mit matriarchalen Clans und einer amazonischen Kriegergesellschaft.'},
  {id:'mathringen',name:'Mathringen',folder:'Mathringen',group:'realms',kind:'Kaiserliches Reich',crest:'assets/emblems/previews/realm-mathringen.webp',summary:'Das Land der Greife mit Reichsadel, kaiserlichem Hof und Konkordischer Kirche.'},
  {id:'phalantia',name:'Phalantia',folder:'Phalantia',group:'realms',kind:'Zweikönigreich',crest:'assets/originals/previews/phalantia.webp',summary:'Zwei Königshäuser, die Geruso und eine streng geordnete Kriegergesellschaft.'},
  {id:'solestia',name:'Solestia',folder:'Solestia',group:'realms',kind:'Herzogtum',crest:'assets/originals/previews/solestia.webp',summary:'Ein reiches Herzogtum im Herzen der Seehandelswege, geprägt von Rittertum und höfischer Fechtkunst.'},
  {id:'venalys',name:'Venalys',folder:'Venalys',group:'realms',kind:'Stadtrepublik',crest:'assets/crests/venalys.webp',summary:'Fünf Patrizierhäuser und fünf Dogen, Senat und Rat prägen die große Handelsrepublik.'},
  {id:'leukonia',name:'Leukonia',folder:'Leukonia',group:'argentum',kind:'Provinz Argentums',crest:'assets/emblems/previews/leukonia-v2.webp',summary:'Städte, Archonate und ihre Häuser unter imperialer Verwaltung.'},
  {id:'sylvarant',name:'Vardentia',folder:'Sylvarant',group:'argentum',kind:'Provinz Argentums',crest:'assets/emblems/previews/province-sylvarant-v2.webp',summary:'Die östliche Kernprovinz Argentums und ihre alten, einflussreichen Familien.'},
  {id:'calidaria',name:'Calidaria',folder:'Calidaria',group:'argentum',kind:'Provinz Argentums',crest:'assets/emblems/previews/province-calidaria-v2.webp',summary:'Die Inselwelt der Tlapanui und argentischen Siedler zwischen eigener Überlieferung und imperialem Einfluss.'},
  {id:'herrschaftsverwaltung',name:'Herrschaftswerkstatt von Cenyr',folder:'Herrschaftsverwaltung',route:'Cenyr/',group:'administration',kind:'Herrschaftsverwaltung',image:'../Stammbäume/assets/images/regions/koenigreich-cenyr.png',summary:'Königlicher Rat, neun Grafschaften und ihre Amtsstrukturen. Mit der Dyarchie von Camruisge und der Ortsvorbereitung für Aberllan.',keywords:'Saethwyr Gafyr Wyrm Draig Celtigerns Wacht Vortigerns Ruh Sonnenküste Graue Weite Weidebucht Ährental Tal der Milane Silberinsel Klaueninsel Oilean',scopeLinks:[
    {id:'draig',name:'Grafschaft Celtigerns Wacht'},
    {id:'arthus-streben',name:'Baronie Arthus Streben'},
    {id:'gwendolyns-ufer',name:'Baronie Gwendolyns Ufer'},
    {id:'rhonwens-traenen',name:'Ritterfürstentum Rhonwens Tränen'},
  ]},
  {
    id:'truppenwerkstatt',name:'Truppen und Mannschaften',folder:'Truppenwerkstatt',group:'administration',
    kind:'Truppenwerkstatt',image:'../shared/cenyr-administration/assets/icons/command.webp',
    summary:'Eigene Rollen entwerfen, Befehlsketten zeichnen und freie Posten mit Figuren aus den Stammbäumen besetzen.',
    keywords:'Schiff Schiffe Besatzung Hierarchie Heer Wache Garnison Gefolge Truppe Flotte Adroddwr Straeon Seebär Leere Flasche Tiefenwyrm'
  },
  ...earlierRealms,
].map(entry=>Object.freeze({...entry,href:`./${entry.folder}/${entry.route||''}`,image:entry.image||`./${entry.folder}/${entry.crest}`})));

const searchable = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('de').replace(/ß/g, 'ss');

export function filterPreparations(entries, query = '', group = 'all') {
  const terms = searchable(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    if (group !== 'all' && entry.group !== group) return false;
    const haystack = searchable([
      entry.name, entry.kind, entry.summary, entry.keywords,
      ...(entry.scopeLinks?.map(link => link.name) || []),
      entry.group === 'argentum' ? 'Kaiserreich Argentum' : ''
    ].join(' '));
    return terms.every(term => haystack.includes(term));
  });
}
