const heraldry = name => `./public/assets/windreiter/references/${name}.png`;
const hierarchyIcon = name => `./public/assets/windreiter/hierarchy-icons/${name}-v1.png`;
const group = (id, title, description = '') => ({ id, title, description });

function rank(id, title, icon, description, { groupId = '', parentId = '' } = {}) {
  return { id, groupId, parentId, title, icon, description };
}

function rankPage(pageTitle, layout, introduction, groups, ranks, footer = '') {
  return {
    pageTitle, rankDirectoryPage: true, commentSequence: [],
    rankDirectory: { title: pageTitle, introduction, layout, groups, ranks, footer }
  };
}

function buildAdministrationPage() {
  return rankPage('Gildenrat, Verwaltung & Fachrollen', 'list',
    'Die Zentrale in der Blutstadt auf Lothir ist nach Art eines gräflichen oder königlichen Rates aufgebaut. Auch die Hauptbanner verfügen über einen eigenen Rat. Die folgenden Zuständigkeiten orientieren sich am Aufbau der Schwarzfische.',
    [
      group('rat', 'Zentraler Gildenrat', 'Gildenweite Entscheidungen und gemeinsame Angelegenheiten.'),
      group('aemter', 'Rat eines Hauptbanners', 'Beispielhafte Amtsteilung nach dem Vorbild der Schwarzfische auf Estryll.'),
      group('fachrollen', 'Fachrollen innerhalb eines Verbandes', 'Ein Mitglied kann eine Fachrolle unabhängig von seinem militärischen Rang ausüben.')
    ], [
      rank('rat-koordination', 'Innere Verwaltung', hierarchyIcon('gildenrat'), 'Koordiniert die Arbeit des Rates, der Amtsstuben und der regionalen Verwaltungen.', { groupId: 'rat' }),
      rank('rat-kasse', 'Kasse und Verträge', hierarchyIcon('kasse'), 'Betreut gemeinsame Kassenangelegenheiten, Vertragsgrundsätze und größere Verpflichtungen der Gilde.', { groupId: 'rat' }),
      rank('rat-recht', 'Gildenrecht', hierarchyIcon('recht'), 'Befasst sich mit internen Regeln, Beschwerden und Streitfragen, die mehrere Verbände betreffen.', { groupId: 'rat' }),
      rank('rat-verbindungen', 'Außenbeziehungen und Nachrichten', hierarchyIcon('aussenbeziehungen'), 'Hält Verbindung zu den Hauptbannern und stimmt gildenweite Angelegenheiten mit externen Partnern ab.', { groupId: 'rat' }),
      rank('region-amt', 'Seneschall und gemeinsame Amtsstube', hierarchyIcon('seneschall'), 'Halten inneren Dienst, Fachämter und Standortverwaltungen zusammen. Bei den Schwarzfischen führt der Gildenvogt die gemeinsame Amtsstube.', { groupId: 'aemter' }),
      rank('region-kanzlei', 'Kämmerei und Vertragskanzlei', hierarchyIcon('kanzlei'), 'Kümmern sich um Kasse, Sold und Verträge und halten die Verpflichtungen des Hauptbanners fest.', { groupId: 'aemter' }),
      rank('region-recht', 'Recht und Ordnung', hierarchyIcon('recht'), 'Betreuen Beschwerden und die innere Ordnung des Verbandes und legen Grundsatzfragen dem Rat vor.', { groupId: 'aemter' }),
      rank('region-militaer', 'Militär und Versorgung', hierarchyIcon('versorgung'), 'Stimmen die Einsätze mit den örtlichen Führungen ab. Zeugmeisterei, Quartiermeisterei und Ausbildung halten Trupps und Standorte dienstbereit.', { groupId: 'aemter' }),
      rank('rolle-heiler', 'Heiler', hierarchyIcon('heiler'), 'Versorgen Verletzte und Erkrankte und achten auf Heilmittel, Verbände und Erholung.', { groupId: 'fachrollen' }),
      rank('rolle-kleriker', 'Kleriker', hierarchyIcon('kleriker'), 'Begleiten geistliche Anliegen, Eide und Totengedenken.', { groupId: 'fachrollen' }),
      rank('rolle-kundschafter', 'Kundschafter', hierarchyIcon('kundschafter'), 'Erkunden Wege und Gelände und melden Beobachtungen an die zuständige Führung.', { groupId: 'fachrollen' })
    ],
    'Amtsträger übernehmen Verwaltungsaufgaben. Militärische Dienstgrade richten sich nach der Rangordnung der Gilde.');
}

