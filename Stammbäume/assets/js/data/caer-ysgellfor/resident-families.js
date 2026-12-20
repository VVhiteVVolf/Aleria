import { FAMILY_STORIES, householdHistory } from './family-stories.js';
import { birthHouses, nameInTree } from './resident-names.js';
import { addBirthBranch, relativesAtCooperage, relativesAtForge } from './family-links.js';
import { PENLLAN } from './penllan.js';
import { createFamilyPerson, createMarriage, createParentages } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from '../gwynthor-fleischsammler/family-foundation.js';

const art = '/AleriaAlmanach/assets/caer-ysgellfor';
const draft = { authoredSource: 'caer-ysgellfor-ortsfamilien-20261129', authoredStatus: 'draft' };
const parentLayout = { ...draft, chartAlignChildGroupBelowParentPair: true };
const sourceNote = 'Ortsausbau vom 29. November 2026. Acht vorhandene Ortsfiguren behalten ihre Figurenkennung, ihr Alter und ihre Tätigkeit. Die Familienzuordnungen, Heiratsjahre, neu ausgearbeiteten Angehörigen und Lebensdaten der verstorbenen Elterngeneration sind redaktioneller Entwurf.';

function createResidentHousehold({ slug, surname, roomKey, description, arms, focus, members, marriedIn, wedding,
  children = [], siblings = [], parentYears, history, works }) {
  const familyId = `haus-${slug}`;
  const houseId = `house-${slug}`;
  const locality = Object.freeze({ familyId, surname, placeName: 'Caer Ysgellfor',
    emblem: `${art}/icons/${slug}-wappen.webp`, description,
    href: `../AleriaAlmanach/AleriaAlmanach.html?entry=caer-ysgellfor-${roomKey}` });

  const personId = key => `${key}-${slug}`;
  const people = members.map(({ key, workplace, origin, ...person }) => ({
    key, workplace, origin,
    person: nameInTree(createFamilyPerson({ ...person, id: personId(key), worldPersonId: `caer-ysgellfor-${key}`,
      houseId: key === marriedIn ? '' : houseId,
      familyRole: key === marriedIn ? 'married' : 'core',
      lineageRole: key === focus ? 'head' : 'branch',
      portrait: `${art}/portraits/${key}.webp`, extensions: draft }), key, 3)
  }));
  const focusPersonId = personId(focus);
  const marriage = createMarriage(`marriage-${slug}-${focus}-${marriedIn}`, focusPersonId, personId(marriedIn), {
    start: wedding, extensions: draft
  });

  const { fatherBirth, fatherDeath, motherBirth, motherDeath, wedding: parentMarriage } = parentYears;
  const father = createFamilyPerson({ id: `vater-${slug}`, name: 'Unbekannter Vater', houseId, sex: 'male',
    birth: fatherBirth, death: fatherDeath, extensions: draft });
  const mother = createFamilyPerson({ id: `mutter-${slug}`, name: 'Unbekannte Mutter', houseId: '', familyRole: 'married', sex: 'female',
    birth: motherBirth, death: motherDeath, extensions: draft });
  const parents = createMarriage(`marriage-${slug}-eltern`, father.id, mother.id, {
    start: parentMarriage, end: [fatherDeath, motherDeath].sort()[0], status: 'ended', certainty: 'unknown',
    extensions: siblings.length ? parentLayout : { ...draft, chartAlignParentPairOverChildPersonId: focusPersonId }
  });

  let family = createGwynthorRuralFamily({
    extraHouses: birthHouses(people.map(row => row.person)), locality, description, focusPersonId,
    householdMarriageId: children.length ? marriage.id : undefined,
    people: people.map(({ person }) => person), partnerships: [marriage],
    parentages: createParentages(children.map(personId), marriage.participantIds, marriage.id, { extensions: draft }),
    continuation: {
      people: [father, mother], partnerships: [parents],
      parentages: createParentages([focusPersonId, ...siblings.map(personId)], parents.participantIds, parents.id, { certainty: 'unknown', extensions: draft }),
      lineageChildIds: [father.id], sourceNote
    },
    biographyText: `<p>${description}</p><p>${arms}</p>`, historyText: householdHistory(surname, `<p>${history}</p>`), works });
  if (slug === 'haelarn') family = relativesAtForge(family);
  if (slug === 'porthonnen') family = relativesAtCooperage(family, parents);
  if (slug === 'brynlaeth') family = addBirthBranch(family, parents.id, PENLLAN, 'marriage-ifan-penllan');
  family = Object.freeze({ ...family, extensions: { ...family.extensions, sourceRevision: slug === 'porthonnen' ? 4 : 3, registryManagedEntitySourceRevision: 2 } });
  const residents = people.map(({ key, workplace, origin, person }) => ({ ...person, key, familyId, workplace, origin }));
  return Object.freeze({ family, locality, roomKey, residents: Object.freeze(residents) });
}

