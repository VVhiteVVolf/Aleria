import { HYFRYD_FAMILY_ID, HYFRYD_PEOPLE } from '../../../Stammbäume/assets/js/data/hyfryd-people.js';
import { buildTradingPostHierarchy, office } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { RHOSLYN_DRAIG_HAUS_EMBLEM } from '../gwynthor-geography/gwynthor-city-sidebar-icons.mjs';
import { WAISENHAUS_CHILDREN, WAISENHAUS_FREE_PLACES } from './waisenhaus-children.mjs';
import { childCharacterId } from './waisenhaus-characters.mjs';
import { WAISENHAUS_GOVERNANCE_PEOPLE } from './waisenhaus-history.mjs';
import { WAISENHAUS_LOCAL_CONTACTS } from './waisenhaus-local-contacts.mjs';

const art = './assets/gwynthor-waisenhaus';
const familyTreeDirectory = '../Stammb%C3%A4ume';
const silhouettes = {
  leadership: './assets/federkiel-gwynthor/roles/silhouette-leitung-v1.webp',
  records: './assets/federkiel-gwynthor/roles/silhouette-schreibdienst-v1.webp',
  service: './assets/federkiel-gwynthor/roles/silhouette-werkdienst-v1.webp',
  care: './assets/stille-einkehr/hierarchie/silhouette-fuersorge-v3.webp',
  children: './assets/stille-einkehr/hierarchie/silhouette-waisenkinder-v4.webp'
};

const row = (label, nodes, options = {}) => ({ label, nodes, ...options });
const branch = (id, label, parentTreeId, levels) => ({ id, label, parentTreeId, levels });
const place = (id, title, purpose, silhouette) => office(id, title, 'Namentlich offen', purpose, silhouettes[silhouette]);

function person(id, { name, subtitle, text, portrait, href }, linkLabel = 'Akte öffnen') {
  const node = office(id, name, subtitle, text, portrait);
  if (href) node.text += `<p><a href="${href.replaceAll('&', '&amp;')}">${linkLabel}</a></p>`;
  return node;
}

function resident({ id, name, age, naming, hair, eyes, text }) {
  return {
    ...person(`waise-${id}`, {
      name, subtitle: `${age} Jahre`, text, portrait: `${art}/portraits/${id}-v2.webp`,
      href: `./AleriaAlmanach.html?character=${encodeURIComponent(childCharacterId(id))}`
    }, 'Figurenakte öffnen'),
    details: [
      { label: 'Alter', value: `${age} Jahre` },
      { label: 'Namensform', value: naming },
      { label: 'Haare', value: hair },
      { label: 'Augen', value: eyes }
    ]
  };
}

function leadership() {
  const { grelod, iorwerth } = WAISENHAUS_GOVERNANCE_PEOPLE;
  const treeHref = `${familyTreeDirectory}/Stammbaum.html?family=${HYFRYD_FAMILY_ID}&mode=view&person=`;
  const founder = person('rhoslyn-draig', {
    name: 'Rhoslyn Draig', subtitle: 'Stifterin und Namensgeberin',
    text: 'Rhoslyn ist in einer frühen Generation der Draig überliefert. Ihre Stiftung trägt ihren Namen und steht im Eigentum des Hauses Draig.',
    portrait: '../Stammb%C3%A4ume/assets/images/portraits/haus-draig/rhoslyn-draig.jpg',
    href: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-draig&mode=view&person=rhoslyn-draig'
  }, 'Im Stammbaum ansehen');
  return branch('leitung', 'Leitung', '', [
    row('Hausleitung', [person(HYFRYD_PEOPLE.grelod.id, {
      ...grelod,
      portrait: HYFRYD_PEOPLE.grelod.portrait,
      href: treeHref + HYFRYD_PEOPLE.grelod.id
    }, 'Im Stammbaum ansehen')]),
    row('Stellvertretung im Tagesdienst', [
      place('stellvertretung', 'Stellvertretung der Hausvorsteherin', 'Hält die Berichte von Schreibstube, Lehrstube und Waisenpflege zusammen und übernimmt die Hausaufsicht während Grelods Abwesenheit.', 'leadership')
    ]),
    row('Stifterin und früherer Hausvorsteher', [
      founder,
      person(HYFRYD_PEOPLE.iorwerth.id, {
        ...iorwerth,
        portrait: HYFRYD_PEOPLE.iorwerth.portrait
          ? `${familyTreeDirectory}/${HYFRYD_PEOPLE.iorwerth.portrait}`
          : silhouettes.leadership,
        href: treeHref + HYFRYD_PEOPLE.iorwerth.id
      }, 'Im Stammbaum ansehen')
    ], { startsGroup: true })
  ]);
}

