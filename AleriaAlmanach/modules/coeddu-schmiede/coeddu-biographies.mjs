import {
  COEDDU_CREST, COEDDU_FAMILY_LINK, COEDDU_FORGE_TITLE, COEDDU_GUARD_LINK, COEDDU_SIGN, coedduForgePerson
} from './coeddu-people.mjs';

const familyDocument = {
  title: 'Haus Coeddu im Stammbaum', icon: COEDDU_CREST,
  text: 'Brenrics und Dyrbans Zweige sowie die heutige Werkstattfamilie.', link: COEDDU_FAMILY_LINK
};
const guardDocument = {
  title: 'Draig-Leibgarde', icon: './public/assets/draig-leibgarde/drachengarde-wappen-elfenbein-v1.png',
  text: 'Der besondere Gardedienst innerhalb der Hausmacht der Draig.', link: COEDDU_GUARD_LINK
};
const paragraphs = (...texts) => texts.map(text => `<p>${text}</p>`).join('');
const connection = key => {
  const person = coedduForgePerson(key);
  return { name: person.name, detail: person.role, image: person.portrait, imageFormat: 'portrait' };
};

export function buildCoedduGuildBiography() {
  return {
    crestImage: COEDDU_SIGN, portraitFormat: 'portrait', sideWidth: 100,
    biographyTitle: 'Dyrbans Zweig an der Werkbank',
    biographyText: paragraphs(
      'Die Coeddu sind ein bürgerliches Haus aus Gwynthor, seit Generationen eng an den Dienst der Draig gebunden. Aus Brenrics und Dyrbans Familie kamen Waffenknechte und Ritter. In Dyrbans Zweig führt Maelyrs Haushalt die Schmiede.',
      'Die Werkstatt hat sich auf Schwerter und maßgefertigte Plattenharnische festgelegt. Maelyr prüft, welche Arbeit er übernehmen kann. Perdin kümmert sich um die Werkstattausstattung, Ellwen arbeitet als Schwertfegerin. An ihrer Seite lernen Cyrban, Saireth und Helygeth.',
      'Die Draig können ihre Bestellungen für den regulären Hausdienst oder für die Leibgarde einreichen. Beide verwenden ihre eigenen Ausführungen. Die Werkstatt nimmt Einzelaufträge anderer Ritterhäuser nach Prüfung an und fertigt das Hausmuster der Coeddu für den Eigenbedarf.'
    ),
    historyTitle: 'Eine Familie zwischen Hausdienst und Handwerk',
    historyText: paragraphs(
      'Brenric und sein älterer Vetter Dyrban dienten den Draig. Dyrban fiel 1720 im Großen Krieg. Sein Sohn Maelyr führt die Werkstattfamilie weiter. Neddban dient als Waffenknecht und Firan als Ritter. Brenrics Sohn Llywelyn wirkt in der Leibgarde.',
      'Die Besteller sehen die Familienverbindung in der Werkstatt wieder. Man kennt den Unterschied zwischen einer zeitnahen Abnahme aus dem gewöhnlichen Dienstbetrieb und einer Bestellung der Leibgarde. Rhydian trägt beides getrennt ein, Thalor bereitet die vereinbarten Übergaben vor.'
    ),
    worksTitle: 'Arbeit auf Bestellung',
    works: [
      'Schwerter und maßgefertigte Plattenharnische für benannte Träger.',
      'Anprobe, Prüfung und vereinbarte Instandsetzung im eigenen Fachgebiet.',
      'Getrennte Auftragserfassung und Abnahme für regulären Draig-Dienst und Leibgarde.'
    ],
    connectionsTitle: 'Angehörige im Betrieb und im Hausdienst',
    connections: ['maelyr', 'perdin', 'ellwen', 'rhydian', 'neddban', 'firan', 'llywelyn'].map(connection),
    documentsTitle: 'Familie und Dienst', documents: [familyDocument, guardDocument], footer: COEDDU_FORGE_TITLE
  };
}

export function buildMaelyrBiography() {
  const maelyr = coedduForgePerson('maelyr');
  return {
    biographyTitle: `${maelyr.name} · Meister der Auftragsschmiede`,
    biographyText: paragraphs(
      'Maelyr ist Dyrbans ältester Sohn und leitet den Schmiedebetrieb seines Haushalts. Mit 46 Jahren steht er selbst in der Werkstatt, begleitet die Anproben und prüft ein fertiges Stück vor seiner Übergabe. Eine Zusage macht er erst nach Rücksprache mit Perdin und dem Kontor.',
      'Ellwen arbeitet in der Fertigstellung, Cyrban lernt unter seiner Aufsicht. Saireth und Helygeth wachsen mit vorbereitenden Werkstattaufgaben ins Handwerk hinein. Maelyr hält dafür Zeit frei, auch wenn Aufträge aus dem Hausdienst anstehen.'
    ),
    historyTitle: 'Dyrbans Haushalt',
    historyText: paragraphs(
      'Maelyr war sechsundzwanzig, als sein Vater im Großen Krieg fiel. Seine Geschwister Perdin, Neddban und Firan tragen eigene Aufgaben. Perdin steht mit ihm im Betrieb. Neddban und Firan halten die Verbindung zum Hausdienst lebendig.'
    ),
    worksTitle: 'Was Maelyr im Betrieb verantwortet',
    works: [
      'Zusage, Werkstattzeit und Übergabe für angenommene Arbeiten.',
      'Anproben und letzte Prüfung der maßgefertigten Plattenharnische.',
      'Fertigstellung und Abnahme der Schwerter mit Ellwen.'
    ],
    connectionsTitle: 'Werkstattfamilie',
    connections: ['perdin', 'ellwen', 'cyrban', 'saireth', 'helygeth'].map(connection),
    documentsTitle: 'Familie Coeddu', documents: [familyDocument], footer: COEDDU_FORGE_TITLE
  };
}
