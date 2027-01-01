// The phone's page (/phone). Import from here, never the files.
import { NavigatorPage, NavigatorView } from './Navigator.js';

/** The song map with playback controls; `Navigator.Page` connects it to the phone's server */
export const Navigator = Object.assign(NavigatorView, { Page: NavigatorPage });
