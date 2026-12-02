import { readFirebaseRuntimeOptions } from '../firebase-platform/firebase-config.js';

const loadFirestore = () => import('https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js');

export function createAlmanachCharacterRepository(firebaseClient) {
  let defaultClient;

  async function database() {
    if (!firebaseClient && readFirebaseRuntimeOptions().enabled) {
      defaultClient ||= import('../firebase-platform/firebase-client.js')
        .then(({ createFirebaseClient }) => createFirebaseClient());
    }
    const client = firebaseClient || await defaultClient;
    const services = await client?.initialize();
    if (!services?.almanachDb) throw new Error('Die Almanach-Datenbank ist in dieser Umgebung nicht verfügbar.');
    return services.almanachDb;
  }

  async function loadCharacters() {
    const almanachDb = await database();
    const { collection, getDocs, orderBy, query } = await loadFirestore();
    const snapshot = await getDocs(query(collection(almanachDb, 'characters'), orderBy('name', 'asc')));
    return snapshot.docs.map(item => Object.freeze({ id: item.id, ...item.data() }));
  }

  async function linkWorldPersonId(characterId, worldPersonId) {
    const safeCharacterId = String(characterId || '').trim();
    const safeWorldPersonId = String(worldPersonId || '').trim();
    if (!safeCharacterId || !safeWorldPersonId) {
      throw new Error('Charakter und Personen-ID werden für die Verknüpfung benötigt.');
    }
    const almanachDb = await database();
    const { doc, updateDoc } = await loadFirestore();
    await updateDoc(doc(almanachDb, 'characters', safeCharacterId), {
      'identity.worldPersonId': safeWorldPersonId,
      'genealogy.worldPersonId': safeWorldPersonId,
      updatedAt: new Date().toISOString()
    });
  }

  return Object.freeze({ loadCharacters, linkWorldPersonId });
}