function buildCommandPage() {
  return rankPage('Gildenführung & Oberkommando', 'hierarchy',
    'Die Windreiter gehören zu den größten Söldnergilden Alerias. Von der Blutstadt aus leitet die Gildenführung ein weltweites Netz aus Hauptbannern, kleineren Verbänden und Niederlassungen.',
    [], [
      rank('gildenfuehrung', 'Gildenführung · Blutstadt', hierarchyIcon('gildenfuehrung'), 'Die Zentrale auf Lothir verbindet die Leitung der Gesamtgilde mit einem Rat nach höfischem Vorbild.'),
      rank('gildenrat', 'Gildenrat', hierarchyIcon('gildenrat'), 'Betreut Verwaltung, Kasse, Verträge, Recht und weitere Aufgaben der Gesamtgilde.', { parentId: 'gildenfuehrung' }),
      rank('oberkommando', 'Kettensprenger · Oberkommando', heraldry('hYDXEHa'), 'Das Oberkommando der Windreiter agiert weltweit. Die Blutstadt liegt auf Lothir, daher ist Lothir sein Hauptbereich. Die regionale Führung Lothirs liegt beim dortigen Hauptbanner.', { parentId: 'gildenfuehrung' }),
      rank('hauptbanner', 'Kommandanten der Hauptbanner', hierarchyIcon('gebietskommandant'), 'Führen die fünf Gebiete Estryll, Lothir, Aldervan Nord, Aldervan Süd und Tirnara. Jedes Hauptbanner führt einen eigenen Rat und koordiniert Besitz, Standorte und unterstellte Verbände.', { parentId: 'oberkommando' }),
      rank('banner', 'Kleinere Banner und Banden', hierarchyIcon('kleinbanner'), 'Unterstehen dem zuständigen Hauptbanner. Größere Banden führen eigene Verwaltungen und kleinere Verbände. Kleinere Banner arbeiten mit einer entsprechend kleinen Verwaltung.', { parentId: 'hauptbanner' }),
      rank('staffeln', 'Staffeln und Trupps', hierarchyIcon('staffel'), 'Übernehmen Aufgaben innerhalb eines Banners oder einer Bande. Eine gewachsene Staffel oder ein Trupp kann als eigenes Banner anerkannt werden und eine eigene Struktur aufbauen.', { parentId: 'banner' })
    ]);
}

function buildMilitaryRanksPage() {
  return rankPage('Militärische Dienstgrade', 'pyramid',
    'Die Pyramide zeigt die militärische Rangordnung. Die Linke und die Rechte Hand stehen auf der Stufe eines Hauptmanns und dienen unmittelbar dem Kommandanten.',
    [], [
      rank('gildenspitze', 'Gildenoberhaupt und Oberkommandant', hierarchyIcon('gildenspitze'), 'Die Spitze der Gesamtgilde und des militärischen Oberkommandos. Die Kettensprenger bilden das weltweit tätige Oberkommando.'),
      rank('kommandant', 'Kommandant eines Gebiets', hierarchyIcon('gebietskommandant'), 'Führt ein Hauptbanner und trägt die militärische Verantwortung für ein Gebiet samt dessen Standorten, Besitz und unterstellten Verbänden.', { parentId: 'gildenspitze' }),
      rank('hauptmann', 'Hauptmann', hierarchyIcon('hauptmann'), 'Leitet eine größere Bande mit eigener Verwaltung. Ihm können kleinere Banner, Staffeln oder Unterbanden zugeordnet sein.', { parentId: 'kommandant' }),
      rank('haende', 'Linke und Rechte Hand', hierarchyIcon('linke-rechte-hand'), 'Zwei Vertrauensstellungen auf der Stufe eines Hauptmanns. Beide dienen direkt dem Kommandanten und führen kein eigenes Banner.', { parentId: 'kommandant' }),
      rank('bannerfuehrer', 'Bannerführer', hierarchyIcon('bannerfuehrer'), 'Führt ein kleines Banner mit eigener, kleiner Verwaltungsstruktur.', { parentId: 'hauptmann' }),
      rank('kernmitglied', 'Kernmitglied', hierarchyIcon('kernmitglied'), 'Unteroffizier beziehungsweise Leutnant im engeren Kreis eines Verbandes. Kernmitglieder dürfen Staffeln anführen.', { parentId: 'bannerfuehrer' }),
      rank('windreiter', 'Windreiter', hierarchyIcon('windreiter'), 'Reguläres Mitglied der Gilde. Windreiter leisten Dienst in ihrem Verband oder übernehmen als registrierte freie Mitglieder eigene Aufträge.', { parentId: 'kernmitglied' }),
      rank('rekrut', 'Rekrut', hierarchyIcon('rekrut'), 'Steht am Anfang des Dienstes und lernt Gildenordnung und grundlegende Aufgaben.', { parentId: 'windreiter' })
    ],
    'Heiler, Kleriker und Kundschafter sind Fachrollen. Verwaltungsämter folgen ihren jeweiligen Zuständigkeiten.');
}

