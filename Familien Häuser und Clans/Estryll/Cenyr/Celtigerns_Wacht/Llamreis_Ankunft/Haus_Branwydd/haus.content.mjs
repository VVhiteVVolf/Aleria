// Hausentwurf vom 15.12.2026. Namen, Lebensdaten, Wappen und Porträts folgen den Familienakten.
// Die Erzählungen aus der Barbierstube sind als Familienüberlieferung ausgearbeitet.
import { HOUSE_BRANWYDD_FAMILY as family } from '../../../../../../Stammbäume/assets/js/data/house-branwydd-family.js';
import { HOUSE_DRAIG_FAMILY as draig } from '../../../../../../Stammbäume/assets/js/data/house-draig-family.js';
import { buildFamilyPersonDisplayName } from '../../../../../../js/world-identity/family-person-names.js';

const treeImage = path => path ? `../Stammbäume/${path}` : '';

function personCard(source, id, role, description) {
  const person = source.persons.find(entry => entry.id === id);
  if (!person) throw new Error(`Haus Brânwydd: Personenverweis ${source.document.id}/${id} fehlt.`);
  return {
    id, familyId: source.document.id, name: buildFamilyPersonDisplayName(source, person),
    image: treeImage(person.portrait), silhouette: person.sex, role, description,
    detail: person.death ? `${person.birth}–${person.death}` : `Geboren ${person.birth}`
  };
}

const founder = personCard(family, 'artemir-branwydd', 'Barbier aus Ishtaran',
  'Myrddins Reisegefährte wurde 123 Jahre alt. In seinen letzten Jahren empfing er die Gäste der Barbierstube auf seinen Stock gestützt. Längst erblindet, erkannte er seine Freunde schon am Schritt.');
const eirlys = personCard(family, 'eirlys-gwyllach', 'Mitgründerin',
  'Maelgorans Tochter kannte die Fuhrleute von Gwynthor seit ihrer Kindheit. Sie brachte Artemir die Sprache seiner Kundschaft bei und stellte ihm in den Fuhrhöfen einen Kutscher nach dem anderen vor. Ihr Bruder Gethin führte die Linie der Gwyllach fort.');
const friend = personCard(draig, 'myrddin-draig', 'Freund des Gründers',
  'Als junger Ritter rettete er Artemir aus einem Hochwasser. Jahre später bat er den Freund, in Gwynthor zu bleiben. Auf diese Bitte führt die Familie ihren Dienst für Haus Draig zurück.');
const head = personCard(family, 'unknown-mablen-spouse', 'Barbierstube am Markt');

