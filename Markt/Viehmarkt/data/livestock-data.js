window.LIVESTOCK_DATA = {
  currency: {
    copperIcon: 'https://i.imgur.com/rp3IIJu.png',
    silverIcon: 'https://i.imgur.com/hgYhPCT.png',
    goldIcon: 'https://i.imgur.com/nypnWlN.png'
  },
  animals: [
    {
      id: 'arbeitsgaul',
      name: 'Schlichter Arbeitsgaul',
      category: 'Roesser',
      rarity: 'Gewoehnlich',
      role: 'Zug- und Arbeitstier',
      price: { min: 100, max: 500, unit: 'K' },
      upkeep: '6–9 KT je Woche bei Zukauf',
      image: 'https://i.imgur.com/FYK3TFW.png',
      tags: ['Zugkraft', 'Feldarbeit', 'Wagen'],
      desc: 'Der einfache Arbeitsgaul ist das Rueckgrat des laendlichen Lebens: kraeftig, ausdauernd und geschaffen fuer Pflug, Wagen und schwere Lasten. Er ist nicht schoen, nicht schnell, aber zaeh wie Leder und loyal bis zum letzten Tritt. Beliebt sind robuste Afol, Mischlinge aus Hest und Sale oder aeltere Zuchtpferde, deren Glanzjahre vorbei sind.',
      upkeepDetails: [
        'Für neun Tage kosten Futter 3–5 KT und ein Mietstall 2–3 KT. Der Halter versorgt das Pferd selbst und legt etwa 1 KT für die Hufpflege zurück.',
        'Am eigenen Hof sparen Weide und Vorräte den Futterzukauf ganz oder teilweise. Die Stallmiete entfällt. Futterernte, Pflege und Ausmisten kosten Arbeitszeit.',
        'Eine Nacht im Gaststall für 1,50 KT umfasst Futter, Platz und Betreuung. Hufpflege und Beschlag sind gesondert zu zahlen.'
      ],
      stats: [9, 4, 7, 5, 4, 6]
    },
    {
      id: 'huhn',
      name: 'Huhn',
      category: 'Gefluegel',
      rarity: 'Gewoehnlich',
      role: 'Eier, Fleisch, Resteverwertung',
      price: { min: 1.5, max: 3, unit: 'K' },
      upkeep: '25–35 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/GPRwyuZ.png',
      tags: ['Eier', 'Kleintier', 'Hof'],
      desc: 'Das Huhn liefert Eier, scharrt den Boden um und frisst Reste. Eine gute Henne legt meist 3–5 Eier pro Woche. Als Richtwert gelten 10–12 Eisenpfennig je frischem Ei, also 60–72 Eisenpfennig für sechs Eier. Ältere Hühner landen oft im Eintopf.',
      upkeepDetails: [
        'Körner, Reste und Grünfutter kosten 15–20 Pfennig, Stroh weitere 5 Pfennig.',
        'Für Pflege und Heilmittel fallen 5–10 Pfennig an.'
      ],
      stats: [2, 5, 4, 8, 7, 9]
    },
    {
      id: 'gans',
      name: 'Gans',
      category: 'Gefluegel',
      rarity: 'Gewoehnlich',
      role: 'Fleisch, Federn, Wachgefluegel',
      price: { min: 5, max: 10, unit: 'K' },
      upkeep: '35–40 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/5FFzafR.png',
      tags: ['Fleisch', 'Federn', 'Wache'],
      desc: 'Die Gans ist lauter, stoerrischer und wertvoller als ein Huhn. Sie frisst Gras, schlaegt mit Geschnatter Alarm und liefert ordentlich Fleisch. Ihre Federn sind begehrt fuer Kissen und warme Kleidung.',
      upkeepDetails: [
        'Grünfutter, Getreide und Wasser kosten 25–30 Pfennig. Auf Pflege, Stallplatz und Einstreu entfallen weitere 10 Pfennig.'
      ],
      stats: [3, 5, 5, 7, 8, 8]
    },
    {
      id: 'kaninchen',
      name: 'Kaninchen',
      category: 'Kleintiere',
      rarity: 'Gewoehnlich',
      role: 'Fleisch und Pelz',
      price: { min: 2, max: 5, unit: 'K' },
      upkeep: '15–20 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/OCPLAM1.png',
      tags: ['Fleisch', 'Pelz', 'Kleinhaltung'],
      desc: 'Das Kaninchen ist ideal fuer arme Leute oder Hinterhofhalter. Es braucht wenig Platz, frisst Gruenes und vermehrt sich schnell. Sein Fleisch ist mager, der Pelz besonders bei Winterrassen verkaeuflich.',
      upkeepDetails: [
        'Grünfutter, Reste und Körner kosten 10–15 Pfennig. Einstreu, Pflege und Platz machen weitere 5 Pfennig aus.'
      ],
      stats: [2, 6, 5, 8, 7, 9]
    },
    {
      id: 'ziege',
      name: 'Ziege',
      category: 'Milchvieh',
      rarity: 'Gewoehnlich',
      role: 'Milch, Fleisch, Leder',
      price: { min: 12, max: 28, unit: 'K' },
      upkeep: '35–55 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/ujMuzSk.png',
      tags: ['Milch', 'Gebirge', 'Genuegsam'],
      desc: 'Die Ziege ist das Arbeitstier fuer den kleinen Hof. Sie liefert Milch, Fleisch und Leder, kommt mit wenig Platz aus und ist in kargem Gelaende oft nuetzlicher als eine Kuh. Allerdings ist sie klug genug, Aerger zu machen.',
      upkeepDetails: [
        'Grünfutter, Heu und Blätter kosten 25–40 Pfennig. Für Stroh, Pflege und Weidezugang fallen 10–15 Pfennig an.'
      ],
      stats: [5, 7, 6, 9, 7, 8]
    },
    {
      id: 'schaf',
      name: 'Schaf',
      category: 'Wollvieh',
      rarity: 'Gewoehnlich',
      role: 'Wolle, Milch, Fleisch',
      price: { min: 10, max: 22, unit: 'K' },
      upkeep: '35–50 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/DNJWxpv.png',
      tags: ['Wolle', 'Milch', 'Weide'],
      desc: 'Das Schaf liefert Fleisch, Milch, Wolle und Fett in einem ruhigen, genuegsamen Koerper. Es ist leichter zu fuehren als eine Ziege, aber in nassem Gelaende empfindlicher gegen Hufprobleme.',
      upkeepDetails: [
        'Heu, Weide und etwas Getreide kosten 25–35 Pfennig. Einstreu, Klauenpflege und Salzstein kosten weitere 10–15 Pfennig.'
      ],
      stats: [6, 6, 7, 7, 5, 7]
    },
    {
      id: 'schwein',
      name: 'Schwein',
      category: 'Mastvieh',
      rarity: 'Gewoehnlich',
      role: 'Fleisch, Speck, Schmalz',
      price: { min: 28, max: 55, unit: 'K' },
      upkeep: '0,75–1,25 KT je Woche am Hof',
      image: 'https://i.imgur.com/AtTfje2.png',
      tags: ['Mast', 'Fleisch', 'Resteverwertung'],
      desc: 'Ein Schwein ist eine wandelnde Vorratskammer. Es frisst fast alles, legt schnell Gewicht zu und liefert Fleisch, Speck, Schmalz und Haut. Es braucht Auslauf und macht aus einem schlechten Stall rasch ein stinkendes Problem.',
      upkeepDetails: [
        'Futter, Platz und Pflege kosten in vier Wochen 3–5 KT.'
      ],
      stats: [8, 5, 6, 7, 4, 5]
    },
    {
      id: 'kuh',
      name: 'Rind / Kuh',
      category: 'Milchvieh',
      rarity: 'Gewoehnlich',
      role: 'Milch, Zug, Fleisch',
      price: { min: 50, max: 100, unit: 'K' },
      upkeep: '1,50–2,50 KT je Woche am Hof',
      image: 'https://i.imgur.com/Qdo8A99.png',
      tags: ['Milch', 'Kalb', 'Hofwirtschaft'],
      desc: 'Die Kuh ist das Rueckgrat einer anstaendigen Hofwirtschaft. Sie liefert Milch, Kalb, Mist, Leder und am Ende auch Fleisch. Eine gesunde Milchkuh gibt taeglich 8-15 Liter Milch, wenn Haltung und Futter stimmen.',
      upkeepDetails: [
        'Futter, Stallpflege und Salzleckstein kosten in vier Wochen 6–10 KT. Eine eigene Weide senkt die Ausgaben für Futter.'
      ],
      stats: [9, 5, 8, 6, 5, 6]
    },
    {
      id: 'esel',
      name: 'Esel',
      category: 'Lasttiere',
      rarity: 'Gewoehnlich',
      role: 'Packtier und kleiner Karrenzieher',
      price: { min: 45, max: 85, unit: 'K' },
      upkeep: '1–1,50 KT je Woche am Hof',
      image: 'https://i.imgur.com/ECAa3Mv.png',
      tags: ['Lasttier', 'Gebirge', 'Genuegsam'],
      desc: 'Der Esel ist zaeh, genuegsam und auf steinigen Wegen oft klueger als ein Pferd. Er traegt Lasten, zieht kleinere Karren und bleibt bei schlechtem Wetter ruhiger als viele edlere Tiere.',
      upkeepDetails: [
        'Futter, Streu und Pflege kosten in vier Wochen 4–6 KT. Eine eigene Weide senkt die Ausgaben für Futter.'
      ],
      stats: [6, 6, 8, 9, 7, 5]
    },
    {
      id: 'maultier',
      name: 'Maultier',
      category: 'Lasttiere',
      rarity: 'Gewoehnlich',
      role: 'Gebirgslasttier und Karawanentier',
      price: { min: 100, max: 200, unit: 'K' },
      upkeep: '1,50–2 KT je Woche am Hof',
      image: 'https://i.imgur.com/IVOkI4q.png',
      tags: ['Karawane', 'Gebirge', 'Trittsicher'],
      desc: 'Das Maultier vereint Trittsicherheit und Zaehigkeit des Esels mit Kraft und Groesse des Pferdes. Es ist krankheitsarm, intelligent und erste Wahl fuer lange Maersche durch schwieriges Gelaende.',
      upkeepDetails: [
        'Für Futter, Platz und Pflege fallen in vier Wochen 6–8 KT an.'
      ],
      stats: [8, 5, 9, 9, 7, 5]
    },
    {
      id: 'haushund',
      name: 'Haushund',
      category: 'Haus- und Wachtiere',
      rarity: 'Gewoehnlich',
      role: 'Wache, Jagd, Hueten',
      price: { min: 8, max: 25, unit: 'K' },
      upkeep: 'Etwa 25 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/64cVyS2.png',
      tags: ['Wache', 'Jagd', 'Hof'],
      desc: 'Ein Haushund bewacht Hof und Stall, meldet Eindringlinge und hilft beim Hueten. Ein einfacher Hofhund reicht fuer die meisten, waehrend grosse Jagd- oder Hirtenhunde seltener und teurer sind.',
      upkeepDetails: [
        'Mit Resten und Knochen kostet das Futter etwa 1 KT in vier Wochen.'
      ],
      stats: [3, 8, 6, 6, 10, 7]
    },
    {
      id: 'hauskatze',
      name: 'Hauskatze',
      category: 'Haus- und Wachtiere',
      rarity: 'Gewoehnlich',
      role: 'Schaedlingskontrolle',
      price: { min: 3, max: 5, unit: 'K' },
      upkeep: 'Im Mittel 2,5–5 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/2zlIpAa.png',
      tags: ['Maeuse', 'Scheune', 'Pflegeleicht'],
      desc: 'Eine Katze ist auf dem Hof kein Schmuck, sondern Werkzeug. Sie haelt Scheune, Stall und Vorratskammer frei von Maeusen und verlangt kaum mehr als ein warmes Plaetzchen und gelegentliche Reste.',
      upkeepDetails: [
        'Mäuse und Reste kosten den Hof kaum etwas. In vier Wochen fallen für Milch und Schalen insgesamt 10–20 Pfennig an.'
      ],
      stats: [2, 10, 5, 8, 9, 8]
    },
    {
      id: 'zugochse',
      name: 'Zugochse',
      category: 'Lasttiere',
      rarity: 'Gewoehnlich',
      role: 'Pflug, Wagen, Schwerlast',
      price: { min: 100, max: 200, unit: 'K' },
      upkeep: '4,50–6 KT je Woche bei Zukauf',
      image: 'https://i.imgur.com/yXgd6nK.png',
      tags: ['Zugkraft', 'Feldarbeit', 'Schwerlast'],
      desc: 'Ein kraeftiger Ochse ersetzt mehrere Maenner mit Schubkarren. Er zieht Pfluege, Holz und schwere Wagen. Schnell ist er nicht, aber fuer dauerhafte Zugleistung kaum zu schlagen.',
      upkeepDetails: [
        'Bei zugekauftem Futter und gemietetem Stall kosten Futter, Platz, Salz und Klauenpflege zusammen 4,50–6 KT in neun Tagen. Der Halter übernimmt die tägliche Arbeit.',
        'Auf eigener Weide mit eigenem Stall und Vorräten zahlt der Hof in vier Wochen nur 2–2,50 KT für Ergänzungsfutter, Salz, Ausrüstung und Klauenpflege. Futterernte und Versorgung leistet der Hof selbst.',
        'Für einen Gaststall mit Betreuung gilt der Übernachtungspreis des Wirts.'
      ],
      stats: [10, 3, 8, 8, 4, 6]
    },
    {
      id: 'hochland-rind',
      name: 'Hochland-Rind',
      category: 'Besondere Exemplare',
      rarity: 'Ungewoehnlich',
      role: 'Fleisch, Wolle, Kaltlandvieh',
      price: { min: 100, max: 220, unit: 'K' },
      upkeep: '45–50 Pfennig je Woche auf eigener Weide',
      image: 'https://i.imgur.com/cowYfRj.png',
      tags: ['Kaelte', 'Fleisch', 'Wolle'],
      desc: 'Das Hochlandrind, auch Wollrind genannt, ist fuer Wind, Schnee und karge Weiden gemacht. Sein dichter Pelz schuetzt es vor rauem Klima, sein Fleisch ist wuerzig und im Sueden selten und teuer.',
      upkeepDetails: [
        'Bei eigener Weide und eigener Arbeit zahlt der Hof für Ergänzungsfutter und Pflege 1,80–2 KT in vier Wochen.',
        'Zugekauftes Winterfutter und Stallmiete kommen gegebenenfalls hinzu.'
      ],
      stats: [8, 4, 9, 10, 5, 6]
    },
    {
      id: 'hochland-schaf',
      name: 'Hochland-Schaf',
      category: 'Besondere Exemplare',
      rarity: 'Ungewoehnlich',
      role: 'Grobe Wolle, Fleisch, Kargland',
      price: { min: 20, max: 45, unit: 'K' },
      upkeep: 'Etwa 15 Pfennig je Woche auf eigener Sommerweide',
      image: 'https://i.imgur.com/7bRbafP.png',
      tags: ['Kaelte', 'Wolle', 'Gebirge'],
      desc: 'Das Hochlandschaf haelt sich auf kargen Haengen, Felsen und sturmumtosten Ebenen. Seine Wolle ist grob, aber warm und wasserabweisend; sein Fleisch schmeckt kraeftig und wild.',
      upkeepDetails: [
        'Im Sommer kosten Ergänzungsfutter und Weidepflege etwa 10 Pfennig je Woche. Für Schur und Pflege legt der Hof rund 5 Pfennig je Woche zurück.',
        'Das ergibt etwa 60 Pfennig in vier Wochen. Im Winter steigt der Bedarf an Heu.'
      ],
      stats: [6, 6, 8, 10, 6, 7]
    },
    {
      id: 'blaufeder-huhn',
      name: 'Blaufeder-Huhn',
      category: 'Besondere Exemplare',
      rarity: 'Ungewoehnlich',
      role: 'Eier, Fleisch, Alarmtier',
      price: { min: 4, max: 9, unit: 'K' },
      upkeep: '25–35 Pfennig je Woche am Hof',
      image: 'https://i.imgur.com/zxxIPZX.png',
      tags: ['Eier', 'Wache', 'Delikatesse'],
      desc: 'Das Blaufeder-Huhn aus den Hoehen Morgorns ist kampflustig und laut. Es warnt vor Eindringlingen, verteidigt sein Revier und liefert zugleich aromatisches Fleisch und grosse, reichhaltige Eier.',
      upkeepDetails: [
        'Körner, Reste und Grünfutter kosten 15–20 Pfennig, Stroh weitere 5 Pfennig.',
        'Für Pflege und Heilmittel fallen 5–10 Pfennig an.'
      ],
      stats: [3, 7, 5, 8, 9, 9]
    },
    {
      id: 'erlinger-rind',
      name: 'Erlinger-Rind',
      category: 'Besondere Exemplare',
      rarity: 'Ungewoehnlich',
      role: 'Milch und Premiumfleisch',
      price: { min: 100, max: 800, unit: 'K' },
      upkeep: '45–50 Pfennig je Woche auf eigener Weide',
      image: 'https://i.imgur.com/a4p218m.png',
      tags: ['Milch', 'Fleisch', 'Weisenfluh'],
      desc: 'Der Erlinger ist der Stolz Weisenfluhs: elegant, meist kastanienbraun mit hellem Bauch, mit feiner Milchleistung und gut marmoriertem Fleisch. In der Heimat erschwinglich, in der Ferne Prestige-Vieh.',
      upkeepDetails: [
        'Bei eigener Weide und eigener Arbeit zahlt der Hof für Ergänzungsfutter und Pflege 1,80–2 KT in vier Wochen.',
        'Zugekauftes Winterfutter und Stallmiete kommen gegebenenfalls hinzu.'
      ],
      stats: [9, 5, 8, 7, 5, 7]
    },
    {
      id: 'usail-rind',
      name: 'Usail-Rind',
      category: 'Besondere Exemplare',
      rarity: 'Selten',
      role: 'Luxusfleisch und Ehrengabe',
      price: { min: 1000, max: 10000, unit: 'K' },
      upkeep: '45–50 Pfennig je Woche auf eigener Weide',
      image: 'https://i.imgur.com/dPz0kJn.png',
      tags: ['Prestige', 'Fleisch', 'Estryll'],
      desc: 'Der Usail ist Zuchtstolz des Fintain-Clans aus dem suedlichen Estryll. Sein Fleisch ist zart, fein marmoriert und gilt als Gabe fuer Hochzeiten, Feste und fuerstliche Tafeln. Solche Tiere werden selten verkauft; oft werden sie ueberreicht.',
      upkeepDetails: [
        'Bei eigener Weide und eigener Arbeit zahlt der Hof für Ergänzungsfutter und Pflege 1,80–2 KT in vier Wochen.',
        'Zugekauftes Winterfutter und Stallmiete kommen gegebenenfalls hinzu.'
      ],
      stats: [10, 4, 9, 7, 4, 8]
    },
    {
      id: 'fiadh',
      name: 'Fiadh-Wildschwein',
      category: 'Besondere Exemplare',
      rarity: 'Selten',
      role: 'Delikatesse und Zuchttier',
      price: { min: 1000, max: 10000, unit: 'K' },
      upkeep: '0,75–1,50 KT je Woche am Hof',
      image: 'https://i.imgur.com/ZITFTvG.png',
      tags: ['Delikatesse', 'Wald', 'Durthacht'],
      desc: 'Der Fiadh ist ein kultiviertes Wildschwein aus den Hainen des suedlichen Estryll. Eicheln, Trueffel, Pilze und Kraeuter geben seinem Fleisch eine dichte, nussige Note, die bei Albenfuersten und Festtafeln begehrt ist.',
      upkeepDetails: [
        'Nüsse, Pilze, Trüffel und Wurzeln ergänzen das Futter aus dem Hain. Je nach Haltung kostet die Versorgung 3–6 KT in vier Wochen.'
      ],
      stats: [9, 5, 7, 8, 6, 6]
    }
  ],
  profileLabels: ['Ertrag', 'Handhabung', 'Robustheit', 'Genuegsamkeit', 'Platzbedarf', 'Marktwert']
};
