const portraits = '/AleriaAlmanach/assets/caer-ysgellfor/animals';
const breedPages = '/Bestiarium/tiere/vieh/haustiere/hunde';

// Die Rufnamen stammen aus dem Rheunwaith-Zeichenarchiv. Die Tiere gehören
// gemeinsam zur Burg und haben keine persönliche Inventarzuordnung.
export const YSGELLFOR_ANIMALS = [
  {
    key: 'rhew', name: 'Rhew', age: 5, gender: 'männlich', duty: 'watch', role: 'Wachhund',
    species: 'Ponter', bestiaryId: 'ponter', size: 'Mittel',
    caretaker: 'Zwingermeister Abaelor', sceneIds: ['zollstation-westen', 'hundezwinger'],
    appearance: 'Schlanker schieferblaugrauer Ponter mit aufrechten Ohren und einem weißen Brustfleck.',
    bio: 'Rhew verbringt den größten Teil des Tages am Südwesttor. Den Fuhrleuten ist der gelassene Ponter vertraut. Wenn jemand nach Schließung der Zollstube kommt, macht er die Wache durch Bellen aufmerksam.'
  },
  {
    key: 'llwyd', name: 'Llwyd', age: 4, gender: 'weiblich', duty: 'watch', role: 'Wachhündin',
    species: 'Ponter', bestiaryId: 'ponter', size: 'Mittel',
    caretaker: 'Zwingermeister Abaelor', sceneIds: ['zollstation-osten', 'hundezwinger'],
    appearance: 'Wendige graubraune Ponter-Hündin mit lohfarbenen Läufen, aufrechten Ohren und weißer Schnauzenzeichnung.',
    bio: 'Llwyd gehört zur Nordoststation. Sie kennt den gewöhnlichen Wagenverkehr und ruht oft neben der Zollstube. Auf ungewohnte Unruhe macht sie die Torwache mit einem kurzen Bellen aufmerksam.'
  },
  {
    key: 'rhyd', name: 'Rhyd', age: 4, gender: 'männlich', duty: 'scent', role: 'Spürhund',
    species: 'Trywydd', bestiaryId: 'trywydd', size: 'Mittel',
    caretaker: 'Zwingermeister Abaelor', sceneIds: ['wachstube', 'hundezwinger'],
    appearance: 'Hochbeiniger Trywydd mit rauem rußbraunem Fell und hellgrauem Bart.',
    bio: 'Rhyd ist der Spürhund der Burg. Abaelor kümmert sich um ihn und begleitet ihn, wenn die Wache nach einem vermissten Menschen oder Tier sucht. Die meiste Zeit hält sich Rhyd im ruhigen Zwingerhof auf.'
  },
  {
    key: 'helyg', name: 'Helyg', age: 3, gender: 'weiblich', duty: 'hunt', role: 'Jagdhündin',
    species: 'Tryw', bestiaryId: 'tryw', size: 'Mittel',
    caretaker: 'Abaelor und Jäger Tegid', sceneIds: ['hundezwinger', 'viehhof'],
    appearance: 'Schlanke rotbraune Tryw-Hündin mit langem Fang und kleinem cremeweißem Brustfleck.',
    bio: 'Helyg begleitet Tegid an den Waldrand. Die junge Tryw-Hündin ist lebhaft und neugierig. Im Zwingerhof sucht sie fast immer die Nähe des erfahrenen Nedd.'
  },
  {
    key: 'nedd', name: 'Nedd', age: 6, gender: 'männlich', duty: 'hunt', role: 'Jagdhund',
    species: 'Tryw', bestiaryId: 'tryw', size: 'Mittel',
    caretaker: 'Abaelor und Jäger Tegid', sceneIds: ['hundezwinger', 'viehhof'],
    appearance: 'Dunkelbrauner Tryw mit schwarzer Sattelzeichnung und heller werdendem, langem Fang.',
    bio: 'Nedd ist der ältere Jagdhund der Burg. Tegid nimmt ihn häufig mit Helyg zum Wald mit. Zurück an der Burg liegt Nedd gern auf der trockenen Schwelle des Zwingerschuppens.'
  },
  {
    key: 'fira', name: 'Fira', age: 7, gender: 'weiblich', duty: 'yard', role: 'Haushofhündin',
    species: 'Brág', bestiaryId: 'brag', size: 'Klein',
    caretaker: 'Eluned und die Hofburschen', sceneIds: ['burghof', 'burgkueche'],
    appearance: 'Kompakte Brág-Hündin mit rauem honigockerfarbenem Fell, halb gekippten Ohren und cremeweißen Pfoten.',
    bio: 'Fira gehört zum Burghaushalt und liegt gern an der warmen Küchenwand. Sie kennt die Hofburschen seit deren ersten Tagen im Dienst und folgt ihnen zwischen Brunnen und Küche.'
  }
].map(animal => ({
  ...animal, id: `companion-caer-ysgellfor-${animal.key}`, level: 1,
  portrait: `${portraits}/${animal.key}.webp`
}));

export function ysgellforAnimalsForScene(sceneId) {
  return YSGELLFOR_ANIMALS.filter(animal => animal.sceneIds.includes(sceneId));
}

export function ysgellforAnimalHierarchy(parentTreeId = 'obrigkeit') {
  return {
    id: 'burghunde', label: 'Die sechs Burghunde', parentTreeId,
    levels: [{ label: 'Burgwache, Jagd und Burghof', columns: 3, nodes: YSGELLFOR_ANIMALS.map(animal => ({
      id: animal.id, title: animal.name, subtitle: `${animal.role} · ${animal.species} · ${animal.age} Jahre`,
      portrait: animal.portrait,
      text: `<p>${animal.bio}</p><p>Betreuung durch ${animal.caretaker}.</p><p><a href="/AleriaAlmanach/AleriaAlmanach.html?creature=${animal.id}">Tierakte öffnen</a> · <a href="${breedPages}/${animal.bestiaryId}/index.html">${animal.species} im Bestiarium</a></p>`
    })) }]
  };
}
