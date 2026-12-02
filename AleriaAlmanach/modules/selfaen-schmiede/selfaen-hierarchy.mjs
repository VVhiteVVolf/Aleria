import { selfaenPortraitHref } from '../../../shared/selfaen/selfaen-family.mjs';
import { paragraphs, SELFAEN_LOCATION, SELFAEN_WORKSHOP_EMBLEM, SELFAEN_WORKSHOP_TITLE, selfaenSceneImage, selfaenStaffMember } from './selfaen-details.mjs';

function familyPost(id) {
  const person = selfaenStaffMember(id);
  return {
    id: `selfaen-post-${person.id}`, title: person.name,
    subtitle: `${person.title} · ${person.age} Jahre`,
    portrait: selfaenPortraitHref(person), text: paragraphs(person.notes)
  };
}

function unnamedPost(id, title, text) {
  return { id: `selfaen-vacancy-${id}`, title, subtitle: 'Unbenannter Werkstattangehöriger', portrait: '', text: paragraphs(text) };
}

function level(label, ...nodes) {
  return { label, nodes };
}

export function buildSelfaenHierarchy() {
  const trees = [
    {
      id: 'feinschmiede', label: 'Leitung und Feinschmiede', parentTreeId: '',
      levels: [
        level('Werkstattleitung und Fassungen', familyPost('maelion')),
        level('Erhalt und Zeichnung', familyPost('eurig'), familyPost('morys')),
        level('Arbeit unter Aufsicht',
          unnamedPost('feinschmiedegeselle', 'Feinschmiedegeselle', 'Bereitet Bleche und Fassungen vor, reinigt Werkstücke und legt sie dem verantwortlichen Sêlfaen zur Kontrolle vor.'),
          unnamedPost('werkbanklehre', 'Lehrling an der Feinschmiedebank', 'Übt erst an Probeblechen. Lernt, Gebrauchsspuren von Rissen zu unterscheiden und kleine Werkzeuge sicher zu führen.'))
      ]
    },
    {
      id: 'waffen-harnische', label: 'Waffen und Harnische', parentTreeId: 'feinschmiede',
      levels: [
        level('Werkstattmeister', familyPost('iorwerin')),
        level('Arbeit an Esse und Richtbank',
          unnamedPost('harnischgeselle', 'Harnischgeselle', 'Bereitet Platten und Gelenke vor und begleitet die Sitzprobe bei belasteten Stellen.'),
          unnamedPost('schmiedegeselle', 'Schmiedegeselle', 'Hält Werkzeuge bereit, übernimmt gewöhnliche Eisenarbeiten und unterstützt die Prüfung von Klingen.'),
          unnamedPost('riemer', 'Riemer und Nieter', 'Erneuert Riemen und Schnallen und arbeitet an den Verbindungen zwischen Metall und Unterzeug.'))
      ]
    },
    {
      id: 'annahme', label: 'Annahme und Übergabe', parentTreeId: 'feinschmiede',
      levels: [
        level('Bücher, Lieferungen und Abnahmen', familyPost('eirfyd')),
        level('Wege und Fracht',
          unnamedPost('lieferhilfe', 'Werkstatthilfe für Lieferung und Ausgabe', 'Begleitet zugestellte Aufträge, schützt feine Oberflächen beim Verpacken und bringt Empfangsvermerke zurück.'))
      ]
    }
  ];
  return {
    eyebrow: 'Familie Sêlfaen · Im Dienst der Eneiniog',
    organizationTitle: SELFAEN_WORKSHOP_TITLE, centerLabel: SELFAEN_WORKSHOP_TITLE,
    subtitle: 'Drei Arbeitsbereiche von der Annahme bis zur Abnahme',
    emblem: SELFAEN_WORKSHOP_EMBLEM, sideImage: selfaenSceneImage('hierarchie'),
    description: paragraphs('Maelion prüft die kirchlichen Aufträge und verantwortet die Fassungen. Die Feinschmiede arbeitet bei empfindlichen Stücken an einer eigenen Bank. Iorwerin führt die Arbeit an Waffen und Harnischen. Eirfyd verbindet beide Werkstattbereiche mit den Auftraggebern.'),
    chartTitle: 'Werkstattleute und Aufgaben',
    chartIntro: 'Die Karten zeigen die Familie und ihre unbenannten Angestellten bei der Arbeit in der Schmiede.',
    layoutMode: 'vertical', treeDisplayMode: 'tabs', portraitScale: 105, cardFontScale: 100,
    details: [
      { icon: '✦', label: 'Leitung', value: 'Maelion Sêlfaen' },
      { icon: '✦', label: 'Ort', value: SELFAEN_LOCATION },
      { icon: '✦', label: 'Verbindung', value: 'Werkstatt im Dienst der Eneiniog' }
    ],
    trees,
    levels: structuredClone(trees[0].levels)
  };
}
