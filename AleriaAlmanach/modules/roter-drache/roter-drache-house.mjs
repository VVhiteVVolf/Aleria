import { expandGuestVacancies } from '../guest-register/guest-register-vacancies.mjs';
import { DRACHE_ANIMALS, DRACHE_DEPARTMENTS, DRACHE_PEOPLE, DRACHE_PEOPLE_BY_KEY } from './roter-drache-roster.mjs';
import { DRACHE_LOCATION, DRACHE_SIGN, dracheSceneImage } from './roter-drache-art.mjs';

const paragraphs = (...texts) => texts.map(text => `<p>${text}</p>`).join('');
const person = key => DRACHE_PEOPLE_BY_KEY[key];
const household = DRACHE_PEOPLE.filter(({ family }) => family);
const connection = person => ({ type: 'connection', name: person.name, detail: person.family || person.role,
  image: person.portrait, imageFormat: 'portrait' });
const heading = title => ({ type: 'heading', title, detail: '' });
const trait = (icon, title, detail) => ({ icon: `../IconOrdner/Cktraits/Trait_${icon}.png`, title, detail });

export function completeDracheOverview(page) {
  const overview = {
    ...page, image: dracheSceneImage('aussenansicht'), imageFit: 'cover', imagePosition: 'center',
    pageTitle: 'Zum Roten Drachen · Taverne und Herberge',
    description: paragraphs(
      'An der Hauptstraße von <strong>Gwynthor nach Rhosmere</strong> hängt das rote Drachenschild über einer Herberge mit Wagenhof, Stallungen und Brau- und Brennhaus. Reisende kehren zum Essen ein, finden ein Bett oder warten hier auf Geleit für die Weiterfahrt. Der Hof liegt auf gepachtetem Grund in der Gegend von Morddwr.',
      'Egan und Mairead Gochwyr führen den Familienbetrieb. Die Penderyn bilden Brauer aus, beaufsichtigen die Produktion und stellen über die <strong>Drakenschluck-Söldner</strong> drei Wachen. Catrins Küche nimmt Wild, Fisch und Gemüse aus der Gegend an. Das rauchige Brandhorn ist das Hausbier aus der Zeit des Roten Geißbocks.',
      'Die Herberge hat Einzel- und Doppelkammern auf mehreren Etagen. Eira behält die Schlüssel und die Belegung im Blick. Wer ein Pferd oder einen Wagen unterstellen will, meldet sich bei Owain im Hof.',
      '<a href="/Karten/karte.html?map=roter-drache-erdgeschoss" target="_blank" rel="noopener">Innenplan der Herberge öffnen</a>'),
    quote: '„Ich glaub, das reicht für heute, alter Freund.“', quoteBy: 'Egan Gochwyr, zu Goron am Tresen',
    stats: [
      ['Lage', DRACHE_LOCATION], ['Früherer Name', 'Zum Roten Geißbock'], ['Eigentümer', 'Egan Gochwyr'],
      ['Innenbetrieb', 'Mairead Gochwyr'], ['Gildenpartner', 'Penderyn Destillerie'],
      ['Herberge', 'Einzel- und Doppelkammern · Waschgelegenheit · Gepäckverwahrung'],
      ['Wagenhof', 'Unterstände und Gastpferdeplätze'], ['Wache', 'Drei stationierte Drakenschluck-Söldner']
    ]
  };
  delete overview.commentSequence;
  return overview;
}

