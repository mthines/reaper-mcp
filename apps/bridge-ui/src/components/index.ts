// The shared UI: no bridge knowledge, used across the app and every feature. Import from here, never the files.
import { Combobox as ComboboxRoot, GroupedCombobox } from './Combobox.js';
import { DrawerBody, DrawerRoot } from './Drawer.js';
import { CheckIcon, ChevronIcon, CloseIcon, CopyIcon, ExpandIcon, ExternalIcon, FocusIcon, GearIcon, GitHubIcon, MenuIcon, PhoneIcon, SearchIcon, ShareIcon, SparkIcon, WholeIcon } from './icons.js';

/** A listbox picker; `Combobox.Grouped` lists actions and choices in headed groups */
export const Combobox = Object.assign(ComboboxRoot, { Grouped: GroupedCombobox });

/** A side panel: `<Drawer label title onClose><Drawer.Body>…` */
export const Drawer = Object.assign(DrawerRoot, { Body: DrawerBody });

/** The page's icons: `<Icon.Gear />` */
export const Icon = { GitHub: GitHubIcon, Gear: GearIcon, Close: CloseIcon, Menu: MenuIcon, Phone: PhoneIcon, Search: SearchIcon, Spark: SparkIcon, Chevron: ChevronIcon, Share: ShareIcon, External: ExternalIcon, Expand: ExpandIcon, Focus: FocusIcon, Whole: WholeIcon, Copy: CopyIcon, Check: CheckIcon };

export { InstallBanner } from './InstallBanner.js';
export type { ComboboxOption } from './combobox-logic.js';
export type { GroupedComboboxItem } from './Combobox.js';
export { Logo, LogoMark } from './Logo.js';
export { Mark } from './Mark.js';
export { Markdown } from './Markdown.js';
export type { GalleryItem, MarkdownDoc } from './Markdown.js';
export { Notice } from './Notice.js';
export { SiteFooter } from './SiteFooter.js';
export { ResizeHandle, useDrawerWidth } from './ResizeHandle.js';
export { Toggle } from './Toggle.js';
export { HoverTip } from './HoverTip.js';
export { IconButton } from './IconButton.js';
export { JOB_TOAST_THEME, JobFailure, jobToast, lastStep, Swap } from './JobToast.js';
