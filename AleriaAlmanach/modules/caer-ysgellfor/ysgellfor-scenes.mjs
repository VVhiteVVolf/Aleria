import { YSGELLFOR_WORK_LOCATIONS } from './ysgellfor-worksites.mjs';
import { YSGELLFOR_MILITARY_INVESTIGATOR } from './ysgellfor-assigned-services.mjs';
import { YSGELLFOR_INN_SCENES } from './ysgellfor-inn.mjs';
import { YSGELLFOR_LOCATIONS } from './ysgellfor-locations.mjs';
import { YSGELLFOR_ARMS_STAFF } from './ysgellfor-watch.mjs';

export const YSGELLFOR_ART = '/AleriaAlmanach/assets/caer-ysgellfor';
export const YSGELLFOR_MAP_ID = 'caer-ysgellfor';
export const YSGELLFOR_MAP = `/Karten/karte.html?map=${YSGELLFOR_MAP_ID}`;
export const YSGELLFOR_MAP_IMAGE = '/Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/caer-ysgellfor/Kartenbilder/caer-ysgellfor-v7.webp';

export const YSGELLFOR_SCENES = {
  burg: [
    { id: 'zollstation-westen', title: 'Südwestliche Zollstation', people: ['nerys', 'rhiwallon'],
      intro: 'Unter dem Dach der südwestlichen Station vergleicht Nerys die Zettel der abfahrenden Wagen mit den Vermerken vom Vorratshof. Einen Fuhrmann mit einer fehlenden Angabe bittet sie kurz an die Seite, damit die Straße nach Gwynthor frei bleibt. Rhiwallon klärt Fragen zu Abgaben und Fracht.' },
    { id: 'zollstation-osten', title: 'Nordöstliche Zollstation', people: ['idwal', 'gwenonwy'],
      intro: 'Wagen aus Bronhir und Bronfelen halten an Idwals Posten. Er schickt Lieferungen zur Annahme auf den Vorratshof und gibt die Straße für Reisende frei. Gwenonwy gleicht unklare Angaben ab und gibt dem Fuhrmann einen Vermerk für Briallen an der Waage mit.' },
    { id: 'burghof', title: 'Hof der Hauptburg', people: ['rhydric', 'aelwyn', 'perwyn', 'madog', 'helban', 'oeneth'],
      intro: 'Der schlichte Hof liegt südlich der geraden Durchgangsstraße. Bittsteller, Boten und Angehörige der Wache treffen sich hier. Helban trägt Schriftstücke über den Hof, während Oeneth Wasser zum Zwinger bringt. Rhydric und sein Stellvertreter Aelwyn empfangen Menschen mit dringenden Anliegen gewöhnlich im Hof oder in der Amtsstube.' },
    { id: 'amtsstube', title: 'Amtsstube des Statthalters', people: ['rhydric', 'aelwyn', 'madog', 'rhiwallon', 'iwrwyn', 'talyfer', 'helygae'],
      intro: 'Auf dem Tisch liegen Eingaben der Höfe, Briefe aus Gwynthor und eine Übersicht über die eingegangenen Fuhren. Rhydric entscheidet über örtliche Amtsangelegenheiten und Aelwyn nimmt in seiner Abwesenheit Eingaben an. Madog und Rhiwallon bringen Fragen aus der zivilen Verwaltung zur Sprache. Iwrwyn hält die Bescheide fest. Talyfer legt dem Hauptmann seinen Bericht zu örtlichen Fällen vor. Helygae bringt Schreiben aus Gwynthor in die Amtsstube.' },
    { id: 'wachstube', title: 'Wachstube', people: ['maeron', 'cefin', 'nerys', 'idwal', 'talyfer', YSGELLFOR_MILITARY_INVESTIGATOR.key],
      intro: 'Eine Bank zieht sich unter dem kleinen Fenster entlang. Hier melden sich Leute von der Straße, wenn sie Hilfe brauchen oder eine Beobachtung machen wollen. Wachvogt Maeron hält die Meldungen des Tages fest. Fragen zum Dienstgerät bespricht er mit Cefin. Talyfer nimmt Anliegen zu örtlichen Fällen entgegen. Der militärische Ermittler prüft hier Dienstvorfälle der Wache und der Besatzung.' },
    { id: 'mannschaftsstube', title: 'Mannschaftsstube', people: ['cefin', ...YSGELLFOR_ARMS_STAFF, 'maeron', 'nerys', 'idwal', 'perwyn'],
      intro: 'Betten und Truhen stehen eng an den Wänden. In der Mitte bleibt gerade Platz für einen Tisch, an dem die Wachleute schreiben, flicken und essen. Cefin kommt in die Unterkunft, wenn Dienstgerät ausgegeben oder zurückgenommen wird.' },
    { id: 'burgkueche', title: 'Burgküche', people: ['eluned', 'perwyn', 'neryn'],
      intro: 'Am Herd bereiten Eluned und Neryn den einfachen Tisch für Burg und Wache vor. Eine Bank vor der Tür bietet Boten und Helfern Platz für eine kurze Pause. Vorräte für die Stadt werden auf dem Wirtschaftshof geführt.' },
    { id: 'hauptmannskammer', title: 'Kammer des Hauptmanns', people: ['rhydric', 'perwyn', 'perdwen'],
      intro: 'Ein Bett, eine Truhe und ein enger Schreibplatz bilden Rhydrics persönlichen Raum. Unfertige Briefe warten auf dem Tisch. Perwyn richtet ihm Besorgungen aus. Perdwen bringt frische Wäsche und füllt den Wasserkrug.' },
    { id: 'brunnenhof', title: 'Brunnenhof', people: ['eluned', 'iorwerth', 'perdwen', 'oeneth'],
      intro: 'Am Brunnen holen Burgküche und Nachbarn ihr Wasser. Perdwen bringt hier die Wäsche zusammen. Oeneth füllt die Eimer für die Hunde und trägt sie zum Zwinger. Wer aus dem Hof tritt, hört bereits die Wagen auf der nahen Straße.' },
    { id: 'burgschreibstube', title: 'Burgschreibstube', people: ['iwrwyn', 'rhewella', 'helban', 'madog', 'helygae'],
      intro: 'Iwrwyn und Rhewella teilen sich einen langen Tisch in der schmalen Stube. Hier kommen Eingaben an, hier entstehen Abschriften und hier liegen die amtlichen Register der Burg. Helban bringt fertige Schreiben zur Amtsstube oder an das Tor. Helygae nimmt Dienstbriefe und Rückmeldungen für ihre nächste Reise nach Gwynthor entgegen.' },
    { id: 'burgarrest', title: 'Kleiner Burgarrest', people: ['firric', 'maeron', 'hakon', 'ragnvald'],
      intro: 'Im Vorraum des kleinen Arrests stehen eine Bank, ein Wasserkrug und ein Tisch mit dem Übergabebuch. Firic nimmt Anordnungen und Übergaben entgegen. Hakon und Ragnvald, zwei Reisende aus Aldrimar, werden hier vorläufig festgehalten. Die Entscheidung über ihren weiteren Aufenthalt steht aus.' },
    { id: 'hundezwinger', title: 'Hundezwinger und Auslauf', people: ['abaelor', 'oeneth', 'maeron'],
      intro: 'Ein schlichtes Vordach hält die Liegeplätze trocken. Im kleinen Auslauf stehen Tränken. Abaelor schreibt auf, welche Hunde mit der Wache oder Tegid unterwegs sind. Oeneth bringt Wasser und frische Einstreu.' },
    { id: 'burgmetzgerei', title: 'Burgmetzgerei neben der Küche', people: ['brenor', 'kyrban', 'cyror', 'tegid', 'eluned'],
      intro: 'Brenors Werkbank steht in einer kleinen Nebenstube der Küche. Tegid bringt Wildbret zur Tür. Eluned bespricht mit Brenor, was die Küche für den nächsten Tisch braucht. Kyrban hält die Lieferliste fest und Cyror bringt Körbe und saubere Tücher.' },
    { id: 'burgkapelle', title: 'Kleine Burgkapelle', people: ['abaelen', 'neddyr', 'saithen'],
      intro: 'Im schmalen Raum stehen einige Holzbänke im Licht des kleinen Fensters. Der blinde Burgkaplan Abaelen steht aufrecht an seinem schlichten Stab. Neddyr liest ihm vor, welche Anliegen eingegangen sind. Saithen richtet die Bänke und bleibt in der Nähe, falls jemand Hilfe braucht.' },
    { id: 'burggrabfeld', title: 'Gräberfeld am Burgrand', people: ['kyror', 'uwchban', 'neddyr', 'saithen'],
      intro: 'Auf dem kleinen Feld stehen gepflegte Grabzeichen zwischen Gras und einem schmalen Weg. Kyror und Uwchban legen ihre Arbeit beiseite, als Neddyr und Saithen zu ihnen kommen. Beide Büßer halten ihre helle Maske in der Hand. Mit unverdeckten Gesichtern hören sie Neddyr schweigend zu, während er die anstehenden Arbeiten bespricht.' }
  ],
  haus: [
    { id: 'ysgellfor-wohnstube', title: 'Wohnstube der Ysgellfor', people: ['madog', 'angharad', 'gwenonwy', 'iorwerth'],
      intro: 'Dicht an der Mauer des Burgbereichs liegt das Wohnhaus der Ysgellfor. In der Stube stehen der Familientisch und eine niedrige Bank neben dem Ofen. Wer die Familie mit einem privaten Anliegen aufsucht, wird hier empfangen.' },
    { id: 'ysgellfor-schreibkammer', title: 'Schreibkammer der Ysgellfor', people: ['rhiwallon', 'gwenonwy', 'madog'],
      intro: 'Hier bewahren die Ysgellfor ältere Zollbücher, Abschriften und Briefe auf. Gwenonwy gleicht am Fenster einen Ablieferungszettel ab, während Rhiwallon Fragen zu den Abgaben beantworten kann. Urkunden der Statthalterschaft werden in der Burg geführt.' }
  ],
  herberge: YSGELLFOR_INN_SCENES,
  schmiede: [
    { id: 'schmiedewerkstatt', title: 'Schmiedewerkstatt', people: ['mabon', 'celyn', 'brenwyn'],
      intro: 'Am Amboss liegen Beschläge, Eisenhaken und ein ausgebrochener Spaten. Mabon schaut am Werkstatttor zuerst auf Huf und Eisen. Brenwyn legt die fertigen Nägel nach Größe aus. Auf der Werkbank steht ein Rad, für das Celyn am Nachmittag das Maß des neuen Reifens bringt.' },
    { id: 'stellmacherei', title: 'Stellmacherei', people: ['celyn', 'mabon', 'cyrwen'],
      intro: 'Unter dem Vordach trocknen Leisten und Speichen. Celyn prüft, ob die Nabe Spiel hat, und zeigt Cyrwen den Spalt am Zapfen. Cyrwen hält das Rad fest, während Celyn Maß nimmt. Wenn das Holz sitzt, kann Mabon den Reifen anpassen.' }
  ],
  vorratshof: [
    { id: 'annahmehof', title: 'Annahmehof und Waage', people: ['madog', 'briallen', 'gwenonwy', 'tegid', 'thalen'],
      intro: 'Briallen legt die Gewichte auf und ruft Gwenonwy die Menge vom Waagebalken zu. Ein feuchter Sack steht abseits, bis Madog entschieden hat, wie er erfasst wird. Tegid wartet mit Wildbret und Fellen auf seinen eigenen Eintrag. Thalen bringt die freigegebenen Säcke zum Speicher.' },
    { id: 'kornspeicher', title: 'Kornspeicher', people: ['angharad', 'briallen', 'iorwerth', 'lleuar'],
      intro: 'Sackmarken trennen die Lieferungen aus den Höfen des Bannkreises, Bronhir und Bronfelen. Iorwerth läuft mit der Liste an den trockenen Stapeln entlang. Lleuar räumt den Gang frei und legt Bretter für die nächste Lieferung aus. Briallen bringt neue Meldungen von der Waage.' },
    { id: 'warenlager', title: 'Warenlager', people: ['angharad', 'briallen', 'tegid'],
      intro: 'Obst und Gemüse stehen luftig in Kisten. Briallen weist Tegid mit dem Wildbret zur kühlen Kammer und mit den Fellen zum trockenen Abteil. Angharad stellt die ältere Ware zur Tür, damit sie auf die erste Fuhre nach Gwynthor kommt.' },
    { id: 'remise', title: 'Wagenremise', people: ['iorwerth', 'briallen', 'celyn', 'thalen'],
      intro: 'Iorwerth stellt die Fracht in Ladereihenfolge unter das Remisendach. Thalen weist den Fuhrleuten ihre Plätze zu und legt die Plane bereit. Briallen lässt das Verladen für einen Augenblick warten, während Celyn am rechten Hinterrad nach der lockeren Nabe schaut.' }
  ],
  ackerhof: [
    { id: 'ackerhof', title: 'Ackerhof bei den Feldern', people: ['mair', 'gwenonwy', 'guto', 'gwenella', 'iwrban', 'brenor', 'brenwyn'],
      intro: 'An das Haus der Caeonwydd schließen Beete, Obstbäume und Getreidestreifen an. Mair legt am Hoftisch Saatgut für den nächsten Anbau zurück, während Gwenonwy die verfügbare Menge aufschreibt. Gwenella sortiert das Gemüse, Iwrban trägt die kleinen Körbe herbei und Guto zieht den Karren an die Tür. Brenor und Brenwyn sind vor oder nach ihrer Arbeit an der Burg und in der Schmiede hier anzutreffen.' }
  ],
  viehhof: [
    { id: 'viehhof', title: 'Viehhof und Koppel', people: ['guto', 'tegid', 'mair', 'saithwyn', 'avelin', 'nerys'],
      intro: 'Guto setzt am Stall einen neuen Gatterriegel ein. Saithwyn füllt die Tränke und Avelin stellt die Milcheimer zum Spülen bereit. Mair bringt Futter vom Ackerhof und Tegid hält auf dem Weg zum Vorratshof kurz am Zaun. Nerys kehrt nach ihrer Ablösung am Südwesttor auf den Hof zurück.' }
  ],
  kraemerladen: [
    { id: 'maesren-kraemerladen', title: 'Ladenstube von Maesrens Reisebedarf', people: ['anwen', 'rhufan', 'tegan'],
      intro: 'Am offenen Straßenrand bei der nordöstlichen Durchfahrt gibt Rhufan die gepackte Ware über den Tresen. Tegan streicht den Verkauf in ihrer Liste an und zeigt Anwen, welches Fach leer wird. Anwen möchte die nächste vorbeikommende Fuhre für den Nachschub nutzen und spricht einen Fuhrmann am Tresen darauf an.' }
  ],
  ...Object.fromEntries(YSGELLFOR_WORK_LOCATIONS.map(({ key, scene }) => [key, [scene]]))
};

export function ysgellforSceneImage(id) {
  return `${YSGELLFOR_ART}/scenes/${id}.webp`;
}

export function ysgellforSceneDestination(sceneId) {
  const location = YSGELLFOR_LOCATIONS.find(({ key }) => YSGELLFOR_SCENES[key].some(scene => scene.id === sceneId));
  if (!location) throw new Error(`Unbekannte Szene Caer Ysgellfor: ${sceneId}`);
  const entryId = location.id;
  const commentThreadKey = `caer-ysgellfor-${sceneId}`;
  const threadId = `${entryId}::session:${commentThreadKey}`;
  return { entryId, commentThreadKey, threadId, href: `/AleriaAlmanach/AleriaAlmanach.html?entry=${entryId}&thread=${encodeURIComponent(threadId)}` };
}