export function completeEganBiography(page) {
  const egan = person('egan');
  return {
    ...page, pageTitle: 'Egan Gochwyr · Vom Späher zum Wirt', image: egan.portrait, imageFit: 'contain',
    quote: '„Früh. Ich hör dich.“', quoteBy: 'Egan Gochwyr, als Mairead die Reparatur von Zimmer drei einfordert',
    description: paragraphs(egan.bio),
    stats: [
      ['Herkunft', egan.origin], ['Alter', '57 Jahre'], ['Familie', egan.family],
      ['Früherer Dienst', 'Bogenschütze und Späher der Gafyr'], ['Heutige Aufgabe', egan.role],
      ['Verträge', 'Pacht in Morddwr · Gildenvertrag mit Penderyn']
    ],
    biography: {
      ...page.biography, portrait: egan.portrait, biographyTitle: 'Der Wirt hinter dem Tresen',
      biographyText: paragraphs(egan.bio),
      abilitiesTitle: 'Art und Zuständigkeiten',
      abilities: [
        trait('education_martial_3', 'Das Auge des Spähers', 'Egan hört am Tresen lange zu. Wenn sich ein Streit anbahnt, bemerkt er ihn meist, bevor jemand aufsteht.'),
        trait('education_stewardship_3', 'Der Hausherr', 'Pacht, Gildenvertrag, größere Lieferabsprachen und die Außenvertretung bleiben seine Verantwortung.'),
        trait('family_first', 'Verlässliche Hände', 'Egan und Mairead arbeiten seit der Gründung zusammen. Ihre Zuständigkeiten reichen vom Ausschank bis zur Belegung der Kammern.')
      ],
      historyTitle: 'Vom Roten Geißbock zum Roten Drachen',
      historyText: paragraphs(
        'Egan diente den Gafyr im Krieg gegen Ceitheach. Nach seiner Verwundung kehrte er nach Morddwr zurück. Mit der Abfindung und der Hilfe der Familie eröffnete er eine Veteranenschenke namens <em>Zum Roten Geißbock</em>. An den Tischen saßen bald auch Fuhrleute, Boten und Händler.',
        'Die Teyrngarch boten an, die Schenke zu kaufen oder in ihre Zunft aufzunehmen. Egan lehnte ab. Danach verzögerten sich Lieferungen und Kundschaft wurde unterwegs abgefangen. Die Hausüberlieferung nennt die Melynwyrdd-Bande. Duncan Gafyr griff ein. Eine Verantwortung der Teyrngarch ließ sich nicht belegen.',
        'Die Penderyn boten einen Schutz- und Liefervertrag an, der Egan die Leitung des Hauses ließ. Die Lieferwege beruhigten sich. Mit dem neuen Schild über der Tür wurde aus dem Geißbock der Rote Drache.'),
      worksTitle: 'Egans Aufgaben',
      works: ['Ausschank und Empfang', 'Verträge und Vertretung in Morddwr', 'Hausfrieden und größere Entscheidungen', 'Absprachen mit Mairead, Gethin und Caradog'],
      trivia: ['Das alte Geißbockschild liegt im Werksschuppen.', 'Goron gibt an, die Lagerung des Biers am Klang eines Bechers zu erkennen.'],
      quotes: ['„Ich glaub, das reicht für heute, alter Freund.“'],
      connectionsTitle: 'Familie und Gildenpartner',
      connections: [
        connection(person('mairead')), connection(person('owain')), heading('Brau- und Brennhaus'),
        connection(person('mael')), connection(person('gethin')),
        { type: 'connection', name: 'Penderyn Destillerie', detail: 'Partner für Abgaben, Brauaufsicht und Sicherung.', image: './public/assets/brewer-guilds/penderyn-brennzeichen.png', imageFormat: 'square' },
        { type: 'connection', name: 'Teyrngarch Brauerzunft', detail: 'Früherer Anwärter auf den Betrieb des Roten Geißbocks.', image: './public/assets/brewer-guilds/teyrngarch-brauzeichen.png', imageFormat: 'square' }
      ],
      documentsTitle: 'Gilde und Schankstube', documents: [
        { icon: DRACHE_SIGN, title: 'Ein Abend beim Roten Drachen', text: 'Vier Gespräche und eine bespielbare späte Stunde in der Schankstube.', link: './AleriaAlmanach.html?entry=roter-drache' },
        { icon: './public/assets/brewer-guilds/penderyn-brennzeichen.png', title: 'Die Penderyn-Zunft', text: 'Brauerei, Destillerie und Hausbier.', link: './AleriaAlmanach.html?entry=penderyn-brauer-destillierzunft' }
      ],
      footer: 'Zum Roten Drachen · Familie Gochwyr'
    }
  };
}

