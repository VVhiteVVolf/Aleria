import { buildTradingPostHierarchy } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { hierarchyImage, sceneImage, STILLE_EINKEHR_TITLE, SYLVANA_ICON } from './kloster-location.mjs';
import { KLOSTER_FAMILY_NAME, KLOSTER_PEOPLE } from './kloster-people.mjs';

const row = (label, nodes, columns = Math.min(3, nodes.length)) => ({ label, nodes, columns });

function node(id, title, subtitle, text, portrait = id) {
  return { id, title, subtitle, text: `<p>${text}</p>`, portrait: hierarchyImage(portrait) };
}

function residentNode(id) {
  const { name, subtitle, biography } = KLOSTER_PEOPLE[id];
  return node(id, name, subtitle, biography);
}

function vacancies({ label, id, title, count, portrait, description, columns }) {
  const places = Array.from({ length: count }, (_, index) =>
    node(`${id}-${index + 1}`, title, 'Unbesetzt', description, `silhouette-${portrait}`));
  return row(label, places, columns);
}

function branch(id, label, silhouette, offices, vacantPlaces) {
  return {
    id, label, parentTreeId: 'leitung',
    levels: [
      ...offices.map(([group, roles]) => row(group, roles.map(([officeId, title, description]) =>
        node(officeId, title, 'Ehemaliges Amt', description, `silhouette-${silhouette}`)))),
      vacantPlaces
    ]
  };
}

function buildTrees() {
  return [
    { id: 'leitung', label: 'Leitung', levels: [
      row('Leitung der Stillen Einkehr', [residentNode('asketenmeister')]),
      row('Vorgesehene Nachfolge', [residentNode('hueterin'), residentNode('hueter')])
    ] },
    branch('uebung-und-wacht', 'Übung und Wacht', 'wacht', [
      ['Aufsicht', [
        ['uebungsleitung', 'Übungsleitung', 'Teilte den Übungsplatz ein und führte die Gemeinschaft durch ihre regelmäßigen Übungen und Zeiten der Stille.']
      ]],
      ['Täglicher Dienst', [
        ['lehrdienst', 'Lehrdienst', 'Begleitete Lernende auf dem Übungsplatz und hielt die Formen der Schule im Gedächtnis.'],
        ['tor-und-waldwache', 'Tor- und Waldwache', 'Hielt am Zugang Wache und begleitete den Weg zwischen Kloster und Waldrand.']
      ]]
    ], vacancies({
      label: 'Schülerinnen und Schüler', id: 'schuelerplatz', title: 'Schülerplatz', count: 4, columns: 2,
      portrait: 'schueler', description: 'Hier lernten die jungen Asketen unter Anleitung die Formen der Sylvanaeth und die tägliche Einkehr am Übungsplatz.'
    })),
    branch('kapelle-und-heiligtuemer', 'Kapelle und Heiligtümer', 'heiligtum', [
      ['Aufsicht', [
        ['kapellenhut', 'Kapellenhut', 'Ordnete die Einkehrzeiten und hielt Kapelle, Friedhof und Krypta für den Dienst bereit.']
      ]],
      ['Schutz und Pflege', [
        ['quellwacht', 'Quellwacht', 'Sah nach der Quelle oberhalb des Klosters und hielt den schmalen Quellpfad begehbar.'],
        ['ahnbaumwacht', 'Wacht am Ahnenbaum', 'Hielt auf der Seeinsel die Ruhe um den Ahnenbaum des Fionnbharr aufrecht.'],
        ['totendienst', 'Totendienst', 'Pflegte Gräber und Grabplatten und bereitete die Stätten für das Totengedenken vor.']
      ]]
    ], vacancies({
      label: 'Akolythen', id: 'akolythenplatz', title: 'Akolythenplatz', count: 4, columns: 2,
      portrait: 'akolythen', description: 'Die Akolythen halfen beim Kapellendienst und begleiteten die Wacht an der Quelle. Sie sorgten für Tücher und Leuchten in der Kapelle.'
    })),
    branch('haus-und-fuersorge', 'Haus und Fürsorge', 'fuersorge', [
      ['Aufsicht', [
        ['hauswart', 'Hauswart', 'Verteilte die Arbeit in den Wohntrakten und trug Sorge für Schlafplätze und die Versorgung im Winter.']
      ]],
      ['Versorgung und Betreuung', [
        ['kuechendienst', 'Küchen- und Vorratsdienst', 'Bereitete die Mahlzeiten zu und führte Buch über die Vorräte.'],
        ['waisenpflege', 'Waisenpflege', 'Begleitete die Kinder der Waisenstube, sorgte für Unterricht, Kleidung und den gemeinsamen Tageslauf.'],
        ['pflegedienst', 'Pflegedienst', 'Versorgte kranke Bewohner und hielt Bettzeug und einfache Kräutervorräte bereit.']
      ]]
    ], vacancies({
      label: 'Waisenkinder', id: 'waisenplatz', title: 'Platz in der Waisenstube', count: 6, columns: 3,
      portrait: 'waisenkinder', description: 'Ein Schlafplatz für ein aufgenommenes Waisenkind. Die Kinder lernten und aßen gemeinsam und halfen altersgemäß bei kleinen Arbeiten im Haus.'
    })),
    branch('handwerk', 'Handwerk', 'handwerk', [
      ['Zunftaufsicht', [
        ['zunftwart', 'Zunftwart des Hauses', 'Teilte die Werkzeit ein, hütete die Gerätschaften und achtete auf die Weitergabe des Handwerks.']
      ]],
      ['Werkstatt und Garten', [
        ['bienenwart', 'Bienenwart', 'Pflegte die Völker am Gartenrand und gab Honig an die Küche, Wachs an die Kerzenmacherei.'],
        ['kerzendienst', 'Kerzenmacheramt', 'Fertigte und verwahrte das Licht für Kapelle, Krypta und Wohntrakt.']
      ]]
    ], vacancies({
      label: 'Werklehrlinge', id: 'werklehrplatz', title: 'Werklehrplatz', count: 2, columns: 2,
      portrait: 'schueler', description: 'Hier lernten die Lehrlinge die Arbeit mit Bienenwachs und halfen unter Aufsicht in der Imkerei und Kerzenmacherei.'
    }))
  ];
}

