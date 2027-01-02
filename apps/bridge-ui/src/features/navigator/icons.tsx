/** The transport's icons, drawn for a thumb: larger than the page's shared ones */
const icon = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true } as const;

export const MicIcon = () => (
  <svg {...icon} width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="9" y="2" width="6" height="13" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6" />
  </svg>
);

export const PlayIcon = () => <svg {...icon} width="30" height="30"><path d="M7 4.5v15l12.5-7.5z" /></svg>;
export const PauseIcon = () => <svg {...icon} width="30" height="30"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" /></svg>;

/** One bar on, or back */
export const StepIcon = ({ back = false }: { back?: boolean }) => (
  <svg {...icon} width="24" height="24" transform={back ? 'scale(-1 1)' : undefined}>
    <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** On to the next marker, or back */
export const MarkIcon = ({ back = false }: { back?: boolean }) => (
  <svg {...icon} width="24" height="24" transform={back ? 'scale(-1 1)' : undefined}>
    <path d="M5 5.5v13l10-6.5zM16.5 5.5H19v13h-2.5z" />
  </svg>
);

export const RepeatIcon = () => (
  <svg {...icon} width="18" height="18">
    <path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A magnifier with a minus, or a plus when it goes closer */
export const ZoomIcon = ({ closer = false }: { closer?: boolean }) => (
  <svg {...icon} width="20" height="20">
    <path d={`M15.5 15.5L21 21M7.5 10.5h6${closer ? 'M10.5 7.5v6' : ''}M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const line = { ...icon, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** A part between its two ends */
export const LoopSectionIcon = () => <svg {...line} width="20" height="20"><path d="M7 4H4v16h3M17 4h3v16h-3M9 12h6" /></svg>;
/** From an end on, or up to one */
export const LoopEdgeIcon = ({ edge }: { edge: 'start' | 'end' }) => (
  <svg {...line} width="20" height="20"><path d={edge === 'start' ? 'M7 4H4v16h3M9 12h11M16 8l4 4-4 4' : 'M17 4h3v16h-3M4 12h11M11 8l4 4-4 4'} /></svg>
);
/** Sliders: more settings */
export const OptionsIcon = () => <svg {...line} width="20" height="20"><path d="M4 8h8M18 8h2M4 16h2M12 16h8M12 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0" /></svg>;
export const ClearIcon = () => <svg {...line} width="20" height="20"><path d="M6 6l12 12M18 6L6 18" /></svg>;

export const ComputerIcon = () => <svg {...line} width="18" height="18"><path d="M5.5 5h13A1.5 1.5 0 0 1 20 6.5V16H4V6.5A1.5 1.5 0 0 1 5.5 5zM2 19.5h20" /></svg>;
/** A marker, as REAPER's ruler draws it */
export const FlagIcon = () => <svg {...icon} width="12" height="12"><path d="M4 2h16l-4.5 6 4.5 6H7v8H4z" /></svg>;
