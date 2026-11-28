import { buildOfficePlans } from '../../../shared/cenyr-administration/office-plans.mjs';
import { locateOfficePosts } from '../../../shared/cenyr-administration/office-appointments.mjs';
import { reviewedStaff } from './celtigerns-wacht-staff.mjs';

const mwynfaen = {
  id: 'person--haus-wolfshorn--hrolf-wolfshorn',
  seat: 'Mwynfaen',
  title: 'Lehenswart',
};

export function addReviewedAppointments(houses, people, tree) {
  const familyByPerson = new Map(tree.map(({ id, family }) => [id, family]));
  const appointed = new Set();

  function admit(house, id) {
    if (!people.has(id)) throw new Error(`Geprüfter Amtsinhaber fehlt: ${house.id}/${id}`);
    appointed.add(id);
    if (!house.candidates.some(candidate => candidate.id === id)) {
      house.candidates.push({ id, kind: 'service', family: familyByPerson.get(id) || '', detail: 'Belegtes Amt laut Besetzungsentwurf' });
    }
  }

  const county = houses.find(house => house.id === 'draig');
  if (!county?.places.some(place => place.name === mwynfaen.seat) || county.fiefContacts.some(contact => contact.seat === mwynfaen.seat)) {
    throw new Error('Quellenamt für Mwynfaen abgleichen.');
  }
  admit(county, mwynfaen.id);
  county.fiefContacts.push(mwynfaen);

  for (const [id, { assignments, removed = [] }] of Object.entries(reviewedStaff)) {
    const house = houses.find(entry => entry.id === id);
    const positions = locateOfficePosts(buildOfficePlans(house));
    for (const [key, holder] of Object.entries(assignments)) {
      const post = positions.get(key)?.post;
      if (!post || post.holder) throw new Error(`Vorbestand für ${id}/${key} abgleichen.`);
      admit(house, holder);
      const [area, slot] = key.split('/');
      house.staff.push({ area, slot, holder });
    }
    if (removed.length) {
      for (const key of removed) {
        const post = positions.get(key)?.post;
        if (!post?.removable || post.holder || Object.hasOwn(assignments, key)) {
          throw new Error(`Nur ein freier Zusatzposten kann entfallen: ${id}/${key}`);
        }
      }
      house.removedPosts = removed;
    }
    const projected = locateOfficePosts(buildOfficePlans(house));
    for (const [key, holder] of Object.entries(assignments)) {
      if (projected.get(key)?.post.holder !== holder) throw new Error(`Besetzung fehlt im Amtsplan: ${id}/${key}`);
    }
  }
  return appointed;
}
