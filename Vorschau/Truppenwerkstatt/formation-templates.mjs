import { badgePath } from './formation.mjs';
import { ships, extraIds } from './ship-templates.generated.mjs';
import { shipRoles } from './ship-duties.mjs';
import { plannedOffices } from './duty-plans.mjs';

const available = new Map(ships.map(ship => [ship.id, ship]));
const allSeats = ship => ship.roles.flatMap(role => role.seats);

export const shipOnlyPeople = ships.flatMap(allSeats).filter(person => person && extraIds.includes(person.id));

function proposal(id, name, icon, description) {
  return { id, name, icon: badgePath(icon), group: 'Vorschläge', description };
}

export const templates = [
  { id: 'leer', name: 'Leerer Entwurf', group: 'Eigene Gliederung', icon: badgePath('records'),
    description: 'Ohne Vorgaben beginnen und selbst Rollen und Posten anlegen.' },
  ...ships.map(ship => {
    const seats = allSeats(ship);
    return { id: ship.id, name: ship.name, icon: ship.icon, group: 'Schiffsmannschaften',
      description: `${seats[0].name} · ${seats.filter(Boolean).length} von ${seats.length} Posten besetzt. Die Unterstellungen sind ein Entwurf.` };
  }),
  proposal('kriegsschiff', 'Kriegsschiff', 'sailing', 'Decksdienst, bewaffnete Wache und Versorgung nach dem Vorbild der Tiefenwyrm.'),
  proposal('handelsschiff', 'Handelsschiff', 'supplies', 'Schiffsführung, Deckswache und ein eigener Zweig für Fracht und Handel.'),
  proposal('rittergefolge', 'Rittergefolge', 'horse', 'Ein Ritter mit Knappe, Page, Waffenknechten und Pferdeknecht.'),
  proposal('hausmacht', 'Hausmacht', 'court', 'Das Aufgebot eines Hauses mit Banner, Reiterei, Fußvolk und Versorgung.'),
  proposal('stadtwache', 'Stadtwache', 'watch', 'Torwache, zwei Streifen und Gewahrsam unter einem Wachhauptmann.'),
  proposal('soeldnerkompanie', 'Söldnerkompanie', 'arms', 'Zwei Trupps mit Vorhut, Zahlmeister und eigenem Tross.'),
  proposal('garnison', 'Garnison', 'territory', 'Besatzung einer Burg mit Torwache, Fernkampf, Handwerk und Vorratshaltung.'),
  proposal('leibgarde', 'Persönliche Leibgarde', 'command', 'Nahschutz mit Spähern für die Wege und einem Meldeboten.')
];

function assemble(name, plan) {
  const roles = plan.map(({ parent, seats, reporting, ...role }) => ({ ...role, icon: badgePath(role.icon) }));
  const byOffice = new Map(plan.map(row => [row.id, row]));
  const superiors = new Set(plan.map(row => row.parent));
  const posts = [];
  for (const { id, parent, seats, reporting } of plan) {
    for (const [index, person] of seats.entries()) {
      const reportsTo = reporting?.[index] ?? parent;
      const leader = byOffice.get(reportsTo);
      if (reportsTo && !leader) throw Error(`In „${name}“ fehlt die übergeordnete Rolle für ${id}.`);
      // New plans unfold one tier at a time. Existing drafts keep their recorded visibility.
      const collapsed = Boolean(leader && superiors.has(id));
      // Split a row evenly between its leaders, keeping consecutive seats together.
      const group = leader ? Math.floor(index * leader.seats.length / seats.length) : 0;
      posts.push({ id: `${id}-${index + 1}`, roleId: id, parentId: leader ? `${reportsTo}-${group + 1}` : '',
        person: person ? { ...person } : null, collapsed });
    }
  }
  return { name, roles, posts };
}

export async function createFormation(templateId) {
  const choice = templates.find(item => item.id === templateId);
  if (!choice) throw Error('Diese Vorlage ist nicht verfügbar.');
  if (templateId === 'leer') return { name: 'Neue Einheit', roles: [], posts: [] };
  const warship = templateId === 'kriegsschiff';
  const ship = available.get(warship ? 'tiefenwyrm' : templateId);
  return assemble(choice.name, ship ? shipRoles(ship, warship) : plannedOffices(templateId));
}
