import { replaceSourceManagedFieldValues } from '../source-family-field-upgrade.js';

const chronologyRevision = 8;
const revisedYears = {
  'haus-mur': {
    births: {
      'planung-mur-tarians-aeltere-tochter': '1715',
      'planung-mur-tarians-zweiter-sohn': '1718',
      'planung-mur-tarians-juengere-tochter': '1720',
      'rhydwyn-mur': '1717?',
      'tarian-mur': '1688?',
      'gwaywddur-mur': '1662?',
    },
    starts: {
      'heirat-tarian-mur': '1715',
      'heirat-gwaywddur-mur': '1688',
    },
  },
  'haus-gofal': {
    births: {
      'planung-gofal-eluneds-bruder': '1722',
      'planung-gofal-neffe-aus-der-schreiberlinie': '1720',
      'planung-gofal-eluneds-aeltere-schwester': '1717',
      'planung-gofal-eluneds-aelterer-bruder': '1719',
      'planung-gofal-aelterer-neffe-aus-der-schreiberlinie': '1715',
      'eluned-gofal': '1720?',
      'mared-gofal': '1691?',
      'planung-gofal-juengerer-schreibervetter': '1687',
      'planung-gofal-mareds-vater': '1665',
      'planung-gofal-luneds-vater': '1639',
    },
    starts: {
      'heirat-mared-gofal': '1717',
      'heirat-planung-gofal-juengerer-schreibervetter': '1715',
      'heirat-planung-gofal-mareds-vater': '1691',
      'heirat-planung-gofal-luneds-vater': '1665',
    },
  },
  'haus-caws': {
    births: {
      'planung-caws-zweite-tochter-auf-dem-hof': '1723',
      'planung-caws-bedwyrs-aelteste-tochter': '1716',
      'planung-caws-bedwyrs-sohn': '1718',
      'planung-caws-morys-aelteste-tochter': '1719',
      'planung-caws-morys-aelterer-sohn': '1721',
      'eirwyn-caws': '1719?',
      'bedwyr-caws': '1690?',
      'morys-caws': '1693?',
      'goronvy-caws': '1664?',
      'planung-caws-goronvys-vater': '1638',
      'planung-caws-alter-hofhalter': '1612',
    },
    starts: {
      'heirat-morys-caws': '1719',
      'heirat-bedwyr-caws': '1716',
      'heirat-goronvy-caws': '1690',
      'heirat-planung-caws-goronvys-vater': '1664',
      'heirat-planung-caws-alter-hofhalter': '1638',
    },
  },
  'haus-penwaig': {
    births: {
      'planung-penwaig-aelteres-kind-von-mererid': '1722',
      'planung-penwaig-erste-enkelin-von-einion': '1721',
      'planung-penwaig-mererids-aelteste-tochter': '1719',
      'planung-penwaig-mererids-aeltester-sohn': '1721',
      'planung-penwaig-rhydens-aeltester-sohn': '1719',
      'mererid-penwaig': '1693?',
      'planung-penwaig-erster-sohn-von-einion': '1693',
      'bledri-penwaig': '1667?',
      'einion-penwaig': '1667?',
    },
    starts: {
      'heirat-planung-penwaig-erster-sohn-von-einion': '1719',
      'heirat-mererid-penwaig': '1719',
      'heirat-bledri-penwaig': '1693',
      'heirat-einion-penwaig': '1693',
    },
  },
  'haus-macrell': {
    births: {
      'planung-macrell-nerys-bruder': '1719',
      'planung-macrell-nerys-schwester': '1722',
      'planung-macrell-waise-des-vetters': '1718',
      'planung-macrell-nerys-aelterer-bruder': '1715',
      'planung-macrell-nerys-mittlere-schwester': '1717',
      'planung-macrell-aeltere-waise-des-vetters': '1716',
      'nerys-macrell': '1716?',
      'madoc-macrell': '1687?',
      'morcant-macrell': '1661?',
      'planung-macrell-madocs-gefallener-vetter': '1690',
      'planung-macrell-morcants-gefallener-bruder': '1664',
      'planung-macrell-morcants-vater': '1635',
    },
    starts: {
      'heirat-planung-macrell-madocs-gefallener-vetter': '1716',
      'heirat-madoc-macrell': '1715',
      'heirat-planung-macrell-morcants-gefallener-bruder': '1690',
      'heirat-morcant-macrell': '1687',
      'heirat-planung-macrell-morcants-vater': '1661',
      'heirat-planung-macrell-vorfahr-der-kapitaenslinie': '1635',
    },
  },
  'haus-hwylbren': {
    births: {
      'planung-hwylbren-kind-des-aelteren-werkstattvetters': '1723',
      'planung-hwylbren-heulwens-erster-bruder': '1715',
      'planung-hwylbren-heulwens-zweiter-bruder': '1717',
      'planung-hwylbren-erste-aeltere-tochter-des-werkstattvetters': '1718',
      'planung-hwylbren-zweite-aeltere-tochter-des-werkstattvetters': '1720',
      'heulwen-hwylbren': '1719?',
      'planung-hwylbren-aelterer-vetter-aus-der-werkstatt': '1692',
      'gwrgan-hwylbren': '1689?',
      'planung-hwylbren-morfudds-bruder': '1666',
      'morfudd-hwylbren': '1663?',
      'planung-hwylbren-morfudds-vater': '1637',
    },
    starts: {
      'heirat-planung-hwylbren-aelterer-vetter-aus-der-werkstatt': '1718',
      'heirat-gwrgan-hwylbren': '1715',
      'heirat-planung-hwylbren-morfudds-bruder': '1692',
      'heirat-morfudd-hwylbren': '1689',
      'heirat-planung-hwylbren-morfudds-vater': '1663',
    },
  },
};

export function withCeltigernsWachtAgeRevision(family) {
  const { births, starts } = revisedYears[family.document.id];
  return {
    ...family,
    persons: family.persons.map(person => births[person.id]
      ? replaceSourceManagedFieldValues(person, { birth: births[person.id] }, chronologyRevision)
      : person),
    partnerships: family.partnerships.map(partnership => starts[partnership.id]
      ? replaceSourceManagedFieldValues(partnership, { start: starts[partnership.id] }, chronologyRevision)
      : partnership),
    extensions: { ...family.extensions, sourceRevision: chronologyRevision }
  };
}
