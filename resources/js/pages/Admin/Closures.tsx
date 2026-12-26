import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Badge } from '../../components/Badge';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Select } from '../../components/ui/Select';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatDateTime, toDatetimeLocal } from '../../lib/utils';
import type { Court, CourtClosure, SharedProps } from '../../types';

interface ClosuresProps {
    closures: CourtClosure[];
    courts: Court[];
}

export default function Closures({ closures, courts }: ClosuresProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;

    const create = useForm({
        court_id: courts[0]?.id ?? 0,
        reason: '',
        starts_at: '',
        ends_at: '',
    });

    function submitCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        create.post('/admin/court-closures', {
            preserveScroll: true,
            onSuccess: () => create.reset('reason', 'starts_at', 'ends_at'),
        });
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Closures &amp; maintenance
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Block courts for maintenance or events. Closed windows will never be bookable.
                    </p>
                </header>

                {canManage && courts.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Schedule closure</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Times are interpreted in the venue&apos;s own time zone.
                        </p>
                        <form onSubmit={submitCreate} className="mt-4 grid items-end gap-5 sm:grid-cols-4">
                            <Select
                                label="Court"
                                name="court_id"
                                required
                                value={create.data.court_id}
                                onChange={(event) => create.setData('court_id', Number(event.target.value))}
                                error={create.errors.court_id}
                            >
                                {courts.map((court) => (
                                    <option key={court.id} value={court.id}>
                                        {court.name} ({court.code})
                                    </option>
                                ))}
                            </Select>
                            <Field
                                label="Reason"
                                name="reason"
                                required
                                placeholder="Resurfacing maintenance"
                                value={create.data.reason}
                                onChange={(event) => create.setData('reason', event.target.value)}
                                error={create.errors.reason}
                            />
                            <Field
                                label="Starts at"
                                name="starts_at"
                                type="datetime-local"
                                required
                                value={create.data.starts_at}
                                onChange={(event) => create.setData('starts_at', event.target.value)}
                                error={create.errors.starts_at}
                            />
                            <div className="space-y-3">
                                <Field
                                    label="Ends at"
                                    name="ends_at"
                                    type="datetime-local"
                                    required
                                    value={create.data.ends_at}
                                    onChange={(event) => create.setData('ends_at', event.target.value)}
                                    error={create.errors.ends_at}
                                />
                                <Button type="submit" disabled={create.processing}>
                                    {create.processing ? 'Saving…' : 'Schedule closure'}
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {closures.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No closures scheduled.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Courts are open according to their operating hours.
                        </p>
                    </section>
                ) : (
                    <div className="space-y-4">
                        {closures.map((closure) => (
                            <ClosureRow key={closure.id} closure={closure} courts={courts} canManage={canManage} />
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

interface ClosureRowProps {
    closure: CourtClosure;
    courts: Court[];
    canManage: boolean;
}

function ClosureRow({ closure, courts, canManage }: ClosureRowProps) {
    const form = useForm({
        court_id: closure.court_id,
        reason: closure.reason,
        starts_at: toDatetimeLocal(closure.starts_at),
        ends_at: toDatetimeLocal(closure.ends_at),
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/admin/court-closures/${closure.id}`, { preserveScroll: true });
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="font-semibold text-slate-900">
                        {closure.court?.name ?? `Court #${closure.court_id}`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {formatDateTime(closure.starts_at)} → {formatDateTime(closure.ends_at)}
                    </p>
                </div>
                <Badge tone="amber">Closure</Badge>
            </div>

            {canManage && (
                <form onSubmit={submit} className="mt-5 grid items-end gap-5 sm:grid-cols-4">
                    <Select
                        label="Court"
                        name={`court_id-${closure.id}`}
                        required
                        value={form.data.court_id}
                        onChange={(event) => form.setData('court_id', Number(event.target.value))}
                        error={form.errors.court_id}
                    >
                        {courts.map((court) => (
                            <option key={court.id} value={court.id}>
                                {court.name} ({court.code})
                            </option>
                        ))}
                    </Select>
                    <Field
                        label="Reason"
                        name={`reason-${closure.id}`}
                        required
                        value={form.data.reason}
                        onChange={(event) => form.setData('reason', event.target.value)}
                        error={form.errors.reason}
                    />
                    <Field
                        label="Starts at"
                        name={`starts_at-${closure.id}`}
                        type="datetime-local"
                        required
                        value={form.data.starts_at}
                        onChange={(event) => form.setData('starts_at', event.target.value)}
                        error={form.errors.starts_at}
                    />
                    <div className="space-y-3">
                        <Field
                            label="Ends at"
                            name={`ends_at-${closure.id}`}
                            type="datetime-local"
                            required
                            value={form.data.ends_at}
                            onChange={(event) => form.setData('ends_at', event.target.value)}
                            error={form.errors.ends_at}
                        />
                        <div className="flex gap-2">
                            <Button type="submit" size="sm" disabled={form.processing}>
                                Save
                            </Button>
                            <Link
                                href={`/admin/court-closures/${closure.id}`}
                                method="delete"
                                as="button"
                                className={buttonClasses('danger', 'sm')}
                            >
                                Remove
                            </Link>
                        </div>
                    </div>
                </form>
            )}
        </section>
    );
}
