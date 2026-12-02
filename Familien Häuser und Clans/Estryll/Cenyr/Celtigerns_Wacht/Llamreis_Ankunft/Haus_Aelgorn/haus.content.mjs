import { createDraigGardeHouseContent } from '../../../../../modules/house-content/draig-garde-house-content.mjs';
import { WARRIOR_FAMILY_REVISION } from '../../../../../../Stammbäume/assets/js/data/gwynthor-warrior-families/family-expansion.js';

export const HOUSE_CONTENT = {
  ...createDraigGardeHouseContent('aelgorn'),
  contentVersion: '20261202-aelgorn-portraits-v1',
  biographySourceRevision: WARRIOR_FAMILY_REVISION
};
