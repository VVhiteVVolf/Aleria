export const martialHouses = {
  'haus-myrgath': {
    revision: 5,
    description: 'Gwynthorer Kriegerfamilie im Dienst der Draig. Die meisten Myrgath dienen als Waffenknechte und Soldaten. Einzelne ältere Angehörige sind Ritter.',
    members: [
      ['Maelban', 'male', 1676, 'Waffenknecht der Draig · 1720 gefallen', 1720],
      ['Helor', 'male', 1722, 'Junger Soldat der Draig'],
      ['Dyror', 'male', 1727, 'Lernt im Reit- und Wachtdienst'],
    ],
    children: {
      'marriage-gwelfawr-myrgath': ['Maelban'],
      'marriage-erydwyn-myrgath': ['Helor', 'Dyror'],
    },
    people: {
      'tudhelyn-myrgath': { title: 'Oberhaupt · ehemaliger Ritter der Draig' },
      'erydwyn-myrgath': { title: 'Waffenknecht der Draig' },
      'cadrinel-myrgath': { title: 'Waffenknecht der Draig' },
      'gwyrhael-myrgath': { title: 'Erbe · Feldwebel der Haussoldaten der Draig' },
      'owreid-myrgath': { title: 'Junger Haussoldat der Draig' },
      'selydr-myrgath': { title: 'Junger Waffenknecht der Draig' },
      'gwenhaearn-myrgath': { title: 'Lernt in der Zeughofverwaltung' },
    },
    notes: 'Maelban fiel im Großen Krieg von 1720. Erydwyns Zweig reicht über die jungen Angehörigen Helor und Dyror in das Jahr 1740.',
  },
  'haus-curiad': {
    revision: 5,
    description: 'Gwynthorer Kriegerhaus mit einzelnen Rittern und vielen Waffenknechten. Marared führt die Hauptlinie. Der dreiundzwanzigjährige Morcant gehört zur jüngeren Generation.',
    members: [
      ['Kyrar', 'male', 1675, 'Waffenknecht der Draig · 1720 gefallen', 1720],
    ],
    children: { 'marriage-gweryd-curiad': ['Kyrar'] },
    people: {
      'morcant-curiad': { birth: '1717' },
      'erwain-curiad': { title: 'Ehemaliger Waffenknecht der Draig' },
      'rhudden-curiad': { title: 'Erbe · Wachtmeister im Dienst der Draig' },
      'maelgris-curiad': { title: 'Ritter im Dienst des Hauses Draig' },
      'cadfaen-curiad': { title: 'Waffenknecht der Draig' },
    },
    notes: 'Morcant ist nach der Nutzerangabe 23 Jahre alt. Marareds Bruder Kyrar fiel im Großen Krieg. Die bestehenden Funktionen der namentlich bekannten Gardisten gehören zur Familiengeschichte.',
  },
  'craigddu': {
    revision: 7,
    existingPortraitRevisions: {
      'person-36234a87': 11,
      'person-abdbd916': 11,
      'person-650808a6': 11,
      'person-f54eea82': 11,
      'person-70f41f8d': 11,
      'person-c5e97e4f': 11,
      'person-9be71788': 11,
    },
    roots: ['Lleuric'],
    description: 'Gwynthorer Baumeister- und Kriegerhaus. Brenwyns und Cyrans Zweige arbeiten in der Baukunst. Weitere Angehörige dienen den Draig als Wachen, Waffenknechte und vereinzelt als Ritter.',
    members: [
      ['Avelwen', 'female', 1732, 'Kind des Baumeisterzweigs'],
      ['Neddian', 'male', 1731, 'Kind des Baumeisterzweigs'],
      ['Gwaedban', 'male', 1717, 'Junger Baumeister der Gwynthorer Gilde'],
      ['Thala', 'female', 1720, 'Zeichnet Pläne und prüft Maße'],
      ['Lleuric', 'male', 1674, 'Waffenknecht der Draig · 1720 gefallen', 1720],
    ],
    children: {
      'marriage-rhydric-maelena-craigddu': ['Avelwen', 'Neddian'],
      'marriage-cyran-lleira-craigddu': ['Gwaedban', 'Thala'],
    },
    people: {
      'cyran-craigddu': {
        title: 'Baumeister · ehemaliger Waffenknecht der Draig',
        notes: 'Cyran ist der jüngere Bruder von Brenwyn und Iestyn. Nach dem Waffendienst arbeitete er wieder als Baumeister. Mit Lleira hat er Thalwyn, Gwaedban und Thala.'
      },
      'rhydric-craigddu': {
        notes: 'Der Sohn von Brenwyn und Helyga ist Maelors Bruder und Hywels Vetter. Rhydric arbeitet wie sein Vater in der örtlichen Baumeistergilde. Mit Maelena hat er Avelwen, Ellor, Neddian und Sairwen.'
      },
    },
    notes: 'Brenwyns und Cyrans Nachkommen tragen die Baukunst weiter. Hywels und Eleris sieben Töchter behalten ihre bekannte Zuordnung und die vorhandenen Lebensdaten.',
  },
  'haus-coeddu': {
    revision: 7,
    existingPortraitRevisions: { 'catrin-craigddu': 9 },
    roots: ['Dyrban'],
    description: 'Kriegerisches Bürgerhaus aus Gwynthor im Dienst der Draig. Brenrics Linie stellt Waffenknechte und Ritter. Der Zweig seines Vetters Dyrban führt die Waffenschmiede und versieht ebenfalls Wachdienst.',
    members: [
      ['Dyrban', 'male', 1668, 'Waffenknecht der Draig · 1720 gefallen', 1720],
      ['Maelyr', 'male', 1694, 'Waffenschmied'],
      ['Neddban', 'male', 1698, 'Waffenknecht der Draig'],
      ['Perdin', 'female', 1701, 'Arbeitet an der Ausstattung der Waffenschmiede'],
      ['Firan', 'male', 1704, 'Ritter im Dienst des Hauses Draig'],
      ['Ellwen', 'female', 1720, 'Junge Schwertfegerin'],
      ['Cyrban', 'male', 1722, 'Lernt in der Waffenschmiede'],
      ['Saireth', 'female', 1725, 'Lernt die Arbeit in der Werkstatt'],
      ['Thalban', 'male', 1729, 'Kind des Hauses'],
      ['Dynwen', 'female', 1734, 'Jüngstes Kind des Schmiedezweigs'],
      ['Saithan', 'male', 1724, 'Lernt Wachtdienst und Reiten'],
      ['Helygeth', 'female', 1727, 'Lernt in der Werkstatt'],
      ['Peran', 'male', 1731, 'Kind des Hauses'],
    ],
    households: [
      ['Dyrban', 1694, ['Maelyr', 'Neddban', 'Perdin', 'Firan']],
      ['Maelyr', 1720, ['Ellwen', 'Cyrban', 'Saireth', 'Thalban', 'Dynwen']],
      ['Neddban', 1724, ['Saithan', 'Helygeth', 'Peran']],
      ['Perdin', 1728, []],
    ],
    notes: 'Dyrban, Brenrics älterer Vetter, fiel im Großen Krieg. Maelyrs Haushalt setzt die Schmiedetradition fort, während Neddban und Firan im Dienst der Draig stehen.',
  },
  'haus-brandyddyn': {
    revision: 5,
    description: 'Kriegerisches Gwynthorer Bürgerhaus. Die Brândyddyn stellen Ritter und Waffenknechte. Eilwarths Zweig verbindet den Waffendienst mit der Kanzlei der Draig.',
    members: [
      ['Firia', 'female', 1727, 'Tochter Treforids · lernt den Dienst in der Hauskammer'],
      ['Rhewen', 'female', 1730, 'Tochter von Brithwals Zweig'],
    ],
    children: {
      'marriage-treforid-brandyddyn': ['Firia'],
      'marriage-brithwal-brandyddyn': ['Rhewen'],
    },
    people: {
      'gweirlun-brandyddyn': { birth: '1706', title: 'Waffenknecht der Draig' },
      'aerwych-brandyddyn': { title: 'Waffenknecht der Draig' },
    },
    notes: 'Treforids und Brithwals Haushalte reichen bis in die jüngere Generation. Die Familie stellt sowohl militärische Gefolgsleute als auch ausgebildete Amtsschreiber.',
  },
};
