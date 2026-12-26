import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Badge } from '../components/Badge';
import { Brand } from '../components/Brand';
import { FlashMessages } from '../components/FlashMessages';
import {
    CalendarIcon,
    CardIcon,
    ChartIcon,
    ClockIcon,
    CourtIcon,
    FacilityIcon,
    HomeIcon,
    LogOutIcon,
    SettingsIcon,
    TagIcon,
    UsersIcon,
    VenueIcon,
    WrenchIcon,
} from '../components/icons';
import { buttonClasses } from '../components/ui/Button';
import { cn, formatRole, initials } from '../lib/utils';
import type { SharedProps } from '../types';

interface AdminNavItem {
    label: string;
    icon: typeof HomeIcon;
    href?: string;
    soon?: boolean;
    adminOnly?: boolean;
}

interface AdminNavSection {
    title: string;
    items: AdminNavItem[];
}

const SECTIONS: AdminNavSection[] = [
    {
        title: 'Overview',
        items: [{ label: 'Dashboard', icon: HomeIcon, href: '/admin' }],
    },
    {
        title: 'Operations',
        items: [
            { label: 'Bookings', icon: CalendarIcon, soon: true },
            { label: 'Calendar', icon: CourtIcon, soon: true },
            { label: 'Payments', icon: CardIcon, soon: true },
        ],
    },
    {
        title: 'Venue',
        items: [
            { label: 'Venues', icon: VenueIcon, href: '/admin/venues' },
            { label: 'Courts', icon: CourtIcon, href: '/admin/courts' },
            { label: 'Facilities', icon: FacilityIcon, href: '/admin/facilities' },
            { label: 'Pricing', icon: TagIcon, href: '/admin/pricing-rules' },
            { label: 'Operating hours', icon: ClockIcon, href: '/admin/operating-hours' },
            { label: 'Closures', icon: WrenchIcon, href: '/admin/court-closures' },
        ],
    },
    {
        title: 'Business',
        items: [
            { label: 'Customers', icon: UsersIcon, soon: true },
            { label: 'Reports', icon: ChartIcon, soon: true },
            { label: 'Settings', icon: SettingsIcon, soon: true, adminOnly: true },
        ],
    },
];

export function AdminLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedProps>();
    const { auth } = page.props;
    const user = auth.user;
    const canManage = auth.permissions.admin.manage;

    if (!user) {
        return null;
    }

    const canAccess = auth.permissions.admin.viewDashboard;

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 lg:flex">
            <aside className="hidden w-72 shrink-0 bg-slate-950 text-slate-300 lg:flex lg:flex-col">
                <div className="flex h-16 items-center border-b border-white/10 px-6">
                    <Link href="/admin" aria-label="PadelCourt admin home">
                        <Brand alwaysShowText tone="light" />
                    </Link>
                </div>

                <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6" aria-label="Admin navigation">
                    {SECTIONS.map((section) => {
                        const items = section.items.filter((item) => !item.adminOnly || canManage);

                        if (items.length === 0) {
                            return null;
                        }

                        return (
                            <div key={section.title}>
                                <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    {section.title}
                                </p>
                                <div className="space-y-1">
                                    {items.map((item) => {
                                        const isActive =
                                            item.href !== undefined && page.url.split('?')[0] === item.href;

                                        if (item.href) {
                                            return (
                                                <Link
                                                    key={item.label}
                                                    href={item.href}
                                                    className={cn(
                                                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                                        isActive
                                                            ? 'bg-brand-500/15 text-white ring-1 ring-brand-400/30'
                                                            : 'text-slate-300 hover:bg-white/5 hover:text-white',
                                                    )}
                                                >
                                                    <item.icon
                                                        className={cn(
                                                            'h-5 w-5',
                                                            isActive ? 'text-accent-400' : 'text-slate-500',
                                                        )}
                                                    />
                                                    {item.label}
                                                </Link>
                                            );
                                        }

                                        return (
                                            <span
                                                key={item.label}
                                                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500"
                                                title="Coming in a later phase"
                                            >
                                                <item.icon className="h-5 w-5 text-slate-600" />
                                                {item.label}
                                                <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                                                    Soon
                                                </span>
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </nav>

                <div className="border-t border-white/10 p-4">
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-sm font-bold text-accent-400">
                            {initials(user.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                            <p className="truncate text-xs text-slate-400">{formatRole(user.role)}</p>
                        </div>
                        <Badge tone={user.role === 'admin' ? 'amber' : 'sky'}>
                            {user.role === 'admin' ? 'Admin' : 'Staff'}
                        </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Link
                            href="/dashboard"
                            className={buttonClasses(
                                'ghost',
                                'sm',
                                'justify-center text-slate-300 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            Customer view
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className={buttonClasses(
                                'ghost',
                                'sm',
                                'justify-center text-slate-300 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            <LogOutIcon className="h-4 w-4" />
                            Sign out
                        </Link>
                    </div>
                </div>
            </aside>

            <div className="flex min-h-screen flex-1 flex-col">
                <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:hidden">
                    <Link href="/admin" aria-label="PadelCourt admin home">
                        <Brand alwaysShowText />
                    </Link>
                    <div className="flex items-center gap-2">
                        <Link href="/dashboard" className={buttonClasses('ghost', 'sm')}>
                            Customer view
                        </Link>
                        <Link href="/logout" method="post" as="button" className={buttonClasses('ghost', 'sm')}>
                            <LogOutIcon className="h-4 w-4" />
                        </Link>
                    </div>
                </header>

                {!canAccess && (
                    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 sm:px-6 lg:hidden">
                        Your account does not have admin console access.
                    </div>
                )}

                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
                    <div className="mx-auto w-full max-w-6xl">
                        <FlashMessages />
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
