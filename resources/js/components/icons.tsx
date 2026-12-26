import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function IconBase({ children, ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

export function HomeIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5.5 9.5V21h13V9.5" />
            <path d="M9.5 21v-6h5v6" />
        </IconBase>
    );
}

export function UserIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </IconBase>
    );
}

export function CalendarIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="3.5" y="5" width="17" height="16" rx="3" />
            <path d="M8 3v4M16 3v4M3.5 10h17" />
        </IconBase>
    );
}

export function ShieldIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 3 4.5 6v5.5c0 4.5 3.1 8 7.5 9.5 4.4-1.5 7.5-5 7.5-9.5V6L12 3Z" />
            <path d="m9 12 2.2 2.2L15.5 10" />
        </IconBase>
    );
}

export function LogOutIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" />
            <path d="M10 8l-4 4 4 4M6 12h9" />
        </IconBase>
    );
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </IconBase>
    );
}

export function CourtIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <path d="M12 4v16M3 12h18M7 4v16M17 4v16" />
        </IconBase>
    );
}

export function CardIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="M3 10h18M7 15h3" />
        </IconBase>
    );
}

export function ChartIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </IconBase>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
        </IconBase>
    );
}

export function SettingsIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
        </IconBase>
    );
}

export function UsersIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
            <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5" />
        </IconBase>
    );
}

export function TagIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m20 13-7 7L4 11V4h7l9 9Z" />
            <circle cx="8" cy="8" r="1.2" />
        </IconBase>
    );
}

export function VenueIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
            <circle cx="12" cy="10" r="2.5" />
        </IconBase>
    );
}

export function FacilityIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M4 6h16M4 12h10M4 18h7" />
            <path d="m17 15 2 2 3.5-3.5" />
        </IconBase>
    );
}

export function WrenchIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M14.5 6.5a4.5 4.5 0 0 0-6 6L3 18l3 3 5.5-5.5a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.5-3.5Z" />
        </IconBase>
    );
}
