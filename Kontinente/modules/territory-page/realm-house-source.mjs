// Static builders only. The browser receives the selected crests and links.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { createFamilyViewLink } from '../../../Stammbäume/assets/js/services/family-links.js';

const context = { window: {} };
const registry = new URL('../../../Familien Häuser und Clans/haeuser.registry.js', import.meta.url);
vm.runInNewContext(readFileSync(registry, 'utf8'), context);
const houses = context.window.HaeuserRegistry;

export function realmHouse({ id, name, minor }) {
  const document = getRegisteredFamily(id)?.family.document;
  if (!document?.emblem) throw new Error(`Kein Familienwappen für ${id}`);
  const href = houses.byId(id)?.status === 'active'
    ? encodeURI('/Familien Häuser und Clans/') + houses.linkFor(id)
    : '/Stammbäume/' + createFamilyViewLink(id);
  return { id, name: name || document.title, minor, imageSrc: '/Stammbäume/' + document.emblem, href };
}
