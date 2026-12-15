import { HOUSE_BRANWYDD_FAMILY as family } from '../../../Stammbäume/assets/js/data/house-branwydd-family.js';

export const BARBER_ID = 'branwydd-barbierstube';
export const BARBER_TITLE = 'Zum langen Kamm';
export const BARBER_HOUSE = '../Familien Häuser und Clans/kleinehaeuser.html?haus=' + family.document.id;
export const BARBER_TREE = '../Stammbäume/Stammbaum.html?family=' + family.document.id + '&mode=view';
export const BARBER_CREST = '../Stammbäume/' + family.document.emblem;
const assets = './assets/barbierstube-branwydd/';
export const BARBER_SIGN = assets + 'ladenschild-v1.webp';
export const serviceIcon = id => assets + 'services/' + id + '-v1.webp';
export const sceneImage = id => assets + 'scenes/' + id + '-v1.webp';
export const paragraphs = (...texts) => texts.map(text => '<p>' + text + '</p>').join('');
export const illustration = id => ({
  image: sceneImage(id), imageWidth: 34, imageTall: true, imageFit: 'cover', imagePosition: 'center'
});
