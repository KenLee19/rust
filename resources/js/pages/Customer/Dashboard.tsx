import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import { ArrowRightIcon, CalendarIcon, ShieldIcon, UserIcon } from '../../components/icons';
import { buttonClasses } from '../../components/ui/Button';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { firstName, formatRole } from '../../lib/utils';
import type { SharedProps } from '../../types';

export default function Dashboard() {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;

    if (!user) {
        return null;
    }

    const roleTone = user.role === 'admin' ? 'amber' : user.role === 'staff' ? 'sky' : 'brand';

    return (
        <CustomerLayout>
            <div className="space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Customer dashboard</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Welcome back, {firstName(user.name)}.
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Here is a quick look at your PadelCourt account and what is coming next.
                        </p>
                    </div>
                    <Badge tone={roleTone}>{formatRole(user.role)}</Badge>
                </header>

                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-950">Account details</h2>
                                <p className="mt-1 text-sm text-slate-500">Your contact information on file.</p>
                            </div>
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                <UserIcon className="h-5 w-5" />
                            </span>
                        </div>

                        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                            <AccountDetail label="Full name" value={user.name} />
                            <AccountDetail label="Email address" value={user.email} />
                            <AccountDetail label="Phone number" value={user.phone ?? 'Not provided'} />
                            <AccountDetail label="Role" value={formatRole(user.role)} />
                        </dl>

                        <div className="mt-6 border-t border-slate-100 pt-5">
                            <Link href="/profile" className={buttonClasses('secondary', 'sm')}>
                                Edit profile
                                <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                        </div>
                    </section>

                    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Quick actions</h2>
                        <p className="mt-1 text-sm text-slate-500">Jump straight to the pages available today.</p>

                        <div className="mt-6 space-y-3">
                            <Link
                                href="/profile"
                                className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-900"
                            >
                                <UserIcon className="h-5 w-5 text-slate-400" />
                                Update contact details
                                <ArrowRightIcon className="ml-auto h-4 w-4 text-slate-400" />
                            </Link>

                            {auth.permissions.admin.viewDashboard && (
                                <Link
                                    href="/admin"
                                    className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-900"
                                >
                                    <ShieldIcon className="h-5 w-5 text-slate-400" />
                                    Open admin console
                                    <ArrowRightIcon className="ml-auto h-4 w-4 text-slate-400" />
                                </Link>
                            )}
                        </div>

                        <div className="mt-auto pt-6">
                            <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                                Court browsing, live availability, and online booking are on the way in the next
                                development phases.
                            </p>
                        </div>
                    </section>
                </div>

                <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center sm:p-12">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                        <CalendarIcon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">No bookings yet</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                        Once online booking opens, your upcoming matches, payment status, and past bookings will appear
                        right here.
                    </p>
                    <Link href="/" className={buttonClasses('secondary', 'sm', 'mt-5')}>
                        Back to home
                    </Link>
                </section>
            </div>
        </CustomerLayout>
    );
}

function AccountDetail({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
            <dd className="mt-1 truncate text-sm font-semibold text-slate-900">{value}</dd>
        </div>
    );
}
