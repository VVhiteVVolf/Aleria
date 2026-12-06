import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';
import { locationSceneLink } from '../cenyr-play-regions/location-scene-modules.mjs';
import { caerthwynActorId } from './caerthwyn-identity.mjs';
import { CAERTHWYN_MODULE_ID, caerthwynIllustration, paragraphs } from './caerthwyn-layout.mjs';

const scenes = [
  {
    id: 'tor',
    title: 'Hoftor und Wachhaus',
    staff: ['maelor', 'brychan', 'rhydderch'],
    intro: 'Am Eingang des Gestüts steht das Wachhaus. Hinter dem Tor verzweigt sich der Hofweg zu den Stallungen, den Wohnhäusern und dem Gasthaus. Wer ein Pferd vorstellen oder den Zuchtmeister sprechen will, nennt der Wache zuerst sein Anliegen.',
    hint: 'Melde dich bei der Torwache an oder frage nach dem Weg zum Gasthaus.'
  },
  {
    id: 'hauptstall',
    title: 'Hauptstall',
    staff: ['brynn', 'reece-caerthwyn', 'ffion-caerthwyn', 'idwal', 'taran', 'celyn'],
    intro: 'Breite Stallgassen und schwere Tore trennen die Zucht- und Verkaufspferde nach Temperament und Einsatz. Brynn hält den Tagesablauf im Blick. Zu den Pferden geht man nur in Begleitung der Stallleute.',
    hint: 'Frage nach einer Zuchtlinie, einer Vorführung oder einem geeigneten Reitpferd.'
  },
  {
    id: 'pflegestall',
    title: 'Pflegestall',
    staff: ['sath-caerthwyn', 'mair', 'brynn', 'madog'],
    intro: 'Die Pflegestallung liegt abseits des Durchgangs. Hier vergehen die Tage nach dem Rhythmus der Pferde. Morgan steht ruhig im Stroh und achtet darauf, von welcher Seite sich ihm jemand nähert.',
    hint: 'Warte auf Sath oder Mair, bevor du zu einem Pferd in die Box trittst.'
  },
  {
    id: 'koppel',
    title: 'Koppel und Weiden',
    staff: ['reece-caerthwyn', 'ioan-caerthwyn', 'jowna-caerthwyn', 'larna-caerthwyn', 'gwenifer', 'heston'],
    intro: 'Hinter den Ställen schließen sich die hofeigenen Weiden an. An der Koppel werden Jungtiere geführt, an Berührung gewöhnt und auf das Anreiten vorbereitet. Von der Einfriedung aus lässt sich die Arbeit gut beobachten.',
    hint: 'Begleite eine Vorführung oder frag nach einem Termin für ein angerittenes Jungtier.'
  },
  {
    id: 'gasthaus',
    title: 'Gasthaus',
    staff: ['hollie', 'brinley', 'eira', 'madog'],
    intro: 'Aus dem alten Stall ist das Gasthaus geworden. Am langen Tisch essen Hofleute und Reisende. Aus Eiras Küche kommt das Essen, am Ausschank hört Madog zu und Hollie hält den Betrieb in Gang.',
    hint: 'Setz dich zu den Hofleuten, frag nach einer Unterkunft oder sprich Madog am Ausschank an.'
  },
  {
    id: 'beschlag',
    title: 'Beschlagplatz und Schuppen',
    staff: ['cadog', 'heston', 'idwal'],
    intro: 'Die Beschlagecke liegt bei den Futter- und Geräteschuppen. Zwischen Arbeitsbank, Amboss und Stallgasse bleibt Platz, um ein Pferd ruhig aufzustellen. Cadog behält Werkzeuge und Vorräte im Blick.',
    hint: 'Sprich Cadog an, wenn du zum Hofgerät, Beschlag oder zu einer Lieferung etwas wissen willst.'
  },
  {
    id: 'kapelle',
    title: 'Kapelle und Arbeiterhäuser',
    staff: ['eira', 'cadog', 'gwenifer'],
    intro: 'Der Weg von den Arbeiterhäusern führt an der kleinen Kapelle vorbei. Sie wird erweitert. Gelegentlich kommt ein Wanderprediger hierher. Vor der Tür und bei den Wohnhäusern geht der Hofalltag weiter.',
    hint: 'Hier ist Zeit für ein leises Gespräch abseits des Stallbetriebs.'
  }
];

export function caerthwynSceneDirectory() {
  return `<h3>Schauplätze</h3><ul>${scenes.map(scene =>
    `<li>${locationSceneLink(CAERTHWYN_MODULE_ID, scene.id, scene.title)}</li>`
  ).join('')}</ul>`;
}

function renderDialogue(dialogue) {
  const lines = dialogue.lines.map(({ speaker, direction, text }) =>
    `<p>${speaker ? `<strong>${escapeHtml(speaker)}</strong> ` : ''}${direction ? `<em>(${escapeHtml(direction)})</em> ` : ''}${escapeHtml(text)}</p>`
  ).join('');
  return `<h3>${escapeHtml(dialogue.title)}</h3>${paragraphs([dialogue.introduction])}<blockquote>${lines}</blockquote>`;
}

export function buildCaerthwynScenes(dialogue, people) {
  const staffById = new Map(people.map(person => [person.id, person]));
  return scenes.map(({ id, title, intro, hint, staff }) => {
    const roster = staff.map(personId => {
      const person = staffById.get(personId);
      if (!person) throw new Error(`Missing Gestüt Caerthwyn cast member: ${personId}`);
      return person;
    });
    const sessionCastDetails = roster.map(person => ({
      schemaVersion: 1, id: caerthwynActorId(person), role: person.role
    }));
    return {
      pageTitle: title,
      commentThreadKey: id,
      sessionPage: true,
      ...caerthwynIllustration(id),
      sessionLocation: `Gestüt Caerthwyn · ${title}`,
      sessionIntro: paragraphs([intro])
        + `<p><strong>Hier anzutreffen</strong> ${escapeHtml(roster.map(person => person.name).join(', '))}.</p>`
        + (id === 'pflegestall' ? renderDialogue(dialogue) : ''),
      sessionHint: hint,
      sessionEmptyTitle: title,
      sessionEmptyText: 'Hier kann eine Begegnung auf dem Gestüt beginnen.',
      sessionDateAleria: { year: null, month: null, day: null },
      sessionCast: sessionCastDetails.map(person => person.id),
      sessionCastDetails
    };
  });
}
