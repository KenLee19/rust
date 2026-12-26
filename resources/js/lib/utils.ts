import type { Role } from '../types';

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