export function buildKlosterHierarchy() {
  return {
    ...buildTradingPostHierarchy({
      title: STILLE_EINKEHR_TITLE,
      eyebrow: 'Bannkreis Gwynthor · Celtigerns Wacht',
      subtitle: 'Die frühere Gemeinschaft der Sylvanaeth',
      emblem: SYLVANA_ICON,
      sideImage: sceneImage('klostergang'),
      motto: 'Einkehr und Bewahrung',
      description: `<p>Wer in der Stillen Einkehr lebte, war als Waise aufgenommen worden und trug den Nachnamen ${KLOSTER_FAMILY_NAME}. ${KLOSTER_PEOPLE.asketenmeister.name} leitete die Gemeinschaft. Seine beiden Hüter sollten ihm gemeinsam nachfolgen. Die Waisenstube, die Lehre, der Kapellendienst und die Werkstätten gehörten zum gemeinsamen Alltag.</p>`,
      details: [
        { label: 'Weihe', value: 'Sylvanaeth (Sylvana)' },
        { label: 'Schutzauftrag', value: 'Kloster, Quelle und Ahnenbaum des Fionnbharr' },
        { label: 'Heutiger Zustand', value: 'Verlassen' }
      ],
      chartTitle: 'Die frühere Klosterordnung',
      chartIntro: 'Die ehemalige Leitung und die Dienste des Klosters.',
      trees: buildTrees(),
      footerNote: 'Die Silhouetten zeigen ehemalige Ämter und die unbesetzten Plätze der verlassenen Anlage.'
    }),
    nodeDisplayMode: 'avatars'
  };
}