const overview = 'In der Barbierstube der Brânwydd am Markt von Gwynthor hängt über der Bank ein auffallend langer Bartkamm. Er soll dem Gründer gehört haben. Wer sich nach ihm erkundigt, hört von einem alten Mann aus Ishtaran, von einem Ritter, der nie zu altern schien, und mit ein wenig Glück auch von ihrem letzten gemeinsamen Winter.';
const standing = 'Die Brânwydd stehen als Bürger den Gwyllach gleich, doch am Hof der Draig wiegt das Wort der Gwyllach schwerer. Als Schattenfamilie dienen die Barbiere beiden Häusern. Wer um ihre Spionagedienste weiß, nennt sie oft die „kleinen Gwyllach“.';
const rescue = 'Im Jahr 1140 rettete Myrddin Draig den jungen Barbier Artemir Korugan aus Ishtaran vor dem Ertrinken. Ein Hochwasser hatte ihn fortgerissen. Myrddin war damals ein reisender Ritter und stand als Zauberer noch am Anfang seiner Lehre. Artemir schloss sich ihm aus Dankbarkeit an. Auf der gemeinsamen Reise wurden die beiden Freunde.';
const founding = 'Auf Myrddins Bitte ließ sich Artemir in Gwynthor nieder. Dort heiratete er 1148 Eirlys Gwyllach, die Tochter Maelgorans. Mit ihr gründete er Haus Brânwydd.';
const ageing = 'Während der Zauberer sein junges Gesicht behielt, wurde Artemir ein alter Mann. Als er 1240 im Alter von 123 Jahren starb, hatte er Eirlys um 35 Jahre überlebt.';
const craft = 'Den ersten Bart, den ein Lehrling der Brânwydd kämmen darf, trägt der Familienälteste. Iorath erzählt dabei gern, dass die Enkel des blinden Artemir diese Aufgabe zu zweit gelöst hätten. Eines der Kinder saß mit dem Kamm auf der Bank, das andere hielt die Bartspitze vom Boden fern.';
const work = 'Aus Ishtaran brachte Artemir die Sitte mit, dem Gast vor der Rasur ein warmes Tuch aufzulegen. Die Brânwydd richten dafür kupferne Schalen her und geben auf Wunsch ein paar Tropfen Rosenwasser hinein. Rasur, Bartpflege und Hausbesuche sichern der Familie bis heute ihr Auskommen in der Zunft der Barbiere.';
const arms = 'Auf dem Wappen der Korugan in Ishtaran fliegt eine silberne Krähe über smaragdgrünen Grund. Schwarze Rauten und Blattranken zieren den Silberring. Als Artemir und Eirlys ihr eigenes Haus gründeten, ließen sie die Krähe in Gwynthor landen. Auf dem Wappen der Brânwydd sitzen seither drei schwarze Krähen in den kahlen Ästen eines knochenweißen Baumes vor nachtblauem Grund.';
const alliances = 'Eirlys machte ihren Mann mit den Fuhrleuten ihrer Familie bekannt. Jahrhunderte später heiratete Mablen Gwyllach den Barbier Iorath Brânwydd. In der nächsten Generation verbanden Talaneth und Emlyn sowie Anelen und Owain auch die beiden jüngeren Linien mit den Gwyllach.';
const agents = '„Der Wagen ist fort. Der Herr ist noch da.“ Für diese wenigen Worte an die Gwyllach und die Draig braucht es bisweilen drei Agentinnen. Rhuns Tochter Arianell verkauft Rosenwasser in der Stube am Markt und weiß, wer noch in Gwynthor ist. Seine Tochter Elenid, Garans Zwillingsschwester, geht als Barbiergesellin auf Hausbesuch und erkennt die Gäste schon an der Stimme. Ihre Cousine Alwen vergleicht als Schreiberin auf dem Fuhrhof die Frachtlisten. Sie ist die Tochter von Emlyn und Talaneth und Bedas Zwillingsschwester.';
const llysfaen = 'Aus jeder der drei Linien hat eine Tochter nach Llysfaen geheiratet. Dort lebt die Kräutergärtnerin Tangwen, Tochter von Iorath und Mablen, mit ihrem Mann Elisedd Talfryn. Cynogs Tochter Gwenfron ist Sattelnäherin und mit Ilar Jernigan verheiratet. Merfyns Tochter Mairwen, die Pferdepflegerin, hat Owrell Jernigan geheiratet.';
const leadership = 'Das älteste lebende Mitglied führt das Haus. Im Jahr 1740 ist das der 86-jährige Iorath Brânwydd, der Witwer von Mablen Gwyllach.';
const discretion = 'Iorath lässt sich zuerst erzählen, was jemand selbst gesehen hat. Dann erst fragt er, was die Leute darüber sagen. Manchmal fällt der erste Teil einer langen Geschichte erstaunlich kurz aus.';
const routes = 'Iorath und sein Sohn Rhun führen die Barbierstube am Markt. Cynog und Emlyn richten sich in den Fuhrhöfen nach den Ankunftszeiten der Wagen. Merfyn und seine Söhne Owain und Aled übernehmen die Hausbesuche.';
const gwyllachEmblem = treeImage('assets/images/houses/Llamreis Ankunft/haus-gwyllach.png');

