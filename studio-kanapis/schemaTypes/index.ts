export { product, translation } from './product';
export { siteSettings, siteSettingsTranslation } from './siteSettings';
export { advisorFlow, advisorQuestion, advisorOption, advisorFlowTranslation } from './advisorFlow';

import { product, translation } from './product';
import { siteSettings, siteSettingsTranslation } from './siteSettings';
import { advisorFlow } from './advisorFlow';

export const schemaTypes = [product, translation, siteSettings, siteSettingsTranslation, advisorFlow];