function administration() {
  return branch('verwaltung', 'Verwaltung', 'leitung', [
    row('Schreibstube und Rechnungsführung', [
      place('hausschreiber', 'Hausschreiber', 'Führt Aufnahmebuch, Hausrechnungen und Briefverkehr. Aufnahme, Auszug und Lehrvereinbarung erhalten jeweils einen eigenen Eintrag.', 'records')
    ]),
    row('Unter dem Hausschreiber', [
      place('buchschreiber', 'Schreibgehilfe', 'Fertigt Abschriften an und ordnet Quittungen zu den Einträgen im Hausbuch.', 'records'),
      place('vorratswart', 'Vorratswart', 'Zählt Mehl, Brennholz und Kleidung, prüft Lieferungen und meldet Fehlmengen.', 'service'),
      place('pfortenwart', 'Pfortenwart', 'Nimmt Besucher und Lieferungen an der Pforte in Empfang und verständigt bei einer Aufnahme die Schreibstube und die Waisenpflege.', 'service')
    ])
  ]);
}

function teaching() {
  return branch('lehrstube', 'Lehrstube', 'leitung', [
    row('Lehrordnung', [
      place('schulmeister', 'Schulmeister', 'Ordnet die Lehrstunden nach Alter und Können und bespricht mit der Hausvorsteherin, wer sich auf eine Lehre vorbereiten kann.', 'records')
    ]),
    row('Lehrkräfte unter dem Schulmeister', [
      place('lehrkraft-lesetafel', 'Lesemeister', 'Übt Buchstaben, Vorlesen und das Verstehen kurzer Briefe mit den Jüngeren.', 'records'),
      place('lehrkraft-schreibtafel', 'Schreibmeister', 'Übt mit den Kindern Schreiben, Abschriften und kurze eigene Nachrichten.', 'records'),
      place('lehrkraft-rechentafel', 'Rechenmeister', 'Lehrt Zählen, Münzen, Maße und einfache Rechnungen mit Steinen und der Schiefertafel.', 'records'),
      place('lehrkraft-werkbank', 'Werkmeister', 'Zeigt den älteren Kindern den sorgfältigen Umgang mit Holz, Schnur und einfachen Werkzeugen.', 'service'),
      place('lehrkraft-naehbank', 'Werkmeister', 'Lehrt an der Nähbank Ausbessern, Säumen und den sparsamen Zuschnitt aus Stoffresten.', 'service')
    ])
  ]);
}

function care() {
  return branch('waisenpflege', 'Waisenpflege', 'leitung', [
    row('Alltag, Pflege und Aufsicht', [
      place('erste-hauspflege', 'Erste Waisenpflegerin', 'Stimmt Schlafplätze, Mahlzeiten und Dienste mit der Leitung ab und hält fest, was einzelne Kinder im Alltag brauchen.', 'care')
    ]),
    row('Stubenpflege am Tag', [
      place('stubenpflege-junge', 'Stubenpflege', 'Begleitet die Jüngeren beim Ankommen, Essen und Zubettgehen und übt mit ihnen einfache tägliche Verrichtungen.', 'care'),
      place('stubenpflege-mittlere', 'Stubenpflege', 'Hält den Tag der mittleren Jahrgänge zusammen und hilft bei Streit und den Aufgaben aus der Lehrstube.', 'care'),
      place('stubenpflege-aeltere', 'Stubenpflege', 'Übt mit den Älteren die Verantwortung für eigene Sachen und bereitet mit ihnen Gespräche über den Auszug vor.', 'care')
    ]),
    row('Nachtdienst, Krankenpflege und Küche', [
      place('nachtpflege', 'Stubenpflege zur Nacht', 'Bleibt für die Kinder nachts erreichbar und übergibt die Beobachtungen an den Tagesdienst.', 'care'),
      place('krankenpflege', 'Krankenpflege', 'Sorgt im Haus für Ruhe und saubere Wäsche, beobachtet Kranke und holt bei Bedarf Hilfe.', 'care'),
      place('kuechenpflege', 'Küchenmeister', 'Bereitet die Mahlzeiten zu und meldet besondere Bedürfnisse und fehlende Vorräte an die Hauspflege.', 'service')
    ], { startsGroup: true })
  ]);
}

function children() {
  const vacancies = Array.from({ length: WAISENHAUS_FREE_PLACES }, (_, index) => office(
    `freier-waisenplatz-${index + 1}`, 'Freier Schlafplatz', 'Für eine künftige Aufnahme',
    'Ein Bett und ein Fach für persönliche Sachen bleiben für ein aufzunehmendes Kind frei.', silhouettes.children
  ));
  return branch('waisenkinder', 'Waisenkinder', 'waisenpflege', [
    row('Aufgenommene Kinder · 6 bis 10 Jahre', WAISENHAUS_CHILDREN.filter(child => child.age <= 10).map(resident)),
    row('Aufgenommene Kinder · 11 bis 15 Jahre', WAISENHAUS_CHILDREN.filter(child => child.age >= 11).map(resident), { startsGroup: true }),
    row('Freie Plätze', vacancies.slice(0, 5), { startsGroup: true }),
    row('Weitere freie Plätze', vacancies.slice(5), { startsGroup: true })
  ]);
}

