const Icon = ({ children, size = 18, className = "", ...props }) => (
    <svg
        aria-hidden="true"
        className={className}
        fill="none"
        height={size}
        viewBox="0 0 24 24"
        width={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        {...props}
    >
        {children}
    </svg>
);

export const ArrowRightIcon = (props) => (
    <Icon {...props}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
);

export const TerminalIcon = (props) => (
    <Icon {...props}><path d="m7 8 4 4-4 4M13 16h4" /><rect x="3" y="4" width="18" height="16" rx="2" /></Icon>
);

export const MenuIcon = (props) => (
    <Icon {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Icon>
);

export const CloseIcon = (props) => (
    <Icon {...props}><path d="m6 6 12 12M18 6 6 18" /></Icon>
);

export const CheckIcon = (props) => (
    <Icon {...props}><path d="m5 12 4 4L19 6" /></Icon>
);

export const PlayIcon = (props) => (
    <Icon {...props}><path d="m8 5 11 7-11 7V5Z" /></Icon>
);

export const SendIcon = (props) => (
    <Icon {...props}><path d="m22 2-7 20-4-9-9-4 20-7Z" /><path d="M22 2 11 13" /></Icon>
);

export const SparklesIcon = (props) => (
    <Icon {...props}>
        <path d="m10 4 2.2 6.8L19 13l-6.8 2.2L10 22l-2.2-6.8L1 13l6.8-2.2Z" />
        <path d="M19 2v6m-3-3h6" />
    </Icon>
);

export const TrophyIcon = (props) => (
    <Icon {...props}><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" /></Icon>
);

export const DashboardIcon = (props) => (
    <Icon {...props}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></Icon>
);

export const CodeIcon = (props) => (
    <Icon {...props}><path d="m8 9-3 3 3 3M16 9l3 3-3 3M14 5l-4 14" /></Icon>
);

export const UsersIcon = (props) => (
    <Icon {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></Icon>
);

export const PlusIcon = (props) => (
    <Icon {...props}><path d="M12 5v14M5 12h14" /></Icon>
);

export const TrashIcon = (props) => (
    <Icon {...props}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></Icon>
);

export const EditIcon = (props) => (
    <Icon {...props}><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></Icon>
);

export const LogOutIcon = (props) => (
    <Icon {...props}><path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></Icon>
);

export const AlertIcon = (props) => (
    <Icon {...props}><path d="M10.3 2.9 1.8 17a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 2.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01" /></Icon>
);

export const RefreshIcon = (props) => (
    <Icon {...props}><path d="M20 6v5h-5M4 18v-5h5" /><path d="M18.5 9a7 7 0 0 0-12-2L4 11M5.5 15a7 7 0 0 0 12 2l2.5-4" /></Icon>
);

export const UserIcon = (props) => (
    <Icon {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>
);

export const ChevronIcon = (props) => (
    <Icon {...props}><path d="m9 18 6-6-6-6" /></Icon>
);
