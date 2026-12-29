// Waren nach Ortstyp sind Annahmen. Nur die Kartenmarkierung und ihre Lage sind belegt.
const farmGoods = [
  'getreide', 'gemuese', 'heu', 'rinder', 'schafe', 'ziegen', 'schweine',
  'gefluegel', 'milch', 'eier', 'fleisch', 'wolle'
];
const kitchen = ['brot', 'gemuese', 'fleisch', 'eier', 'milch', 'bier', 'wein', 'gewuerze'];

const profiles = {
  Mine: {
    typical: ['erz', 'metall'], typicalNeeds: ['werkzeug', 'holz'],
    detail: 'Bergleute brauchen Werkzeuge und Stützholz. Bei einem Erzvorkommen könnten sie Roherz liefern. Barren kämen erst nach der Verhüttung infrage. Welcher Rohstoff hier lagert, ist offen.'
  },
  Bauernhof: {
    typical: farmGoods, typicalNeeds: ['werkzeug'],
    detail: 'Je nach Aussaat und Tierbestand könnte der Hof Korn, Gemüse oder Heu abgeben. Rinder und Ziegen liefern Milch, Schafe Wolle und Hühner Eier. Auch Jungtiere und Schlachtvieh kommen für den Markt infrage.'
  },
  Landgut: {
    typical: [...farmGoods, 'obst', 'flachs'], typicalNeeds: ['werkzeug'],
    detail: 'Zum Gut könnten Felder, Obstgärten und Viehweiden gehören. Neben der Getreideernte kämen dann Obst, Flachs und tierische Erzeugnisse für den Handel infrage.'
  },
  Rittergut: {
    typical: ['getreide', 'rinder', 'schafe', 'wolle'], typicalNeeds: ['pferde', 'heu'],
    detail: 'Auf einem Rittergut könnten die Äcker Korn liefern und die Weiden Vieh und Schafe tragen. Für die eigenen Reitpferde wären Heu und Hafer gefragt.'
  },
  Rosszuchtsiedlung: {
    typical: ['pferde'], typicalNeeds: ['heu', 'getreide'],
    detail: 'Eine Zucht könnte Fohlen und ausgebildete Pferde anbieten. Die Aufzucht braucht Weideland, Heu und Futtergetreide. Wie viel davon die Höfe zukaufen, ist offen.'
  },
  Jagdhaus: {
    typical: ['wild', 'felle'],
    detail: 'Nach erfolgreicher Jagd könnten Wildbret und Felle anfallen. Ob die Jäger davon etwas abgeben, hängt vom Fang und vom Eigenbedarf ab.'
  },
  Taverne: {
    typicalNeeds: kitchen,
    detail: 'Für Eintöpfe und Brotzeiten könnten Wirte Brot, Gemüse, Fleisch, Käse und Eier beziehen. Als Ausschank kommen Bier und Wein infrage.'
  },
  Gasthof: {
    typicalNeeds: [...kitchen, 'heu', 'getreide'],
    detail: 'Neben Zutaten für Mahlzeiten und Getränken für die Gäste könnten die Wirtsleute Heu und Hafer für die Pferde der Reisenden brauchen.'
  },
  Grenzposten: {
    typicalNeeds: ['brot', 'heu', 'getreide'],
    detail: 'Am Übergang könnten Reisende Wegbrot und Futter für ihre Zugtiere brauchen. Ein fester Verkaufsstand ist hier nicht verzeichnet.'
  },
  Turnierplatz: {
    typicalNeeds: ['heu', 'getreide', 'leder', 'brot', 'bier'],
    detail: 'An Turniertagen könnten Reiter Futter und Ersatzriemen brauchen. Für Zuschauer und Gefolge kämen Brot und Bier infrage.'
  },
  Zirkus: {
    typicalNeeds: ['seile', 'stoffe', 'brot', 'bier'],
    detail: 'Bei einem Gastspiel könnten Seile und Stoffe für die Zelte sowie Brot und Getränke für die Besucher gefragt sein.'
  },
  Holzfällerlager: {
    typical: ['holz'], typicalNeeds: ['werkzeug'],
    detail: 'Ein Einschlag könnte Bau- und Brennholz liefern. Holzart, Menge und Käufer bleiben offen.'
  },
  Obstplantage: {
    typical: ['obst'],
    detail: 'Die Plantage könnte Obst für die örtlichen Märkte liefern. Sorten und Erntemengen sind unbekannt.'
  },
  Fischerhütte: {
    typical: ['fisch'], typicalNeeds: ['seile', 'salz'],
    detail: 'Bei regelmäßigem Fang könnten die Fischer frischen Fisch abgeben und einen Teil für längere Wege einsalzen.'
  }
};

export function projectOutposts(mapId, prefix, groups) {
  return Object.entries(groups).flatMap(([kind, points]) => {
    const { typical = [], typicalNeeds = [], detail } = profiles[kind];
    return points.map(([number, x, y, location]) => {
      const id = `${prefix}${number}`;
      return {
        id, x, y, kind, name: `${kind} ${location || '· ' + number}`, detail, actors: [],
        typical: [...typical], typicalNeeds: [...typicalNeeds],
        source: `Bannkreiskarte ${number} · ${kind}`,
        href: `../Karten/karte.html?map=${mapId}&pin=${id}`
      };
    });
  });
}
