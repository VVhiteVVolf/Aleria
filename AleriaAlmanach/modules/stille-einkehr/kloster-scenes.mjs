import { sceneImage, STILLE_EINKEHR_MAP } from './kloster-location.mjs';
import { KLOSTER_FAMILY_NAME, KLOSTER_PEOPLE } from './kloster-people.mjs';
import { KLOSTER_MAP_URL, KLOSTER_PLACES, klosterPinId } from '../../../shared/stille-einkehr/kloster-orte.mjs';

function mapParagraph(id) {
  const place = KLOSTER_PLACES.find(item => item.scenes.includes(id));
  const overview = id === 'klosteransicht' || id === 'quellpfad';
  if (!place && !overview) return '';
  const suffix = overview ? '' : `&amp;pin=${klosterPinId(place.key)}`;
  const label = overview ? 'Klosterkarte öffnen' : 'Diesen Ort auf der Klosterkarte zeigen';
  return `<p><a href="..${KLOSTER_MAP_URL}${suffix}" target="_blank" rel="noopener">${label}</a></p>`;
}

const rooms = {
  klosteransicht: ['Das verlassene Kloster', [
    'Nördlich von Caer Ysgellfor liegt die Stille Einkehr über dem See in den bewaldeten Hängen. Die Gemeinschaft der Kampfmönche weihte das Kloster Sylvana, die hier auf Cenyrisch Sylvanaeth genannt wurde. Sie lebte enthaltsam und naturverbunden. Ihr Schutz galt dem Kloster, der Quelle oberhalb des Hangs und dem Ahnenbaum des Fionnbharr auf seiner eigenen Seeinsel.',
    `Die Gemeinschaft nahm Waisenkinder auf. Wer hier lebte, trug den Nachnamen ${KLOSTER_FAMILY_NAME}. Der Asketenmeister ${KLOSTER_PEOPLE.asketenmeister.name}, ein 450 Jahre alter Kampfmönch und Meister der Kampfweise der Sylvanaeth, ist vor Kurzem gestorben. ${KLOSTER_PEOPLE.hueterin.name} und ${KLOSTER_PEOPLE.hueter.name} sollten ihm gemeinsam nachfolgen. Nach Maelgorns Tod verließen die Schüler das Kloster. Jetzt stehen Kapelle, Werkstätten und Wohntrakt leer.`,
    'Einer alten Überlieferung nach schützte schon ein albisches Heiligtum den Ahnenbaum. Ob es unter dem Kloster lag, bleibt ungewiss. Auch von früheren Besuchen der Druidin Tlachtga wird berichtet.',
    `<a href="${STILLE_EINKEHR_MAP}">Kloster und Ahnenbaum auf der Bannkreiskarte</a>`
  ]],
  'uebungs-und-meditationsplatz': ['Übungs- und Meditationsplatz', [
    'Der Platz hinter der Mauer öffnet sich zum Wald. Auf den flachen Steinplatten übten die Asketen die Formen ihrer Schule. Entlang der niedrigen Mauer blieben steinerne Sitze für die Meditation frei. Der Wind ist hier lauter als im Kreuzgang.'
  ]],
  kapellenschiff: ['Kapellenschiff', [
    'Schlichte Bögen tragen das Schiff der Sylvanaeth. Licht fällt seitlich über die leeren Bänke und auf den Steinboden. Die Gemeinschaft kam hier zur Einkehr zusammen, bevor sie sich über das Haus und seine Wachtplätze verteilte.'
  ]],
  quellaltar: ['Quellaltar', [
    'Im hinteren Bereich der Kapelle steht ein niedriger Altar aus unpoliertem Stein. Wasser rinnt in ein flaches Becken in der Mauer. Es erinnert an den Schutz der Quelle oberhalb des Klosters. Die Tücher am Altar sind ausgebleicht.'
  ]],
  'stiller-seitenraum': ['Stiller Seitenraum', [
    'Der kleine Raum neben dem Kapellenschiff hat nur schlichte Sitze und eine Nische für eine Kerze. Hier konnte sich jemand aus dem gemeinsamen Gebet zurückziehen. Bei offener Tür bleibt das Wasser am Altar gerade noch hörbar.'
  ]],
  krypta: ['Krypta', [
    'Unter der Kapelle liegen steinerne Gräber zwischen den Pfeilern. Die Gemeinschaft gedachte hier der Toten. Am anderen Ende führt ein schmaler Durchgang zu den tieferen Fundamenten.'
  ]],
  'krypta-untergrund': ['Untergrund der Krypta', [
    'Unter dem gemauerten Gewölbe wird der Gang enger. Zwischen älter wirkenden Steinlagen tritt feuchter Fels hervor. Wie alt diese Mauern sind und ob sie zum überlieferten Heiligtum gehörten, lässt sich an ihnen allein nicht erkennen.'
  ]],
  hoehlengewoelbe: ['Höhlengewölbe', [
    'Hinter der letzten gemauerten Schwelle öffnet sich der natürliche Fels. Von der Decke tropft Wasser. Seitlich fällt schwaches Licht aus einer Felsspalte ein. Wo sie endet, führt ein schmaler Durchlass tiefer unter das Kloster.'
  ]],
  tiefengang: ['Tiefengang', [
    'Hinter dem Durchlass fällt der Fels ab. Die Wände rücken so nah zusammen, dass einzelne Tropfen von beiden Seiten zu hören sind. Hinter einer Biegung schimmert kaltes Licht auf dem nassen Gestein. Von dort kommt das leise Geräusch fließenden Wassers.'
  ]],
  'heilige-quellhoehle': ['Heilige Quellhöhle', [
    'Nach dem engen Gang öffnet sich tief im Fels die Quellhöhle. Durch ein Loch in der hohen Decke fällt ein schmaler Strahl Tageslicht. Er trifft auf klares Wasser, das aus einer Felsspalte aufsteigt und sich in einer natürlichen Mulde sammelt. Außerhalb des Lichtstrahls verlieren sich die alten Felswände im Dunkel.',
    'Den Asketen galt diese Quelle als der Sylvanaeth heilig. Sie ließen den Fels, das Wasser und das Ufer in ihrer natürlichen Form.'
  ]],
  brunnenplatz: ['Brunnenplatz', [
    'Der Brunnen liegt zwischen dem Wohntrakt und dem Weg zur Kapelle. Auf seinem abgeriebenen Rand ruhte früher der Eimer. Von hier trug der Hausdienst Wasser in Küche und Zellen.'
  ]],
  klosterfriedhof: ['Klosterfriedhof', [
    'Niedrige Grabsteine liegen zwischen Farn und Laub innerhalb der Einfriedung. Die letzten Reihen stehen im Schatten des Waldes. Ein kurzer Steinweg führt vom Friedhof zur Kapelle zurück.'
  ]],
  klostergang: ['Klostergang', [
    'Der überdachte Gang verbindet Kapelle und Wohntrakt. In den Öffnungen gegenüber fällt das Licht auf den Hof. Unter den Bögen fanden die Asketen auch bei Regen einen ruhigen Ort für ihre täglichen Gänge.'
  ]],
  quellpfad: ['Quellpfad', [
    'Hinter der Klostermauer steigt der schmale Weg durch den Wald zur Quelle an. Feuchtigkeit dunkelt das Gestein am Hang. Zwischen den Stämmen ist tiefer unten der See zu erkennen. Der Ahnenbaum steht weiter draußen auf seiner Insel.'
  ]],
  wohntrakt: ['Wohntrakt und Zellen', [
    'Schmale Türen führen vom Gang in die Zellen. Ein Bett, ein Haken für die Robe und ein niedriger Schemel genügten den meisten Bewohnern. Die wenigen Fenster geben den Blick auf die Mauer und den Wald frei.'
  ]],
  'kueche-vorratskammer': ['Küche und Vorratskammer', [
    'Neben dem kalten Herd öffnet sich der Durchgang zur Vorratskammer. Im kühlen Nebenraum stehen Regale für Getreide, getrocknete Kräuter und Honig. Der Küchendienst bereitete hier das schlichte gemeinsame Mahl vor.'
  ]],
  waisenstube: ['Waisenstube', [
    'Abseits der Mönchszellen liegt eine helle Stube mit einfachen Schlafplätzen. Kinder ohne Angehörige fanden hier Unterkunft und Betreuung. Die Bänke dienten zum Essen, Lernen und Ausbessern der Kleidung.'
  ]],
  imkerei: ['Imkerei', [
    'Am sonnigen Rand des Klostergartens stehen Bienenstöcke unter einem niedrigen Dach. Der Bienenwart pflegte die Völker und achtete auf Blüten am Waldrand. Der Honig ging in die Küche, das Wachs in die Werkstatt.'
  ]],
  kerzenmacherei: ['Kerzenmacherei', [
    'An der Werkbank hängen Dochte und einfache Kerzen zum Trocknen. Bienenwachs aus der Klosterimkerei lieferte das Licht für Kapelle, Zellen und Winterarbeit. Das Handwerk wurde im Haus nach Zunftregeln weitergegeben.'
  ]]
};

export function buildKlosterScene(id) {
  const [pageTitle, paragraphs] = rooms[id];
  return {
    schemaVersion: 1,
    pageTitle,
    commentThreadKey: id,
    sessionPage: true,
    image: sceneImage(id),
    imageWidth: 32,
    imageTall: true,
    imageFit: 'cover',
    imagePosition: 'center',
    sessionIntro: paragraphs.map(text => `<p>${text}</p>`).join('') + mapParagraph(id),
    sessionLocation: `Stille Einkehr · ${pageTitle}`,
    sessionStatus: 'active',
    sessionParticipants: [],
    sessionEmptyTitle: pageTitle,
    sessionEmptyText: 'Die Anlage ist verlassen. Hier kann eine Szene beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}