export function buildDracheFamily() {
  const lines = [...new Set(household.map(({ clan }) => clan))];
  return {
    schemaVersion: 1, commentThreadKey: 'drache-familie', pageTitle: 'Familie Gochwyr', biographyPage: true,
    image: person('mairead').portrait, imageTall: true, imageFit: 'contain', imageWidth: 34,
    stats: [['Herkunft', 'Fischerfamilie aus Morddwr'], ['Hausleitung', 'Egan und Mairead'],
      ['Gästebetrieb', 'Küche, Schankstube, Kammern und Wagenhof'], ['Hausgemeinschaft', 'Glut und Funke']],
    biography: {
      portrait: person('mairead').portrait, sideWidth: 100, connectionPortraitHeight: 100,
      biographyTitle: 'Von der Küste an die Landstraße',
      biographyText: paragraphs('Die Gochwyr stammen aus einer Morddwrer Fischerfamilie. Während Egan noch für die Gafyr im Krieg war, hielt Mairead Heim und Kinder zusammen. Heute hält sie mit Catrin, Rhiannon und Eira den Innenbetrieb in Gang.'),
      historyTitle: 'Die Arbeit der Generationen',
      historyText: paragraphs('Bryn und Cadfan lernen unter Mael das Brau- und Brennhandwerk. Ihre Kinder Alun und Dafydd wachsen im Haus auf. Owain führt Stall und Werkstatt. Seine Kinder Iolo und Nia arbeiten im Hof und in der Schankstube.'),
      connectionsTitle: 'Die Menschen und Tiere des Hauses',
      connections: [
        ...lines.flatMap(line => [heading(line), ...household.filter(({ clan }) => clan === line).map(connection)]),
        heading('Tiere des Hauses'), ...DRACHE_ANIMALS.map(connection)
      ],
      footer: 'Die Gochwyr · Morddwr und die Straße nach Rhosmere'
    }
  };
}

export function completeDracheHierarchy(page) {
  const chartNode = key => {
    const member = person(key);
    const profile = `./AleriaAlmanach.html?character=${encodeURIComponent(member.id)}`;
    return { id: member.id, title: member.name, subtitle: member.role, portrait: member.portrait,
      text: paragraphs(member.bio, `<a href="${profile}" target="_blank" rel="noopener">Figurenakte öffnen</a>`) };
  };
  const staff = new Set(DRACHE_DEPARTMENTS.flatMap(({ levels }) => levels.flatMap(([, ...keys]) => keys)));
  const lead = DRACHE_DEPARTMENTS[0].id;
  const trees = DRACHE_DEPARTMENTS.map(({ id, label, levels }) => ({ id, label, parentTreeId: id === lead ? '' : lead,
    levels: levels.map(([label, ...keys]) => ({ label, nodes: keys.map(chartNode) })) }));
  return { ...page, pageTitle: 'Die Menschen im Betrieb', hierarchy: {
    layoutMode: 'vertical', treeDisplayMode: 'tabs', cardFontScale: 95, portraitScale: 120, chartScale: 100,
    eyebrow: 'Taverne, Herberge und Brauhaus', subtitle: 'Familie Gochwyr · Penderyn · Drakenschluck',
    centerLabel: 'Egan und Mairead Gochwyr', emblem: DRACHE_SIGN, sideImage: DRACHE_SIGN,
    organizationTitle: 'Die Menschen im Betrieb', motto: 'Ein warmes Essen, ein trockenes Bett und ein offenes Ohr.',
    description: paragraphs('Egan führt das Haus nach außen, Mairead den Innenbetrieb. Mael leitet das Brau- und Brennhandwerk unter dem Zeichen der Penderyn. Caradog führt die drei Wachen und teilt die Begleitung der Lieferungen ein.'),
    detailsTitle: 'Auf einen Blick', details: [
      { icon: DRACHE_SIGN, label: 'Hausleitung', value: 'Egan und Mairead Gochwyr' },
      { icon: '⌂', label: 'Standort', value: DRACHE_LOCATION },
      { icon: '◈', label: 'Besetzte Dienste', value: `${staff.size} Mitwirkende in sieben Bereichen` },
      { icon: '⚒', label: 'Brauaufsicht', value: 'Mael Ynllym · Penderyn Destillerie' },
      { icon: '⚔', label: 'Sicherung', value: 'Caradog Creithiog, Haldor Hnakkrbeyr und Mared Swynol' }
    ],
    chartTitle: 'Zuständigkeiten im Roten Drachen',
    chartIntro: 'Wer im Betrieb mehrere Aufgaben übernimmt, steht in den entsprechenden Bereichen. Alun und Dafydd wachsen in der Hausgemeinschaft auf und haben keine festen Dienste.',
    levels: structuredClone(trees[0].levels), trees,
    footerNote: 'Kommandogewalt über die Wachen und Brauaufsicht folgen dem Gildenvertrag.'
  } };
}

