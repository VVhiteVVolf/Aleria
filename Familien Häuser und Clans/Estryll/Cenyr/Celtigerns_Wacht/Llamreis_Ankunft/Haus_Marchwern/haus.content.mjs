import { createLandfamilienHouseContent } from '../../../../../modules/house-content/gwynthor-landfamilien-content.mjs';
import { MARCHWERN_REPORT_PERSON } from '../../../../../../Stammbäume/assets/js/data/gwynthor-fleischsammler/marchwern-report-person.mjs';

export const HOUSE_CONTENT = createLandfamilienHouseContent('marchwern', {
  trade: 'Familiengestüt und Rosszucht', wealth: 'Wichtiger Pferdeversorger Gwynthors', headsTitle: 'Gestütsleitung und Aufzucht',
  overview: 'Das Marchwern-Gestüt ist ein wichtiger Zuchtbetrieb im östlichen Bannkreis von Gwynthor. Die Marchwern sind unmittelbare Vasallen des Hauses Wyrm. Für ihren Lehnsherrn züchten sie Reitpferde und reiten sie ein. Gwrgi Marchwern leitet den Betrieb mit Unterstützung seines Bruders Gwynog und seiner Frau Mared. Vierzehn lebende Angehörige gehören zum gemeinsamen Gestütshaushalt. Braunes Haar und grüne Augen prägen das Familienbild.\n\nZum Bestand gehören vielseitige Rhyfel, einige seltene reine Ceffyl und weitere geeignete Reitpferde. Verlässliche Bezugspersonen und feste Stallroutinen sind besonders für die anspruchsvollen Ceffyl wichtig. Die Familie lebt und arbeitet auf ihrem Gestüt bei Gwynthor.',
  history: 'Die Namen der älteren Gründer und der Generationen zwischen ihnen und der heutigen Familie sind nicht überliefert. Die näher bekannte Familie beginnt mit den Brüdern Gwrgi und Gwynog und führt über deren Kinder bis zu den kleinen Enkeln.\n\nGwrgi und Mared sind die Eltern Ffraids, Rhuns, Eluneds und Rhunedds. Ffraid wurde 1740 mit fünfundzwanzig Jahren Opfer des Fleischsammlers. Ihre lebenden Geschwister tragen ihre bisherigen Aufgaben weiter. Rhun und seine Frau Gwenlliw haben die Söhne Gwyndaf und Euron. Gwynog und Cynwen sind die Eltern Cynogs, Dwynwens, Eilfyws und Llywelas. Die Herkunftsfamilien der angeheirateten Frauen sind nicht benannt. Die Familie lebt und arbeitet im von der ungelösten Mordserie betroffenen Umland.',
  values: 'Die Marchwern schätzen ruhigen, verlässlichen Umgang mit ihren Pferden. Pflege, Aufzucht und Vorbereitung gehören zusammen. Die tägliche Fürsorge soll weder wegen einer eiligen Lieferung noch wegen eines besonders wertvollen Tiers bei den übrigen Pferden vernachlässigt werden.',
  household: 'Gwrgi koordiniert den Gesamtbetrieb, Mared Zucht und feste Stallroutinen, Gwynog Aufzucht und Stallarbeit. Rhun und Cynog helfen als Bereiter. Eluned arbeitet in der Aufzucht, Rhunedd und Dwynwen bei Pflege und Fütterung. Cynwen hält Futtervorräte und Hofhaushalt zusammen, Gwenlliw unterstützt Pferdepflege und Hausarbeit. Eilfyw und Llywela übernehmen altersgemäße Handgriffe. Die kleinen Kinder Gwyndaf und Euron haben keine Arbeitspflichten.',
  holdings: 'Die Lebensgrundlage ist das bestehende Marchwern-Gestüt bei Gwynthor. Die Familie zieht Reitpferde für Haus Wyrm auf und bildet sie aus. Exakte Bestandszahlen, Weideflächen und weitere Güter sind nicht festgelegt.',
  relations: 'Haus Wyrm ist der unmittelbare Lehnsherr der Marchwern. Das Gestüt versorgt auch Gwynthor mit guten Reitpferden.',
  tradeDescription: 'Die Familie betreibt die Rosszuchtsiedlung als bürgerlichen Familienbetrieb. Pflege, Bereitung und Zucht sind gemeinsame Aufgaben.',
  succession: 'Gwrgi führt das Gestüt; Mared und Gwynog tragen wesentliche Arbeitsbereiche. Eine förmliche Nachfolge ist nicht festgelegt.',
  relatedRecords: [{ title: 'Ceffyl', text: 'Seltene, anspruchsvolle Reitpferde mit enger Bindung an einen Reiter.', link: '../Bestiarium/tiere/pferde/ceffyl/' }, { title: 'Rhyfel', text: 'Vielseitige und verlässliche Reitpferde Cenyrs.', link: '../Bestiarium/tiere/pferde/rhyfel/' }],
  trivia: ['Vierzehn lebende Angehörige gehören zum Gestüt.', 'Die Marchwern sind unmittelbare Vasallen des Hauses Wyrm.', 'Seltene Ceffyl benötigen besonders verlässliche Bezugspersonen.']
}, {
  additionalPersons: [MARCHWERN_REPORT_PERSON], sourceRevision: 4,
  // Frühere Standardbio, ihre reine Lehnsherrkorrektur und die lokale Fassung der Revision 3.
  previousDefaultFingerprints: ['6115:e9ddf66f:db4493c1', '6114:a6a3c2f5:dac6ff93', '6261:f6a590df:672c6add'],
  contentVersion: '20261228-marchwern-v4'
});
