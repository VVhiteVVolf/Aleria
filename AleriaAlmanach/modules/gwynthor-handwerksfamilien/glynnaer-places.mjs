import { HOUSE_GLYNNAER_FAMILY } from '../../../Stammbäume/assets/js/data/house-glynnaer-family.js';

const STAMMBAUM_ROOT = '../Stammbäume/';
const GLYNNAER_EMBLEM = `${STAMMBAUM_ROOT}${HOUSE_GLYNNAER_FAMILY.document.emblem}`;
const BANNKREIS_MAP = '../Karten/karte.html?map=cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis';

const people = new Map(HOUSE_GLYNNAER_FAMILY.persons.map(person => [person.id, person]));

const PLACES = [
  {
    id: 'glynnaer-holzhof-eschenrain', art: 'glynnaer-holzhof', thread: 'glynnaer-eschenrain', mapPinId: 'gwynthor-marking-079',
    title: 'Holzhof am Eschenrain', type: 'Holzhof', subtitle: 'Holzlager und Auftragsarbeiten der Glynnaer',
    scenes: [
      {
        key: 'lagerplatz', title: 'Lagerplatz',
        cast: [['elgan-glynnaer', 'Leitung des Holzhofs'], ['gwennan-glynnaer', 'Lagerbuch und Ausgabe']],
        intro: [
          'Am Eschenrain duftet das nasse Laub. Unter dem offenen Dach liegen die gekennzeichneten Bündel für Gwynthor. Ein Karren wartet an der trockenen Seite des Platzes. Gwennan Glynnaer hält das Lagerbuch aufgeschlagen und lässt Elgan die Marken nennen.',
          'Die Liste für die Grüne Sehne stimmt fast. Ein Bündel trägt einen anderen Vermerk. Elgan bittet den angekommenden Besucher, den Lieferschein vorzulesen, bevor die Ladung den Hof verlässt.'
        ],
        hint: 'Die Lieferung für Gwynthor gemeinsam abgleichen.'
      },
      {
        key: 'arbeitsschuppen', title: 'Arbeitsschuppen', cast: [['elgan-glynnaer', 'Annahme von Holzarbeiten']],
        intro: [
          'Im niedrigen Schuppen trocknen schlichte Gerätestiele und Brettstücke. Elgan Glynnaer räumt den vorderen Tisch frei, damit ein neues Stück oder ein altes Muster darauf Platz hat.',
          'In einer Spalte des Auftragsbuchs bleibt Platz für den neuen Auftrag. Elgan möchte wissen, wofür das Stück gedacht ist und bis wann es wieder mitgenommen werden soll.'
        ],
        hint: 'Einen Holzauftrag oder eine Ausbesserung besprechen.'
      }
    ]
  },
  {
    id: 'glynnaer-jagdhaus-stiller-horst', art: 'glynnaer-jagdhaus', thread: 'glynnaer-stiller-horst', mapPinId: 'gwynthor-marking-073',
    title: 'Jagdhaus am Stillen Horst', type: 'Jagdstätte', subtitle: 'Jagdstube und Falkenhof der Glynnaer',
    scenes: [
      {
        key: 'jagdstube', title: 'Jagdstube', cast: [['rheon-glynnaer', 'Leitung von Jagdhaus und Falkenhof']],
        intro: [
          'Die Jagdstube liegt hinter einer niedrigen Schwelle. Auf der Bank trocknen Mäntel, und über dem Tisch hängt eine schlichte Wegskizze. Rheon Glynnaer hat an einem Abzweig nahe dem Bach eine frische Markierung gesetzt.',
          'Ein Gast fragt, warum der Waldweg dort gesperrt ist. Rheon schenkt ihm ein und fragt, von welcher Seite er gekommen ist. Am Tisch ist noch Platz für jemanden, der den Abzweig heute gesehen hat.'
        ],
        hint: 'Nach dem gesperrten Waldweg fragen.'
      },
      {
        key: 'falkenhof', title: 'Falkenhof', cast: [['rheon-glynnaer', 'Betreuung der Falknerei']],
        intro: [
          'Der Hof hinter dem Haus ist von einer niedrigen Mauer eingefasst. Unter dem Dach bleibt es still, bis ein Vogel auf seiner Sitzstange die Flügel ausbreitet. Rheon Glynnaer bittet die Ankommenden, am Tor kurz stehen zu bleiben.',
          'Vom Hofrand aus stellt Rheon die Falknerei vor. Wer sich für die Vögel interessiert, kann fragen, wie der Alltag am Stillen Horst aussieht und welche Begegnungen sich für einen weiteren Besuch anbieten.'
        ],
        hint: 'Rheon und die Vögel am Falkenhof kennenlernen.'
      },
      {
        key: 'waldrand', title: 'Waldrand', cast: [['rheon-glynnaer', 'Ansprechpartner am Jagdhaus']],
        intro: [
          'Hinter der letzten Wiesenbiegung wird der Weg schmal. An der Grenze zum Wald bieten ein flacher Stein und eine abgestellte Laterne einen weithin sichtbaren Treffpunkt. Von hier sieht man die Rauchfahne des Jagdhauses über den Bäumen.',
          'Rheon Glynnaer hat den Waldrand für eine Verabredung am Eingang zum Revier vorgeschlagen. Wer hier angekommen ist, kann warten, nach dem Jagdhaus fragen oder Nachricht für die nächste Gruppe hinterlassen.'
        ],
        hint: 'Eine Begegnung am Zugang zum Revier beginnen.'
      }
    ]
  }
];

function buildScene(place, scene, asset) {
  const sessionCastDetails = scene.cast.map(([personId, role]) => ({
    schemaVersion: 1, id: people.get(personId).worldPersonId, role
  }));
  const placeLinks = `<p><a href="${BANNKREIS_MAP}&amp;pin=${place.mapPinId}">Ort auf der Bannkreiskarte</a> · <a href="./AleriaAlmanach.html?entry=glynnaer-gruene-sehne">Zur Grünen Sehne</a> · <a href="${STAMMBAUM_ROOT}Stammbaum.html?family=haus-glynnaer&amp;mode=view">Familie Glynnaer</a></p>`;
  return {
    schemaVersion: 1,
    pageTitle: scene.title,
    commentThreadKey: `${place.thread}-${scene.key}`,
    image: asset(`${place.art}/scenes/${scene.key}`),
    imageWidth: 34,
    imageTall: true,
    imageFit: 'cover',
    imagePosition: 'center',
    sessionPage: true,
    sessionCast: sessionCastDetails.map(person => person.id),
    sessionCastDetails,
    sessionIntro: scene.intro.map(text => `<p>${text}</p>`).join('') + placeLinks,
    sessionHint: scene.hint,
    sessionLocation: `${place.title} · ${scene.title}`,
    sessionEmptyTitle: scene.title,
    sessionEmptyText: 'Der erste Beitrag eröffnet die Szene.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

export function buildGlynnaerPlaces(asset) {
  return PLACES.map(place => {
    const pages = place.scenes.map(scene => buildScene(place, scene, asset));
    const image = pages[0].image;
    return {
      id: place.id, title: place.title, type: place.type, subtitle: place.subtitle,
      category: 'Bannkreis Gwynthor', stamp: 'GLYNNAER · BANNKREIS GWYNTHOR',
      symbol: GLYNNAER_EMBLEM, image, previewImage: image,
      schemaVersion: 1, multipage: true, appendCommentsPage: false, enablePageComments: true,
      sessionCast: [...new Set(pages.flatMap(page => page.sessionCast))],
      pages
    };
  });
}
