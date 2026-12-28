import type { CourtStatus, Role } from '../types';

export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(' ');
}

const ROLE_LABELS: Record<Role, string> = {
    customer: 'Customer',
    admin: 'Administrator',
    staff: 'Court staff',
};

export function formatRole(role: Role): string {
    return ROLE_LABELS[role];
}

const STATUS_LABELS: Record<CourtStatus, string> = {
    active: 'Active',
    inactive: 'Inactive',
    maintenance: 'Maintenance',
};

export function formatCourtStatus(status: CourtStatus): string {
    return STATUS_LABELS[status];
}

export function statusTone(status: CourtStatus): 'brand' | 'slate' | 'amber' {
    if (status === 'active') {
        return 'brand';
    }

    return status === 'maintenance' ? 'amber' : 'slate';
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function minutesToTimeInput(minutes: number): string {
    const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
    const mins = String(minutes % 60).padStart(2, '0');

    return `${hours}:${mins}`;
}

export function timeInputToMinutes(value: string): number {
    const [hours, minutes] = value.split(':');

    return Number(hours) * 60 + Number(minutes);
}

export const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function dayLabel(day: number | null): string {
    if (day === null) {
        return 'Any day';
    }

    return DAY_LABELS[day] ?? `Day ${day}`;
}

export function formatDateTime(value: string): string {
    return new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatDateTimeInTimeZone(value: string, timeZone: string): string {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            timeZone,
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(value));
    } catch {
        return formatDateTime(value);
    }
}

export function formatTimeInTimeZone(value: string, timeZone: string): string {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            timeZone,
            timeStyle: 'short',
        }).format(new Date(value));
    } catch {
        return new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }
}

export function todayInTimeZone(timeZone: string): string {
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(new Date());

        const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;

        return `${part('year') ?? '1970'}-${part('month') ?? '01'}-${part('day') ?? '01'}`;
    } catch {
        return new Date().toISOString().slice(0, 10);
    }
}

export function toDatetimeLocal(value: string): string {
    const date = new Date(value);

    const pad = (part: number) => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toDateInput(value: string): string {
    return value.slice(0, 10);
}

export function firstName(name: string): string {
    return name.trim().split(/\s+/)[0] ?? name;
}

export function initials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}
