import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import { ArrowRightIcon, CalendarIcon, CardIcon, ChartIcon, CourtIcon, UserIcon } from '../../components/icons';
import { AdminLayout } from '../../layouts/AdminLayout';
import { firstName, formatRole } from '../../lib/utils';
import type { SharedProps } from '../../types';

const STATS = [
    { label: 'Bookings today', icon: CalendarIcon, note: 'Awaiting booking engine' },
    { label: 'Pending payments', icon: CardIcon, note: 'Awaiting payment module' },
    { label: 'Active courts', icon: CourtIcon, note: 'Awaiting court management' },
    { label: 'Registered customers', icon: UserIcon, note: 'Awaiting customer module' },
];

const ROADMAP = [
    { phase: 'Phase 2', title: 'Venue & court', detail: 'Venues, courts, photos, facilities, hours, and pricing.' },
    { phase: 'Phase 3', title: 'Booking engine', detail: 'Availability calendar, slots, holds, and history.' },
    { phase: 'Phase 4', title: 'Payments', detail: 'Down payments, gateway adapter, and verified webhooks.' },
    { phase: 'Phase 5', title: 'Admin & reports', detail: 'Management screens, dashboards, and revenue reports.' },
];

export default function Dashboard() {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const canManage = auth.permissions.admin.manage;

    if (!user) {
        return null;
    }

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
                            Your operational overview for PadelCourt. Data cards will populate as modules go live.
                        </p>
                    </div>
                    <Badge tone={user.role === 'admin' ? 'amber' : 'sky'}>{formatRole(user.role)}</Badge>
                </header>

                {!canManage && (
                    <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                        <p>
                            You are signed in with staff access. You can review daily operations, while sensitive venue,
                            payment, and role settings stay restricted to administrators.
                        </p>
                    </div>
                )}

                <section aria-label="Operational summary">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {STATS.map((stat) => (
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
                                <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">—</p>
                                <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-950">Your access</h2>
                                <p className="mt-1 text-sm text-slate-500">Permissions enforced by the backend.</p>
                            </div>
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                <ChartIcon className="h-5 w-5" />
                            </span>
                        </div>

                        <ul className="mt-5 space-y-3 text-sm">
                            <AccessRow label="Open admin dashboard" allowed />
                            <AccessRow label="Review daily schedule and bookings" allowed />
                            <AccessRow label="Update court and pricing configuration" allowed={canManage} />
                            <AccessRow label="Manage payment and role settings" allowed={canManage} />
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

function AccessRow({ label, allowed }: { label: string; allowed: boolean }) {
    return (
        <li className="flex items-center gap-3">
            <span
                className={
                    allowed
                        ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-700'
                        : 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-400'
                }
            >
                {allowed ? (
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
                        <path
                            d="m2.5 6.2 2.1 2.1 4.9-4.8"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                ) : (
                    <span className="h-0.5 w-2 rounded-full bg-current" />
                )}
            </span>
            <span className={allowed ? 'text-slate-700' : 'text-slate-400'}>{label}</span>
        </li>
    );
}