const guests = {
  'guest-mqmnkoqt-2-5bn1': 'goron', 'guest-mqmks8qg-0-qpgu': 'arion', 'guest-mqmks8qg-1-mmsb': 'benjamin',
  'guest-mqmn7ghc-0-03k7': 'alard', 'guest-mqmnc95g-1-vduy': 'cadwaladr', 'guest-mqmngpzy-2-6f62': 'hotemra'
};

export function completeDracheGuests(page) {
  const register = page.guestRegister;
  const sections = register.sections.map(section => ({ ...section,
    subtitle: section.title === 'Stammgäste' ? 'Vertraute Namen in Eiras Hausbuch' : 'Wiederkehrende Gäste',
    guests: section.guests.map(guest => {
      const profile = person(guests[guest.id]);
      return profile ? { ...guest, name: profile.name, portrait: profile.portrait, role: profile.role } : guest;
    })
  }));
  const guestRegister = { ...register, title: 'Eiras Gästebuch', subtitle: 'Aufenthalt, Kammer und Abreise',
    location: DRACHE_LOCATION, note: 'Eira hält fest, wer im Haus wohnt und welche Absprachen noch offen sind.', sections };
  expandGuestVacancies(guestRegister, { prefix: 'drache', sectionCount: 3 });
  return { ...page, pageTitle: 'Eiras Gästebuch', guestRegister };
}

export function buildDracheOperations() {
  return {
    schemaVersion: 1, commentThreadKey: 'drache-betrieb', pageTitle: 'Pacht, Gilde und Sicherheit',
    image: dracheSceneImage('aussenansicht'), imageWidth: 34, imageFit: 'cover', imageTall: true,
    description: paragraphs(
      '<strong>Pacht und Abgaben.</strong> Das Haus steht auf gepachtetem Grund im Einflussbereich Morddwrs. Die Gochwyr zahlen Geldpacht an die örtliche Verwaltung, die gildenrechtlichen Abgaben an die Aufsehergilde und zu festen Terminen eine vierteljährliche Betriebsabgabe an Penderyn. Personal und Tagesgeschäft bleiben unter der Leitung der Gochwyr.',
      '<strong>Ausschank und Produktion.</strong> Mael Ynllym beaufsichtigt den Sud, die Destillation und die Ausbildung. Gethin Cyfrif führt die Bücher über Lieferverträge, Vorräte und Abgaben. Der Betrieb verdient am Ausschank, an den Kammern und an der lizenzierten Nebenproduktion.',
      '<strong>Ein Tag an der Straße.</strong> Vor Sonnenaufgang sind Stall und Herd besetzt. Tagsüber laufen Bewirtung, Brauen und Warenannahme nebeneinander. Abends füllt sich die Schankstube, nachts bleiben die Wachen auf ihrem Posten.',
      '<strong>Sicherheit.</strong> Seit den Überfällen der Schwarzen Zitteraale fahren weniger Einzelreisende und mehr geschlossene Gruppen. Caradogs Posten kontrolliert die Zugänge und begleitet größere Lieferungen. Cadwaladr Brynach hört Zeugen an und sammelt Berichte für die Gafyr.'),
    stats: [['Pachtgrund', 'Verwaltung von Morddwr'], ['Gilde', 'Penderyn Destillerie'],
      ['Stationierter Posten', 'Drei Drakenschluck-Söldner'], ['Risiko auf den Nebenwegen', 'Schwarze Zitteraale']]
  };
}
