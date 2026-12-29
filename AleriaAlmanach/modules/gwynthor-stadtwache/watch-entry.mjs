import { migrateGroupLandingEntry } from '../landing/group-landing-migration.js';
import { collectGroupRoster } from '../landing/group-landing-roster.js';
import { normalizeGroupMemberState } from '../landing/group-landing-model.js';
import { activeWatch, buildWatchTrees } from './watch-roster.mjs';

const emblem = '../Stammbäume/assets/images/regions/gwynthor.png';
const cityArt = './public/assets/gwynthor-stadtorte/';
const bridge = cityArt + 'nordtor-bruecke-v1.webp';
const gate = cityArt + 'osttor-brunnenplatz-v2.webp';
const harbour = cityArt + 'hafen-zentral-v1.webp';
const uniform = '../Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/assets/cochllamwyr-v1.png';

function chapter(key, pageTitle, image, paragraphs, stats) {
  return { pageTitle, commentThreadKey: 'cochllamwyr-' + key, image, imageWidth: 38,
    imageFit: 'contain', imagePosition: 'center', description: paragraphs.map(text => `<p>${text}</p>`).join(''),
    stats, commentSequence: [] };
}

function dutyPage() {
  return {
    pageTitle: 'IV. — Dienstordnung & Namen', commentThreadKey: 'cochllamwyr-dienst', hierarchyPage: true,
    image: uniform, commentSequence: [],
    hierarchy: {
      layoutMode: 'vertical', treeDisplayMode: 'tabs', cardFontScale: 100, portraitScale: 85, chartScale: 75,
      eyebrow: 'Gwynthor', subtitle: 'Die Stadtwache', centerLabel: 'Cochllamwyr', emblem,
      sideImage: bridge, organizationTitle: 'Unter dem Wappen der Stadt', motto: 'Tore, Märkte, Kais und Straßen',
      description: '<p>Grafschaftsmarschall Egon Gafyr führt die Wachen der Grafschaft. Feldmarschall Maredudd Draig verantwortet das landgebundene Wehrwesen. In Gwynthor liegt das Kommando bei Ferydnand Gafyr.</p><p>Die beiden Stellvertreter stehen auf einer Stufe. Ihnen folgen vier gleichrangige Hauptleute. Der zuständige Hauptmann nimmt die Meldungen seiner Leutnante entgegen.</p>',
      detailsTitle: 'Wachbereich und Stärke', details: [
        { icon: '⌂', label: 'Wachbereich', value: 'Stadtgebiet von Gwynthor' },
        { icon: '⚑', label: 'Verband', value: 'Bis zu 600 Rotmäntel' },
        { icon: '♜', label: 'Kommandant', value: activeWatch[0].name }
      ],
      quote: '', chartTitle: 'Dienstweg der Rotmäntel',
      chartIntro: 'Die Reihen zeigen die Rangfolge. Welchem der vier Hauptleute Edric untersteht und wie sich die einzelnen Wachen auf die Dienstgruppen verteilen, ist offen.',
      trees: buildWatchTrees(), footerNote: 'Waffenknechte und Leibgarde der Draig dienen der Hausmacht. Für die Ortschaften im Bannkreis sind eigene Ortswachen zuständig.'
    }
  };
}

