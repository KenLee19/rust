import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import {
    ArrowRightIcon,
    CalendarIcon,
    CardIcon,
    ChartIcon,
    CourtIcon,
    UserIcon,
    VenueIcon,
    WrenchIcon,
} from '../../components/icons';
import { AdminLayout } from '../../layouts/AdminLayout';
import { firstName, formatRole } from '../../lib/utils';
import type { SharedProps } from '../../types';

const ROADMAP = [
    { phase: 'Phase 3', title: 'Booking engine', detail: 'Availability calendar, slots, holds, and history.' },
    { phase: 'Phase 4', title: 'Payments', detail: 'Down payments, gateway adapter, and verified webhooks.' },
    { phase: 'Phase 5', title: 'Admin & reports', detail: 'Management screens, dashboards, and revenue reports.' },
];

interface DashboardProps {
    venue_count?: number;
    court_count?: number;
    customer_count?: number;
    closure_count?: number;
}

export default function Dashboard({
    venue_count: venueCount,
    court_count: courtCount,
    customer_count: customerCount,
    closure_count: closureCount,
}: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const canManage = auth.permissions.admin.manage;

    if (!user) {
        return null;
    }

    const stats = [
        { label: 'Bookings today', icon: CalendarIcon, value: null as number | null, note: 'Awaiting booking engine' },
        { label: 'Pending payments', icon: CardIcon, value: null as number | null, note: 'Awaiting payment module' },
        { label: 'Active courts', icon: CourtIcon, value: courtCount ?? null, note: 'Courts ready for booking' },
        { label: 'Registered customers', icon: UserIcon, value: customerCount ?? null, note: 'Customer accounts' },
        { label: 'Venues', icon: VenueIcon, value: venueCount ?? null, note: 'Club locations' },
        {
            label: 'Upcoming closures',
            icon: WrenchIcon,
            value: closureCount ?? null,
            note: 'Maintenance windows ahead',
        },
    ];

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Admin console</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Welcome, {firstName(user.name)}.
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Your operational overview for PadelCourt. Venue and court data are live; booking and payment
                            modules arrive in later phases.
                        </p>
                    </div>
                    <Badge tone={user.role === 'admin' ? 'amber' : 'sky'}>{formatRole(user.role)}</Badge>
                </header>

                {!canManage && (
                    <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                        <p>
                            You are signed in with staff access. You can review daily operations, while venue, pricing,
                            payment, and role settings stay restricted to administrators.
                        </p>
                    </div>
                )}

                <section aria-label="Operational summary">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {stats.map((stat) => (
                            <article
                                key={stat.label}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                        <stat.icon className="h-4.5 w-4.5" />
                                    </span>
                                </div>
                                <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
                                    {stat.value ?? '—'}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-950">
                                    Venue &amp; court tools
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">Phase 2 modules are live.</p>
                            </div>
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                <ChartIcon className="h-5 w-5" />
                            </span>
                        </div>

                        <ul className="mt-5 space-y-3 text-sm">
                            <ToolLink label="Manage venues" href="/admin/venues" />
                            <ToolLink label="Manage courts and photos" href="/admin/courts" />
                            <ToolLink label="Facilities" href="/admin/facilities" />
                            <ToolLink label="Pricing rules" href="/admin/pricing-rules" />
                            <ToolLink label="Operating hours" href="/admin/operating-hours" />
                            <ToolLink label="Closures &amp; maintenance" href="/admin/court-closures" />
                        </ul>

                        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href="/profile"
                                className="text-sm font-semibold text-brand-700 transition hover:text-brand-800"
                            >
                                View profile
                            </Link>
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
                            >
                                Customer dashboard
                                <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">What is coming next</h2>
                        <p className="mt-1 text-sm text-slate-500">Modules planned for the admin workspace.</p>

                        <ol className="mt-5 space-y-4">
                            {ROADMAP.map((item) => (
                                <li key={item.phase} className="flex gap-4">
                                    <span className="mt-0.5 inline-flex h-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                                        {item.phase}
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.detail}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}

function ToolLink({ label, href }: { label: string; href: string }) {
    return (
        <li>
            <Link
                href={href}
                className="inline-flex items-center gap-2 rounded-xl px-2 py-1 font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
                {label}
                <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            </Link>
        </li>
    );
}