export const YSGELLFOR_NEW_FAMILIES = Object.freeze([
  createResidentHousehold({
    slug: 'haelarn', surname: 'Haelarn', roomKey: 'schmiede', focus: 'mabon', marriedIn: 'celyn', wedding: '1729',
    description: 'Mabon und Celyn aus der Familie Haelarn führen die Schmiede und Stellmacherei an der Hauptstraße von Caer Ysgellfor.',
    arms: 'Das bürgerliche Familienzeichen zeigt auf kohlegrauem Grund einen kupferfarbenen Schmiedehammer, gekreuzt mit einer hellen Radspeiche aus Eiche. Ein bronzefarbener Rand fasst das Zeichen ein.',
    history: 'Mabon arbeitet am Schmiedefeuer, Celyn am Werkplatz für Wagenholz. Ihre Werkstätten liegen am selben Hof. Ein Wagenrad geht erst zu Celyn und dann für den Eisenreifen zu Mabon. Mabons jüngerer Bruder Cefin ist Waffenmeister. Dessen Tochter Cyrwen wohnt bei ihrem Onkel und lernt bei Celyn das Wagenhandwerk.',
    works: ['Beschläge, Hufeisen und Werkzeug ausbessern.', 'Speichen, Naben und anderes Wagenholz fertigen und einpassen.'],
    parentYears: { fatherBirth: '1662', fatherDeath: '1732', motherBirth: '1665', motherDeath: '1737', wedding: '1691' },
    members: [
      { key: 'mabon', name: 'Mabon', title: 'Schmiedemeister', sex: 'male', birth: '1692',
        notes: 'Mabon fertigt Beschläge und einfache Eisenwaren und richtet verschlissenes Gerät. Ob ein Stück ausgebessert werden kann, entscheidet er nach einem Blick am Werkstatttor. Er ist mit Celyn verheiratet.' },
      { key: 'celyn', name: 'Celyn', title: 'Stellmachermeisterin', sex: 'female', birth: '1703',
        notes: 'Celyn fertigt Holzteile für Hofgerät und Wagen und passt sie vor Ort ein. Für Beschläge arbeitet sie mit ihrem Mann Mabon zusammen. In der Remise kennt sie die Spuren fast jeden Rades.' }
    ]
  }),
  createResidentHousehold({
    slug: 'caeonwydd', surname: 'Caeonwydd', roomKey: 'ackerhof', focus: 'mair', marriedIn: 'brenor', wedding: '1721',
    description: 'Mair Caeonwydd bewirtschaftet den Ackerhof mit ihrer Familie. Ihr Mann Brenor führt die Metzgerei der Burg.',
    arms: 'Das bürgerliche Familienzeichen zeigt auf gedeckt ockerfarbenem Grund drei Ackerfurchen und einen roten Apfel an einem Blattzweig. Der Rand ist braun.',
    history: 'Gwenella arbeitet mit Mair auf den Feldern. Brenwyn lernt bei Mabon in der Schmiede und kommt nach Feierabend auf den Ackerhof zurück. Iwrban hilft rund um Haus und Garten.',
    works: ['Gemüse, Getreide und Obst anbauen.', 'Saatgut, Eigenbedarf und ablieferbare Ernte getrennt halten.'],
    children: ['gwenella', 'brenwyn', 'iwrban'],
    parentYears: { fatherBirth: '1661', fatherDeath: '1727', motherBirth: '1667', motherDeath: '1736', wedding: '1693' },
    members: [
      { key: 'mair', name: 'Mair', title: 'Bäuerin am Ackerhof', sex: 'female', birth: '1694',
        notes: 'Mair bewirtschaftet die Beete und schmalen Ackerstücke am Rand des Ortes. Bei der Abgabe rechnet sie nach tatsächlichem Ertrag und hält den Hofbedarf von der lieferbaren Ernte getrennt. Sie lebt mit Brenor und ihren drei Kindern am Ackerhof.' },
      { key: 'brenor', name: 'Brenor', title: 'Metzgermeister', sex: 'male', birth: '1691', workplace: 'burg',
        notes: 'Brenor führt die kleine Nebenstube der Burgküche. Mit Eluned bespricht er ihren Bedarf, mit Tegid die Anlieferung von Wildbret. Er führt den Vorrat der Metzgerei und teilt die Arbeit ein. Nach Dienstschluss kehrt er zu Mair und den Kindern auf den Ackerhof zurück.' },
      { key: 'gwenella', name: 'Gwenella', title: 'Feldarbeit am Ackerhof', sex: 'female', birth: '1722',
        notes: 'Gwenella ist die Tochter von Mair und Brenor. Auf dem Acker hilft sie ihrer Mutter bei Saat, Pflege und Ernte. Unter dem Schuppendach bindet sie die Zwiebeln für den Winter.' },
      { key: 'brenwyn', name: 'Brenwyn', title: 'Schmiedelehrling', sex: 'male', birth: '1723', workplace: 'schmiede',
        notes: 'Brenwyn ist der ältere Sohn von Mair und Brenor. Er wohnt auf dem Ackerhof und geht zur Lehre bei Mabon in die Schmiede. Dort lernt er, Nägel, Haken und einfache Beschläge zu fertigen.' },
      { key: 'iwrban', name: 'Iwrban', title: 'Hilft bei Hof und Garten', sex: 'male', birth: '1726', portraitPlaceholder: 'child',
        notes: 'Iwrban ist der jüngere Sohn von Mair und Brenor. Er gießt die Beete am Haus, sammelt Fallobst und trägt die kleinen Körbe von den Feldern zum Hof.' }
    ]
  }),
  createResidentHousehold({
    slug: 'brynlaeth', surname: 'Brynlaeth', roomKey: 'viehhof', focus: 'guto', marriedIn: 'nerys', wedding: '1735',
    description: 'Guto und sein jüngerer Bruder Saithwyn versorgen den Viehhof. Gutos Frau Nerys hält Wache an der Südweststation.',
    arms: 'Das bürgerliche Familienzeichen zeigt auf dunklem Schieferblau einen hellen hölzernen Melkeimer über einer flachen cremefarbenen Hügelrundung. Der Rand ist zinnfarben.',
    history: 'Guto plant die Weidewechsel und die Lieferungen. Saithwyn vertritt ihn bei Futter und Tränke, wenn Guto eine Fuhre begleitet. Nerys lebt am Viehhof und geht von dort zum Wachdienst. Gutos und Saithwyns jüngere Schwester Llinos ist mit Ifan Penllan verheiratet.',
    works: ['Tiere tränken und füttern.', 'Koppel, Einstreu und Winterheu in Ordnung halten.'],
    siblings: ['saithwyn'],
    parentYears: { fatherBirth: '1674', fatherDeath: '1738', motherBirth: '1677', motherDeath: '1733', wedding: '1705' },
    members: [
      { key: 'guto', name: 'Guto', title: 'Viehwart', sex: 'male', birth: '1706',
        notes: 'Guto kümmert sich um Stall und Koppel. Er kennt den Bedarf seiner Tiere und bespricht mit dem Vorratshof, wann eine Fuhre möglich ist. Er wohnt mit seiner Frau Nerys und seinem Bruder Saithwyn am Viehhof.' },
      { key: 'nerys', name: 'Nerys', title: 'Torwächterin', sex: 'female', birth: '1709', workplace: 'burg', origin: 'Östlicher Bannkreis Gwynthor · Cenyr',
        notes: 'Nerys stammt aus dem östlichen Bannkreis. Sie empfängt Reisende an der südwestlichen Station, schickt Frachtfragen zu Rhiwallon und erklärt Fremden den Weg zum Brunnen oder zur Herberge. Sie wohnt mit ihrem Mann Guto am Viehhof.' },
      { key: 'saithwyn', name: 'Saithwyn', title: 'Stellvertretender Stallwart', sex: 'male', birth: '1711',
        notes: 'Saithwyn ist Gutos jüngerer Bruder. Er übernimmt die Stallrunde, wenn Guto mit einer Fuhre unterwegs ist. Im Herbst prüft er, welche Heuballen trocken genug für den Wintervorrat sind.' }
    ]
  }),
  createResidentHousehold({
    slug: 'porthonnen', surname: 'Porthonnen', roomKey: 'vorratshof', focus: 'briallen', marriedIn: 'iwrwyn', wedding: '1728',
    description: FAMILY_STORIES.Porthonnen.description,
    arms: 'Das bürgerliche Familienzeichen zeigt auf gedecktem Dunkelrot eine messingfarbene Waage mit zwei Schalen vor der hellen Kontur eines gewölbten Speichertors. Der Rand ist bronzefarben.',
    history: 'Briallen prüft eingehende Fracht an der Waage. Lleuar hält die Lagerplätze für die nächste Fuhre frei. Iwrwyn arbeitet in der Burgschreibstube und kehrt vom Dienst zum Haushalt am Vorratshof zurück.',
    works: ['Fässer binden und Bottiche anfertigen.', 'Lieferungen an der Waage prüfen.', 'Ladewege, Lagerplätze und amtliche Register in Ordnung halten.'],
    siblings: ['lleuar'],
    parentYears: { fatherBirth: '1669', fatherDeath: '1729', motherBirth: '1675', motherDeath: '1736', wedding: '1701' },
    members: [
      { key: 'briallen', name: 'Briallen', title: 'Waage und Lagerdienst', sex: 'female', birth: '1702',
        notes: 'Briallen prüft Gewicht und Zustand eingehender Lieferungen. Bei nassen Säcken oder offenen Kisten verständigt sie Angharad und hält eine Abweichung für die Buchführung fest. Ihr Mann Iwrwyn und ihr Bruder Lleuar wohnen mit ihr am Vorratshof.' },
      { key: 'iwrwyn', name: 'Iwrwyn', title: 'Burgschreiber', sex: 'male', birth: '1701', workplace: 'burg',
        notes: 'Iwrwyn führt unter Madog die amtlichen Register der Burg. Er prüft offene Eingaben und legt erledigte Schriftstücke ab. Er lebt mit seiner Frau Briallen am Vorratshof.' },
      { key: 'lleuar', name: 'Lleuar', title: 'Lagerwart', sex: 'male', birth: '1709',
        notes: 'Lleuar ist Briallens jüngerer Bruder. Er hält die Gänge im Speicher frei, legt Unterlagen aus und rückt die Ware für anstehende Fuhren in Griffweite.' }
    ]
  })
]);
