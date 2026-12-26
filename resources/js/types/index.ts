import type { PageProps } from '@inertiajs/core';

export type Role = 'customer' | 'admin' | 'staff';

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: Role;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface AuthPermissions {
    admin: {
        viewDashboard: boolean;
        manage: boolean;
    };
}

export interface SharedProps extends PageProps {
    name: string;
    status: string | null;
    auth: {
        user: User | null;
        permissions: AuthPermissions;
    };
}

export interface FlashProps {
    status?: string;
}
