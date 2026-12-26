import type { PageProps } from '@inertiajs/core';

export type Role = 'customer' | 'admin' | 'staff';

export type CourtStatus = 'active' | 'inactive' | 'maintenance';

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

export interface Venue {
    id: number;
    name: string;
    slug: string;
    address: string;
    description: string | null;
    phone: string | null;
    timezone: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    courts_count?: number | null;
}

export interface CourtImage {
    id: number;
    court_id: number;
    image_path: string;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export interface Facility {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
    courts_count?: number | null;
}

export interface Court {
    id: number;
    venue_id: number;
    name: string;
    code: string;
    description: string | null;
    hourly_price: number;
    status: CourtStatus;
    created_at: string;
    updated_at: string;
    venue?: Venue | null;
    images?: CourtImage[];
    facilities?: Facility[];
}

export interface OperatingHour {
    id: number;
    venue_id: number;
    day_of_week: number;
    opens_minutes: number;
    closes_minutes: number;
    is_closed: boolean;
    created_at: string;
    updated_at: string;
    venue?: Venue | null;
}

export interface CourtClosure {
    id: number;
    court_id: number;
    reason: string;
    starts_at: string;
    ends_at: string;
    created_by: number | null;
    created_at: string;
    updated_at: string;
    court?: Court | null;
}

export interface PricingRule {
    id: number;
    court_id: number | null;
    day_of_week: number | null;
    starts_minutes: number | null;
    closes_minutes: number | null;
    price_per_hour: number;
    effective_from: string;
    effective_until: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    court?: Court | null;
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