export function buildWatchRegistration() {
  const tab = 'Gruppen';
  const pageOne = chapter('stadt', 'I. — Die Rotmäntel von Gwynthor', bridge, [
    'Wer von Norden über die steinerne Brücke nach Gwynthor kommt, sieht die roten Mäntel der Wachen schon vor den eisenbeschlagenen Torflügeln. Auf ihren Schilden erhebt sich ein goldener Drache über der Burg und den Wellen der Stadt.',
    'Die <strong>Cochllamwyr</strong> tragen auch den Namen <strong>Llamreis Garde</strong>. Llamrei, der zweite Sohn Celtigerns, stellte die erste Wache aus Veteranen des Krieges gegen die Norrnaigh zusammen. Ihre Nachkommen führten den Dienst fort.',
    'Heute schützen bis zu sechshundert Rotmäntel Gwynthor. Ihre Aufgabe ist die Verteidigung der Stadt. Sie wachen an den Toren, begleiten den Betrieb auf den Märkten und gehen an den Kais und in den Straßen Streife.'
  ], [['Dienst', 'Stadtwache von Gwynthor'], ['Beiname', 'Rotmäntel · Llamreis Garde'], ['Kommandant', activeWatch[0].name]]);
  const pageTwo = chapter('tor', 'II. — Am Stadttor', gate, [
    'Zwischen Brunnen und Torbrücke warten Fuhrleute, Reisende und ihre Begleiter. Hier teilt <strong>Leutnant Edric Brynfael</strong> die Wachen ein. Über besondere Vorfälle berichtet er seinem Hauptmann.',
    'Wenn zwei Reisende dieselbe Begebenheit verschieden schildern, lässt Edric sich von beiden den Weg durch die Stadt beschreiben. Oft genügt die Frage, an welchem Brunnen sie abgebogen sind. Er hebt eine Braue und wartet, wer zuerst die Stille bricht.',
    'Auch in der eigenen Familie treffen sich unterschiedliche Dienste. Edrics Schwester Mabli und ihr Vetter Aled tragen den roten Mantel. Edrics Vater Brynmor und sein Bruder Gethin tragen als Waffenknechte der Draig den schwarzen Drachen auf der Brust.'
  ], [['Tordienst', 'Edric Brynfael'], ['Dienstgrad', 'Leutnant der Cochllamwyr']]);
  const pageThree = chapter('kais', 'III. — Vom Markt zum Kai', harbour, [
    'An den Kais treffen Schiffsleute und Träger auf die Fuhrwerke, die den Markt versorgen. Wo sich die Wege der Händler, Reisenden und Anwohner kreuzen, halten die Rotmäntel den Durchgang frei und gehen Streitigkeiten nach.',
    'Auch <strong>Ilar Glynmor</strong> gehört der Stadtwache an. Seine Familie ist in Gwynthor für ihre Kerzenzieherei bekannt. Durch die Heirat seiner Schwester Ffraid mit Edric Brynfael verbindet die beiden Wachleute seit 1738 auch ein Familienband.',
    'Hinter den Toren beginnt ein anderer Wachbereich. Dort schützen Ortswachen die Höfe und die Wege des Bannkreises. Sie folgen derselben städtischen Befehlsgewalt und haben ihren eigenen Dienst.'
  ], [['Streife', 'Märkte, Kais und Straßen'], ['Grenze des Wachbereichs', 'Stadttore von Gwynthor']]);
  const entry = migrateGroupLandingEntry({
    id: 'gwynthor-stadtwache', title: 'Cochllamwyr · Stadtwache von Gwynthor',
    subtitle: 'Die Rotmäntel an Llamreis Toren', type: 'Stadtwache', category: 'Cenyr · Celtigerns Wacht · Gwynthor',
    symbol: emblem, image: bridge, previewImage: bridge, stamp: 'GWYNTHOR · STADTWACHE', icon: '♜',
    multipage: true, appendCommentsPage: false, enablePageComments: true,
    sessionCast: activeWatch.map(person => person.id), pages: [pageOne, pageTwo, pageThree, dutyPage()]
  }, { tab });
  const { landing } = entry.pages.find(page => page.landingPage);
  landing.presentation = 'folio';
  landing.questJournal.enabled = true;
  landing.group.members = collectGroupRoster(entry, activeWatch)
    .map(member => normalizeGroupMemberState({ ...member, assignment: 'active' }));
  return { tab, path: ['Cenyr', 'Celtigerns Wacht', 'Gwynthor'], icon: emblem,
    description: 'Die Gemeinschaften und städtischen Dienste von Gwynthor.', entry };
}
