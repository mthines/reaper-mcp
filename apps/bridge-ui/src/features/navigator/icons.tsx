/** The transport's icons, drawn for a thumb: larger than the page's shared ones */
const icon = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true } as const;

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
