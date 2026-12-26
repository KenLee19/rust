import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Badge } from '../../components/Badge';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { formatRole } from '../../lib/utils';
import type { User } from '../../types';

interface ProfileProps {
    user: User;
}

export default function Profile({ user }: ProfileProps) {
    return (
        <CustomerLayout>
            <div className="space-y-6">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Account settings</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Your profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Keep your contact information accurate so the club can reach you about bookings.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <ProfileForm key={user.updated_at} user={user} />
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-base font-semibold text-slate-950">Account overview</h2>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <dt className="text-slate-500">Role</dt>
                                    <dd>
                                        <Badge
                                            tone={
                                                user.role === 'admin'
                                                    ? 'amber'
                                                    : user.role === 'staff'
                                                      ? 'sky'
                                                      : 'brand'
                                            }
                                        >
                                            {formatRole(user.role)}
                                        </Badge>
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                                    <dt className="text-slate-500">Email status</dt>
                                    <dd className="font-medium text-slate-800">
                                        {user.email_verified_at ? 'Verified' : 'Not verified'}
                                    </dd>
                                </div>
                            </dl>
                            <p className="mt-4 text-xs leading-relaxed text-slate-500">
                                To change your password or account role, contact a PadelCourt administrator.
                            </p>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                            <h2 className="text-base font-semibold text-slate-950">Need to book a court?</h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Online booking opens soon. In the meantime, head back to the home page or check your
                                dashboard.
                            </p>
                            <Link
                                href="/dashboard"
                                className="mt-4 inline-flex text-sm font-semibold text-brand-700 transition hover:text-brand-800"
                            >
                                Back to dashboard
                            </Link>
                        </section>
                    </aside>
                </div>
            </div>
        </CustomerLayout>
    );
}

function ProfileForm({ user }: { user: User }) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        put('/profile', {
            preserveScroll: true,
        });
    }

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <h2 className="text-lg font-semibold tracking-tight text-slate-950">Contact information</h2>
                <p className="mt-1 text-sm text-slate-500">Changes take effect immediately after you save.</p>
            </div>

            <Field
                label="Full name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={data.name}
                onChange={(event) => setData('name', event.target.value)}
                error={errors.name}
            />

            <Field
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={data.email}
                onChange={(event) => setData('email', event.target.value)}
                error={errors.email}
            />

            <Field
                label="Phone number"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                hint="Include your country code, for example +62 812 3456 7890."
                value={data.phone}
                onChange={(event) => setData('phone', event.target.value)}
                error={errors.phone}
            />

            <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
                <Button type="submit" disabled={processing}>
                    {processing ? 'Saving…' : 'Save changes'}
                </Button>
                <Link href="/dashboard" className="text-sm font-medium text-slate-600 transition hover:text-slate-900">
                    Cancel
                </Link>
            </div>
        </form>
    );
}
