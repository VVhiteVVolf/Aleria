import { patrons } from './patrons.js';

export const boundSchools = [
  { id: 'celestial', name: 'Celestiale Magie' },
  { id: 'infernal', name: 'Infernale Magie' }
].map(school => ({
  ...school,
  sections: [
    { id: 'basis', name: 'Basis', subtitle: school.name },
    ...patrons.filter(patron => patron.path === school.id)
      .map(({ id, name, domain }) => ({ id, name, subtitle: domain }))
  ]
}));
