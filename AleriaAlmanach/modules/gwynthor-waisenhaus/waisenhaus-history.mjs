export const WAISENHAUS_GOVERNANCE_PEOPLE = {
  grelod: {
    name: 'Grelod Liebkind',
    subtitle: 'Hausvorsteherin · 92 Jahre',
    text: 'Die ehemalige Grenzgesandte aus Roriksheim heiratete in die Gwynthorer Familie Hyfryd ein. Nach dem Tod ihres Mannes wurde sie zur Hausvorsteherin gewählt. Ihr Grundsatz lautet „Hart aber fair“. Sie verlangt viel von den Kindern, weil sie möchte, dass sie später auf eigenen Beinen stehen können.'
  },
  iorwerth: {
    name: 'Iorwerth Hyfryd',
    subtitle: 'Verstorbener Hausvorsteher',
    text: 'Iorwerth stammte aus einer kleinen Gwynthorer Familie von Rechtsgelehrten und Fürsprechern. Er arbeitete sich im Waisenhaus bis zur Leitung hoch. 1689 lernte er Grelod Liebkind auf dem Gwynthorer Markt kennen. Sie heirateten 1692. Nach seinem Tod 1738 wurde Grelod zu seiner Nachfolgerin gewählt.'
  }
};

export const WAISENHAUS_OVERVIEW = {
  title: 'Rhoslyn-Draig-Haus',
  subtitle: 'Waisenhaus am Gwynthorer Hafenrand',
  stats: [
    ['Lage', 'Gwynthor-Stadt · Hafenrand'],
    ['Stifterin', 'Rhoslyn Draig'],
    ['Eigentümer', 'Haus Draig'],
    ['Betrieb', 'Weltlich mit kirchlicher Unterstützung'],
    ['Hausvorsteherin', WAISENHAUS_GOVERNANCE_PEOPLE.grelod.name]
  ],
  description: [
    'Am Hafenrand von Gwynthor liegt das nach seiner Stifterin benannte Rhoslyn-Draig-Haus. Hier finden Kinder ohne elterliche Fürsorge Unterkunft, einen geregelten Alltag und Vorbereitung auf ein eigenständiges Leben in der Stadt.',
    'Haus Draig besitzt das Waisenhaus seit seiner Stiftung. Den weltlichen Betrieb tragen seit Langem bürgerliche Familien. Die Kirche unterstützt das Haus. Heute führt Grelod Liebkind den Alltag der Einrichtung.'
  ],
  highlights: [
    'Grelod erwartet von jedem Kind Aufgaben, die es seinem Alter und Können nach bewältigen kann. Auf Verlässlichkeit und das, was die Kinder später für ein eigenständiges Leben brauchen, legt sie besonderen Wert.'
  ]
};

export const WAISENHAUS_HISTORY = {
  title: 'Stiftung und Hausleitung',
  subtitle: 'Rhoslyn Draig, die Familie Hyfryd und Grelod Liebkind',
  description: 'Das Haus wurde vor der Kindheit Madog Schwarzgurts gegründet. Im Lauf der Jahrhunderte übernahmen verschiedene bürgerliche Familien Verantwortung für das Waisenhaus und seine Schützlinge.',
  sections: [
    {
      title: 'Die Stiftung von Rhoslyn Draig',
      paragraphs: [
        'Rhoslyn Draig stiftete das Gwynthorer Waisenhaus, das bis heute ihren Namen trägt. Rhoslyns Lebensdaten und das genaue Gründungsjahr sind offen.',
        'Das Haus steht seit seiner Stiftung im Eigentum der Draig. Die laufende Verantwortung vor Ort lag im Lauf der Zeit bei verschiedenen bürgerlichen Familien. Das Waisenhaus wird seit Langem weltlich geführt und von der Kirche unterstützt.'
      ]
    },
    {
      title: 'Die Hyfryd und der Wechsel in der Leitung',
      paragraphs: [
        'Die Hyfryd sind eine kleine bürgerliche Familie aus Gwynthor. Mehrere ihrer Angehörigen wirken als Rechtsgelehrte oder Fürsprecher. Iorwerth Hyfryd arbeitete sich im Waisenhaus bis zum Amt des Hausvorstehers hoch.',
        'Grelod Liebkind stammt aus Roriksheim in Aldrimar. Während ihrer Tätigkeit als Grenzgesandte lernte sie Iorwerth 1689 auf dem Gwynthorer Markt kennen. Sie heirateten 1692. Nach Iorwerths Tod 1738 wurde Grelod zur Hausvorsteherin gewählt.'
      ]
    },
    {
      title: 'Grelods Grundsatz',
      paragraphs: [
        'Mit zweiundneunzig Jahren führt Grelod das Haus nach dem Grundsatz „Hart aber fair“. Sie schont ihre Schützlinge im Alltag wenig, erklärt aber, welche Verantwortung sie ihnen zutraut. Sie will, dass sie sich als tüchtige Erwachsene in der Stadt zurechtfinden und nach dem Auszug nicht auf der Straße landen.',
        '„Grelod die Liebenswürdige“ ist ein Spottname. Erwachsene erkennen hinter ihrer Strenge die Sorge darum, wie es den Kindern nach ihrer Zeit im Haus ergeht.'
      ]
    },
    {
      title: 'Lebenswege aus dem Gwynthorer Waisenheim',
      paragraphs: [
        "Die Akten nennen Madog Schwarzgurt, Euddogwy O'Cenyr und Glendower O'Cenyr als frühere Schützlinge des Waisenheims von Gwynthor. Madog arbeitete sich vom Laufburschen zum Lagerverwalter hoch und begründete das Haus Gwregysdu. Euddogwy schlug mit Gwalchgwyns Unterstützung die kirchliche Laufbahn ein und ist heute Kurator und persönlicher Adjutant des Patriarchen.",
        'Glendower kam mit fünf Jahren durch Gwalchgwyns Vermittlung ins Waisenheim. Mit dreizehn heuerte er als Bootsjunge an. Später trat er in den Dienst des Patriarchen und wurde Paladin.'
      ]
    }
  ],
  storyLinks: [
    {
      label: 'Rhoslyn Draig im Stammbaum',
      href: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-draig&mode=view&person=rhoslyn-draig'
    },
    {
      label: 'Familie Hyfryd im Stammbaum',
      href: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-hyfryd&mode=view'
    },
    {
      label: 'Kanzlei Hyfryd in Gwynthor',
      href: './AleriaAlmanach.html?entry=gwynthor-kanzlei-hyfryd'
    },
    {
      label: 'Madog Schwarzgurt im Stammbaum',
      href: '../Stammb%C3%A4ume/Stammbaum.html?family=haus-gwregysdu&mode=view&person=madog-schwarzgurt'
    },
    {
      label: 'Gwynthorer Marktplatz',
      href: './AleriaAlmanach.html?entry=gwynthor-marktplatz'
    }
  ]
};