export const HOUSE_CONTENT = {
  id: family.document.id, name: family.document.title, type: 'Bürgerliches Haus', page: 'kleinehaeuser.html',
  county: 'Celtigerns Wacht', liege: 'Haus Draig', territoryId: 'grafschaft-celtigerns-wacht',
  territoryName: 'Celtigerns Wacht',
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  registerPage: true, prepared: false, showMotto: false, omitMilitaryProfile: true,
  contentVersion: '20261215-branwydd-v4', biographySourceRevision: 3,
  biographyPreviousDefaultFingerprints: ['5965:6108fa7a:76b71698', '6080:8912127f:420908d9'],
  biographyIntroTitle: 'Die Barbiere von Gwynthor', biographyHistoryTitle: 'Artemir und Eirlys',
  biographySummary: {
    overview: `${overview}\n\n${standing}`,
    history: `${rescue}\n\n${founding} ${ageing}`,
    character: `${leadership}\n\n${discretion}\n\n${agents}`,
    customs: craft, holdings: `${work}\n\n${routes}`, culture: arms, relations: `${alliances}\n\n${llysfaen}`
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: 'Cenyr', slug: 'cenyr' },
    { type: 'Grafschaft', name: 'Celtigerns Wacht', slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: 'Llamreis Ankunft', slug: 'llamreis-ankunft' },
    { type: 'Ort', name: 'Gwynthor', slug: 'gwynthor' },
    { type: 'Haus', name: family.document.title, slug: family.document.id }
  ],
  profile: {
    highestTitle: 'Bürgerlich', rank: 'Bürgerlich', houseType: 'Bürgerliches Haus',
    motto: '', quoteAuthor: '', seat: 'Gwynthor', affiliation: 'Zunft der Barbiere',
    liege: 'Haus Draig', patron: '', knightingPatron: '',
    founding: '1148 in Gwynthor', milestoneOne: '1140 · Begegnung mit Myrddin Draig',
    milestoneTwo: '1240 · Tod Artemirs', people: 'Cenyri', wealth: '', religion: '', patronDeities: '',
    origin: 'Artemir Korugan aus Ishtaran und Eirlys Gwyllach aus Gwynthor', allies: 'Haus Gwyllach', enemies: '',
    troopStrength: '', tiarna: '', kerns: '', fleet: ''
  },
  sectionTitles: {
    holdings: '4. Die Barbierstube am Markt', cultureReligion: '5. Hauszeichen und Herkunft',
    conflictsAlliances: '6. Im Dienst der Draig und Gwyllach', values: '7. Verschwiegenheit',
    court: '8. Hausführung', historicalFigures: '11. Die Gründergeneration'
  },
  sections: {
    overview: [overview, standing],
    history: [
      rescue, founding,
      'Dass er von weit her kam, merkte Artemir noch Jahre nach der Hochzeit. In mancher Stube rückte man auf der Bank zusammen, wenn Eirlys eintrat. Ihr Mann bekam einen Schemel an der Tür. Von dort aus hörte er, wie dieselben Leute, die ihm zuvor kaum einen Gruß gegönnt hatten, ganz unbefangen ihre Angelegenheiten besprachen.',
      'Eirlys wusste, welche Neuigkeiten für ihren Vater von Belang waren. Wenn die beiden abends in der Stube die frischen Tücher falteten, erzählte Artemir ihr, was er gehört hatte. Über die Gwyllach gelangten seine Beobachtungen zu den Draig. Seine Kinder lernten früh, wie viel ein Fremder in einer Stadt erfahren kann, die ihn kaum zur Kenntnis nimmt.',
      ageing,
      'Von seinem letzten Winter erzählen die Brânwydd, Myrddin habe sich einmal ganz leise zu ihm gesetzt. Der Alte war blind, sein langer weißer Bart lag ihm im Schoß. „Du darfst ruhig näher kommen“, soll er gesagt und mit dem Gehstock an die Bank geklopft haben. „Ich weiß doch, wie du aussiehst.“'
    ],
    traditions: [
      craft,
      'Von Eirlys stammt ein Brauch, den die Fuhrleute besonders schätzen. Für den ersten Kutscher, der an einem Wintermorgen von der Straße hereinkommt, steht eine Schale warmes Wasser bereit, auch wenn er sich bloß die Hände wärmen will.'
    ],
    holdings: [
      work,
      'Am Fenster stehen die Stühle für die Gäste. Wer warten muss, sitzt auf der langen Bank mit Blick auf die Marktstände. Hinten im Hof flattern die weißen Tücher auf der Leine. Meinir, Ioraths Tochter, liefert das feine Leinen. Ihre Nichte Catrin besorgt die Rosenblätter, aus denen Sioned das Rosenwasser nach Artemirs Rezept zubereitet.'
    ],
    cultureReligion: [
      arms,
      'Hängt das Wappen neben der fliegenden Krähe der Gwyllach, streiten die Kinder gern darüber, auf welchem Ast die vierte Krähe landen wird, sobald sie ihre Schriftrolle abgeliefert hat.',
      'Seit Eirlys’ Tagen sprechen die Brânwydd wie die Leute von Gwynthor. Die Kinder wachsen mit Geschichten von Artemirs Heimat Ishtaran auf. Sein schwarzes Haar und seine blauen Augen finden sich noch heute in allen drei Linien wieder.'
    ],
    conflictsAlliances: [
      alliances, agents,
      'Ein Kutscher erzählt dem Barbier im Fuhrhof, er müsse am nächsten Tag sechs Pferde für eine Fahrt bereithalten. Am Markt weiß man schon, wer am Morgen in aller Frühe einen frisch gestutzten Bart braucht. Und beim Hausbesuch stolpert ein Vetter über die fertig gepackten Truhen. Bisweilen erfahren die Gwyllach so von einer Abreise, lange bevor der Hausherr sie am Hof bekannt gibt.'
    ],
    values: [
      discretion,
      'Wer ein fremdes Unglück zum besten Tischgespräch des Abends macht, hat bei Iorath einen schweren Stand. Er kennt aus den Erzählungen über den Gründer zu gut den Preis dafür, in einer Stadt fremd zu sein.'
    ],
    court: [leadership, routes],
    familyTree: [
      'Am Anfang stehen Artemir und Eirlys. Von den folgenden Jahrhunderten sind nur vereinzelte Geschichten geblieben. Erst mit Cyffin und seiner Frau setzt die Familiengeschichte wieder ein. Von ihren Söhnen Iorath, Cynog und Merfyn stammen die drei heutigen Linien ab.',
      llysfaen,
      'An Markttagen helfen die Jüngsten einander aus. Wenn Llio in aller Frühe die Stube öffnet, ist ihre Cousine Beda oft schon mit ihrem Vater unterwegs zu den Fuhrleuten. Teilo, der einzige Sohn von Owain und Anelen, holt an der Stube noch frische Tücher für die Hausbesuche ab.'
    ],
    historicalFigures: 'Drei Menschen stehen am Anfang der Überlieferung. Myrddin rettete Artemir das Leben. Eirlys gründete mit Artemir in Gwynthor eine Familie.'
  },
  images: {
    crest: treeImage(family.document.emblem),
    scene: 'Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Branwydd/assets/hausfigur.png',
    sceneHref: '../AleriaAlmanach/AleriaAlmanach.html?entry=branwydd-barbierstube',
    sceneAlt: 'Zum langen Kamm · Barbierstube der Brânwydd am Markt von Gwynthor',
    banner: 'Estryll/Cenyr/Celtigerns_Wacht/Haus_Draig/assets/gwynthor.png'
  },
  illustrationCategory: 'Bürgerliche Hausdarstellung',
  founder, headsTitle: 'Oberhaupt', headsNote: 'Für alle drei Linien spricht der Familienälteste.',
  heads: [head], currentHead: head.name, heirs: [], cadets: [],
  officesTitle: 'Die beiden jüngeren Linien',
  offices: [
    personCard(family, 'cynog-branwydd', 'Fuhrhöfe'),
    personCard(family, 'merfyn-branwydd', 'Hausbesuche')
  ],
  figuresTitle: 'Am Anfang des Hauses Brânwydd', figuresMobileLayout: 'stacked',
  figures: [founder, eirlys, friend],
  allies: [
    { name: 'Haus Draig', detail: 'Lehnsherr', image: treeImage(draig.document.emblem), imageFormat: 'square' },
    { name: 'Haus Gwyllach', detail: 'Verwandtschaft und gemeinsamer Dienst', image: gwyllachEmblem, imageFormat: 'square' }
  ],
  relatedRecords: [{
    title: 'Haus Gwyllach', text: 'Eirlys’ Herkunftsfamilie und die Fuhrleute von Gwynthor.',
    link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-gwyllach', icon: gwyllachEmblem
  }],
  trivia: [
    'Am Duft von Rosenwasser, sagen die Fuhrleute, erkenne man selbst im dichtesten Morgennebel, dass Cynogs Leute schon auf dem Hof seien.',
    'Als man Iorath einmal nach den „kleinen Gwyllach“ fragte, soll er auf den langen Kamm über der Bank gedeutet haben. „Den längeren Bart hatten jedenfalls wir.“'
  ]
};
