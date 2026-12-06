import { escapeHtml } from '../../DokumentenWerkstatt/js/document-schema.js';

export const CAERTHWYN_MODULE_ID = 'gestuet-caerthwyn';
export const CAERTHWYN_ASSETS = './assets/gestuet-caerthwyn';
export const CAERTHWYN_SIGN = `${CAERTHWYN_ASSETS}/icons/hofschild-v1.png`;
export const CAERTHWYN_PIN = `${CAERTHWYN_ASSETS}/icons/kartenpin-v1.png`;
export const CAERTHWYN_FAMILY_ID = 'haus-caerthwyn';
export const CAERTHWYN_TREE = `../Stammbäume/Stammbaum.html?family=${CAERTHWYN_FAMILY_ID}&mode=view`;
export const CAERTHWYN_LOCATION = 'Bannkreis Castell Rhewglyn';
export const CAERTHWYN_POSITION = 'Zwischen Castell Rhewglyn und Llysbryn';
const sceneVersions = { pflegestall: 2 };

export function paragraphs(values) {
  return values.map(value => `<p>${escapeHtml(value)}</p>`).join('');
}

export function caerthwynIllustration(key) {
  return {
    image: `${CAERTHWYN_ASSETS}/scenes/${key}-v${sceneVersions[key] ?? 1}.png`,
    imageWidth: 34,
    imageTall: true,
    imageFit: 'cover',
    imagePosition: 'center'
  };
}