function buildRegionalPage() {
  return rankPage('Hauptbanner, Unterbanden & Niederlassungen', 'parallel',
    'Das Oberkommando, die fünf Gebietsbanner und die örtlichen Anlaufstellen erfüllen unterschiedliche Aufgaben. Aldervan ist wegen seiner Größe in zwei Gebiete geteilt.',
    [
      group('gebiete', 'Gebiete und Hauptbanner', 'Jedes Gebiet hat einen Kommandanten und einen Rat für Verwaltung, Militär und Recht.'),
      group('verbaende', 'Banner, Banden und Trupps', 'Kleinere Verbände können reisen, einen festen Sitz haben oder weitere Einheiten führen.'),
      group('anlaufstellen', 'Niederlassungen und freie Mitglieder', 'Das Netz der Gilde reicht über die Standorte der Banner hinaus.')
    ], [
      rank('estryll', 'Estryll · Schwarzfische', heraldry('xYZyjk3'), 'Cynwrigs Hauptbanner verantwortet Estryll. Der Rat und die Achterschaften der Schwarzfische zeigen, wie ein Hauptbanner Verwaltung, Standorte und Einsatzgruppen verbindet.', { groupId: 'gebiete' }),
      rank('lothir', 'Lothir · Windkriecher', heraldry('j7kdWaF'), 'Das regionale Hauptbanner verantwortet Lothir. In der Blutstadt sitzen außerdem die zentrale Gildenführung und das weltweit tätige Oberkommando der Kettensprenger.', { groupId: 'gebiete' }),
      rank('aldervan-nord', 'Aldervan Nord · Nagerlegion', heraldry('QAH2omf'), 'Eigenes Hauptbanner für den nördlichen Teil Aldervans.', { groupId: 'gebiete' }),
      rank('aldervan-sued', 'Aldervan Süd · Blutadler', heraldry('sgOHGlu'), 'Eigenes Hauptbanner für den südlichen Teil Aldervans.', { groupId: 'gebiete' }),
      rank('tirnara', 'Tirnara · Schattenhunde', heraldry('iKmfEUQ'), 'Hauptbanner mit regionaler Verantwortung auf Tirnara.', { groupId: 'gebiete' }),
      rank('kleinere-banner', 'Kleinere Banner und Unterbanden', hierarchyIcon('kleinbanner'), 'Reisen ohne festen Sitz, unterhalten etwa eine Burg oder führen, wenn sie groß genug sind, selbst Unterbanden und Staffeln.', { groupId: 'verbaende' }),
      rank('staffeln-trupps', 'Staffeln und Trupps', hierarchyIcon('staffel'), 'Arbeiten im Auftrag ihres Banners. Die Achterschaften der Schwarzfische sind ein Beispiel. Ein Verband kann sich zu einem selbstständigen Banner mit eigener Struktur entwickeln.', { groupId: 'verbaende' }),
      rank('cynwrig', 'Cynwrig und die Schwarzfische', heraldry('xYZyjk3'), 'Cynwrig diente bei den Kettensprengern. Nach seinen Verdiensten wurde er als eigener Kommandant anerkannt und gründete die Schwarzfische. Das Oberkommando über Estryll wurde dem Banner später übertragen.', { groupId: 'verbaende' }),
      rank('niederlassungen', 'Administrative Niederlassungen', hierarchyIcon('niederlassung'), 'Beamte und Verwalter nehmen Anfragen auf und wenden sich an passende Banner oder Banden. Wenn sich ein Banner am Ort niederlässt, kann sich die Verwaltung diesem angliedern.', { groupId: 'anlaufstellen' }),
      rank('nesseltal', 'Nesseltal · fiktives Beispiel', hierarchyIcon('amtsstube'), 'Ein Gildenstandort mit Amtsstube vermittelt Anfragen an die Verbände. Fasst ein Banner dort Fuß, geht die Amtsstube in dessen örtliche Verwaltung über.', { groupId: 'anlaufstellen' }),
      rank('freiberufliche', 'Freiberufliche Windreiter · Lone Wolves', hierarchyIcon('lone-wolf'), 'Registrierte Mitglieder ohne Bannerzugehörigkeit. Sie ziehen umher, übernehmen eigene Aufträge und schließen etwa mit Händlern Verträge.', { groupId: 'anlaufstellen' })
    ]);
}

export function buildWindreiterRankPages() {
  return {
    administration: buildAdministrationPage(),
    command: buildCommandPage(),
    military: buildMilitaryRanksPage(),
    regional: buildRegionalPage()
  };
}