function departures() {
  return branch('abgaenger', 'Abgänger', 'leitung', [
    row('Vorbereitung auf den Auszug', [
      place('lehrbrief-und-auszug', 'Hüter der Lehrbriefe', 'Bespricht Ziel, Unterkunft und Gegenleistung mit dem Jugendlichen, vermittelt den Kontakt zur Lehrstelle und hält das Vereinbarte in der Schreibstube fest.', 'records')
    ]),
    row('Wege in die Stadt', [
      office('werkstattlehre', 'Werkstatt und Handwerk', 'Lehrstelle', 'Ein Besuch bei einer Werkstatt kann vor einem Lehrbrief klären, was dort gelernt wird und wo der Lehrling wohnen kann.', silhouettes.service),
      office('dienst-am-kai', 'Hafen und Lager', 'Dienst oder Lehre', 'Im Hafen kommen beispielsweise Seilerei, Lager, Fracht und Schiffsarbeit infrage. Dienst, Lohn und Unterkunft werden einzeln besprochen.', silhouettes.service),
      office('dienst-in-stuben', 'Schreibstube und Kirche', 'Schreiberdienst oder Ausbildung', 'Wer Freude an Schrift und Rechnung zeigt, kann sich nach weiterer Unterweisung erkundigen. Kirchendienst ist ein eigener Weg.', silhouettes.records)
    ])
  ]);
}

function knownAlumni() {
  return branch('bekannte-waisen', 'Bekannte Waisen', 'abgaenger', [
    row('Aus dem früheren Gwynthorer Waisenheim', [
      person('madog-schwarzgurt', {
        name: 'Madog Schwarzgurt', subtitle: '1568–1647 · Gründer des Hauses Gwregysdu',
        text: 'Das Waisenheim war Madogs Zuhause in der Kindheit. Er begann als Hafenlaufbursche und stieg zum Lagerverwalter und Stellvertreter Godwyn Doeths auf.',
        portrait: silhouettes.service,
        href: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-gwregysdu&mode=view&person=madog-schwarzgurt'
      }, 'Im Stammbaum ansehen'),
      person('euddogwy-o-cenyr', {
        name: 'Euddogwy O’Cenyr', subtitle: 'Kurator und Adjutant des Patriarchen',
        text: 'Euddogwy wuchs im Waisenhaus Gwynthors auf. Patriarch Gwalchgwyn öffnete ihm den Weg in den Kirchendienst.',
        portrait: './assets/gwynthor-formlingssache/portraits/euddogwy-ocenyr.png',
        href: './AleriaAlmanach.html?character=person--gwynthor-formlingssache--euddogwy'
      }, 'Figurenakte öffnen'),
      person('glendower-o-cenyr', {
        name: 'Glendower O’Cenyr', subtitle: 'Ehemaliger Bootsjunge · Paladin',
        text: 'Gwalchgwyn ließ den Fünfjährigen nach seiner Zeit vor der großen Kathedrale ins Waisenheim bringen. Mit dreizehn heuerte er als Bootsjunge an. Später wurde er Paladin im Stab des Patriarchen.',
        portrait: '../Kontinente/modules/administration/assets/portraits/glendower-o-cenyr.webp',
        href: './AleriaAlmanach.html?character=glendower-o-cenyr'
      }, 'Figurenakte öffnen')
    ])
  ]);
}

function contacts() {
  return branch('kontakte', 'Kontakte in Gwynthor', '', [
    row('Mögliche Unterstützung von außerhalb des Hauses', WAISENHAUS_LOCAL_CONTACTS.map(contact =>
      person(contact.id, contact, 'Bestehende Akte ansehen')))
  ]);
}

export function buildWaisenhausHierarchy() {
  return {
    ...buildTradingPostHierarchy({
      title: 'Hausordnung und Schützlinge',
      eyebrow: 'Rhoslyn-Draig-Haus · Gwynthor-Stadt',
      subtitle: 'Leitung, Unterricht, Waisenpflege und Wege nach dem Auszug',
      emblem: RHOSLYN_DRAIG_HAUS_EMBLEM,
      sideImage: `${art}/cover.webp`,
      motto: 'Hart aber fair',
      description: '<p>Grelod Liebkind führt das Haus. Schreibstube, Lehrstube und Waisenpflege haben eigene Zuständigkeiten und halten sie über den Alltag der Kinder auf dem Laufenden.</p>',
      details: [
        { label: 'Stiftung', value: 'Rhoslyn Draig' },
        { label: 'Eigentum', value: 'Haus Draig' },
        { label: 'Hausvorsteherin', value: 'Grelod Liebkind' },
        { label: 'Waisenplätze', value: `${WAISENHAUS_CHILDREN.length} belegt · ${WAISENHAUS_FREE_PLACES} frei` }
      ],
      chartTitle: 'Die Ordnung des Hauses',
      chartIntro: 'Die Reiter führen von der Hausleitung bis zu den Schützlingen und ihren weiteren Wegen.',
      trees: [leadership(), administration(), teaching(), care(), children(), departures(), knownAlumni(), contacts()],
      footerNote: 'Silhouetten kennzeichnen offene Rollen oder Plätze sowie bekannte Personen ohne eigenes Bild.'
    }),
    nodeDisplayMode: 'avatars',
    layoutMode: 'vertical'
  };
}
