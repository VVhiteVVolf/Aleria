import { createPage, sanitizeScenario } from '../economy-calculator/economy-model.mjs';
import { readVenueServices } from '../economy-calculator/economy-venue-offers.mjs';
import { buildVenueWorkforce, rolePay } from '../economy-calculator/economy-venue-workforce.mjs';
import { BARBER_SERVICES } from './barbierstube-services.mjs';

// Je Besuch ein Hauptdienst. Das Nachfüllen ist ein eigener, zusätzlicher Auftrag.
const serviceMix = {
  rasur: { share: .50, material: .12, note: 'Die Rasuren in der Marktstube und am Fuhrhof sind zusammengefasst.' },
  bartschnitt: { share: .15, material: .08 },
  haarschnitt: { share: .15, material: .08 },
  rosenpflege: { share: .10, material: .20, note: 'Das Rosenwasser für das warme Tuch zählt zum Verbrauch.' },
  hausbesuch: { share: .10, material: .12, note: 'Der Preis umfasst den Weg und die Rasur für einen Gast.' },
  rosenwasser: { share: .10, material: .25, note: 'Nur gesonderte Füllungen zum Mitnehmen.' }
};

function serviceChannels(entry) {
  const services = readVenueServices(entry);
  if (services.length !== BARBER_SERVICES.length) {
    throw new Error('Zum langen Kamm benötigt für jeden Dienst einen lesbaren Preis.');
  }
  return BARBER_SERVICES.map(({ id, title }) => {
    const service = services.find(item => item.title === title);
    if (!service) throw new Error(`Der Preis für „${title}“ fehlt.`);
    const plan = serviceMix[id];
    if (!plan) throw new Error(`Kein Absatzansatz für den Dienst „${service.title}“.`);
    return {
      id: `service-${id}`, label: service.title, unit: service.unit, unitCopper: service.unitCopper,
      basis: 'visits', quantity: plan.share, materialRatio: plan.material, lossRate: 0,
      source: service.source, note: plan.note
    };
  });
}

function familyPayroll(entry) {
  const workers = buildVenueWorkforce(entry, { owners: [], corporateOwner: 'Haus Brânwydd' });
  const skilledPay = rolePay('Barbiergeselle').dailyCash;
  return workers.map(worker => {
    if (worker.kind !== 'employee') return worker;
    // Für das erlernte Barbierhandwerk gilt unabhängig von der Anrede derselbe Gesellenlohn.
    let dailyCash = worker.dailyCash;
    if (/oberhaupt/i.test(worker.role)) dailyCash = rolePay('Leitung').dailyCash;
    else if (/barbier|gesell/i.test(worker.role)) dailyCash = Math.max(dailyCash, skilledPay);
    return { ...worker, kind: 'family', dailyCash, fairDaily: dailyCash };
  });
}

export function buildBarberEconomyPage(entry) {
  const scenario = sanitizeScenario({
    id: entry.id, title: `${entry.title} · Wochenrechnung`, contextId: 'gwynthor', tier: 'Barbierstube am Markt',
    introduction: 'Catrin führt die Einnahmen aus der Stube, den Fuhrhöfen und den Hausbesuchen in einem Buch. Hier lässt sich eine Neuntagewoche mit anderen Preisen, Löhnen und Besucherzahlen durchspielen.',
    openDays: 6, seats: 8, turns: 10, occupancy: .75,
    workers: familyPayroll(entry), channels: serviceChannels(entry),
    overheads: [
      { id: 'wasser-waerme', label: 'Wasser, Brennholz und Licht', weeklyCopper: 16 },
      { id: 'waesche', label: 'Wäsche und Reinigung der Stube', weeklyCopper: 10 }
    ],
    assetValuesKnown: false, rentWeekly: 14, replacementWeekly: 12, levyRate: .02, churchEnabled: false,
    assumptions: [
      'Die Dienstkarten liefern die Preise. Nachfrage, Löhne, Pacht und Abgaben sind veränderbare Annahmen. Die Rechnung verändert keine Spielkassen oder Inventare.',
      'Acht rechnerische Plätze verteilen sich auf die Stube, den Fuhrhof und den Außendienst. Bei zehn Zeitfenstern je Platz und drei Vierteln Auslastung ergeben sich täglich 60 Besuche an sechs Tagen der Neuntagewoche.',
      'Von 60 Besuchen entfallen 30 auf Rasuren, je neun auf Bart- und Haarschnitte, sechs auf die Rosenpflege und sechs auf Hausbesuche samt Rasur. Dazu kommen geschätzt sechs Flakonfüllungen.',
      'Seife, Rosenblätter und andere Verbrauchsmittel kosten je nach Dienst 8 bis 25 Prozent seines Preises. Für das Waschen der Tücher, Licht, Feuer und Wasser stehen getrennte Wochenbeträge im Buch.',
      'Jedes tätige Familienmitglied erhält einmal Lohn. Für ausgebildete Barbiere und Barbierinnen gilt derselbe Gesellenlohn. Leitung und Lehrlinge haben eigene Sätze.',
      'Neben der Pacht ist eine Abgabe von zwei Prozent an Haus Draig angesetzt. Der Überschuss bleibt in der Hauskasse. Die Rechnung erfasst ausschließlich das Barbierhandwerk.'
    ]
  });
  return { ...createPage(scenario), pageTitle: 'Abrechnung', commentThreadKey: 'branwydd-abrechnung' };
}
