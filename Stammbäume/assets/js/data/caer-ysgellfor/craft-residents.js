// Die Familie teilt eine Wohnung. Der Arbeitsort gehört zur einzelnen Person.
function household(residence, members) {
  return members.map(([name, sex, birth, title, workplace, notes]) => ({
    key: name.toLowerCase(), name, sex, birth: String(birth), title, workplace, residence, notes
  }));
}

export const YSGELLFOR_CRAFT_FAMILIES = [
  ...household('muehle', [
    ['Neddric', 'male', 1686, 'Müller und Pächter der Windmühle', 'muehle',
      'Als Junge begleitete Neddric seinen Vater Maelor zur Windmühle. Heute pachtet er sie von der Burg. Er kennt das Korn der umliegenden Höfe und lässt seine Tochter Sairin jede Fuhre kennzeichnen. Mit Gwenia und beiden Kindern wohnt er an der Mühle.'],
    ['Gwenia', 'female', 1693, 'Bäckermeisterin und Inhaberin der Backstube', 'baeckerei',
      'Auf dem Hof ihrer Eltern lernte Gwenia, aus derselben Ernte kräftiges Alltagsbrot und haltbares Reisebrot zu backen. Früh geht sie von der Mühle durch das Südwesttor zur Backstube. Den Bedarf der Burgküche bespricht sie mit ihrer Schwägerin Eluned.'],
    ['Peren', 'male', 1720, 'Bäckergeselle', 'baeckerei',
      'Peren heizt den Ofen für seine Mutter Gwenia. Das Reisebrot vertraut sie ihm ganz an. Er hofft, eines Tages die Backstube zu übernehmen.'],
    ['Sairin', 'female', 1723, 'Müllerlehrling', 'muehle',
      'Sairin lernt bei ihrem Vater Neddric das Müllerhandwerk. Sie versieht die Säcke mit dem Zeichen des abliefernden Hofes und gleicht es bei der Abholung mit den Fuhrleuten ab.']
  ]),
  ...household('gestuet', [
    ['Janric', 'male', 1694, 'Gestütsmeister der Burg', 'gestuet',
      'Bei den Fuhrleuten seiner Familie lernte Janric, welche Pferde vor einem schweren Wagen ruhig bleiben. Er betreut die Reit- und Zugpferde der Burg und wohnt mit seiner Familie in der Stube am Stall.'],
    ['Oenella', 'female', 1693, 'Sattlermeisterin und Riemerin', 'sattlerei',
      'Oenella passt die Reitsättel für die Pferde ihres Mannes Janric an. Mit Celyn prüft sie am Wagen, wie die Zuggeschirre sitzen. Ihr jüngerer Bruder Abaelor führt den Hundezwinger neben dem Gestüt.'],
    ['Helian', 'male', 1721, 'Riemergeselle', 'sattlerei',
      'Bei seiner Mutter Oenella näht Helian Zäume und setzt gerissene Zugriemen für die Fuhrstelle instand. Nach Feierabend gehen beide zur Stube am Gestüt zurück.'],
    ['Thalyn', 'female', 1724, 'Stallhilfe', 'gestuet',
      'Thalyn hilft ihrem Vater beim Füttern, Tränken und Striegeln. Am liebsten begleitet sie ihn zu den Fohlen, deren Pflege sie gerade lernt.']
  ]),
  ...household('kueferei', [
    ['Dyric', 'male', 1705, 'Küfermeister und Werkstattinhaber', 'kueferei',
      'Dyric lernte das Fassbinden am Hafen von Gwynthor. Auch an einem dichten Fass tauscht er einen angefaulten Boden aus. Seine ältere Schwester Briallen nimmt die Fässer am Lagerhof ab.'],
    ['Avelena', 'female', 1705, 'Küferin und Werkstattinhaberin', 'kueferei',
      'Die jüngste Tochter von Cyran und Neria Coedlas kennt sich mit Holz aus. Sie sucht die Dauben für die Fässer aus und setzt kleinere Bottiche selbst zusammen. Die Küferei gehört ihr und ihrem Mann Dyric.'],
    ['Gwenys', 'female', 1733, 'Tochter von Dyric und Avelena', null,
      'Gwenys lebt mit ihren Eltern an der Küferei. Wenn sie ihre Tante Briallen am Lagerhof besucht, zeigt ihr diese, woran man die verschiedenen Gewichte an der Waage erkennt.']
  ])
];
