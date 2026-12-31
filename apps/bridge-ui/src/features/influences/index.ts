// The Influences view (preview, flag `influence-styles`): your influences and the built-in ones, adding your
// own and contributing them. Import from here, never the files.
import { InfluenceDetails } from './InfluenceDetails.js';
import { InfluencesView } from './InfluencesView.js';

/** The Influences view; its drawer is `Influences.Details` */
export const Influences = Object.assign(InfluencesView, { Details: InfluenceDetails });

export { listInfluences, type BuiltInProfile, type Influence, type InfluenceRecord } from './influences.js';
export { useInfluences, type InfluenceFeed } from './useInfluences.js';
