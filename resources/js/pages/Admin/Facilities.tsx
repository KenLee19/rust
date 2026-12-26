import { Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { Button, buttonClasses } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { AdminLayout } from '../../layouts/AdminLayout';
import type { Facility, SharedProps } from '../../types';

interface FacilitiesProps {
    facilities: Facility[];
}

export default function Facilities({ facilities }: FacilitiesProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;
    const [editingId, setEditingId] = useState<number | null>(null);

    const create = useForm({ name: '' });

    function submitCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        create.post('/admin/facilities', {
            preserveScroll: true,
            onSuccess: () => create.reset('name'),
        });
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Facilities
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Amenity labels shared across courts, shown to customers on court detail pages.
                    </p>
                </header>

                {canManage && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Add facility</h2>
                        <form onSubmit={submitCreate} className="mt-4 flex flex-wrap items-end gap-3">
                            <Field
                                label="Facility name"
                                name="name"
                                required
                                className="sm:max-w-sm"
                                value={create.data.name}
                                onChange={(event) => create.setData('name', event.target.value)}
                                error={create.errors.name}
                            />
                            <Button type="submit" disabled={create.processing}>
                                {create.processing ? 'Saving…' : 'Add facility'}
                            </Button>
                        </form>
                    </section>
                )}

                {facilities.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No facilities yet.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {canManage
                                ? 'Add amenities like locker rooms, showers, or parking.'
                                : 'Facilities will appear once an administrator adds them.'}
                        </p>
                    </section>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Facility</th>
                                    <th className="px-6 py-3">Linked courts</th>
                                    {canManage && <th className="px-6 py-3 text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {facilities.map((facility) => (
                                    <FacilityRow
                                        key={facility.id}
                                        facility={facility}
                                        canManage={canManage}
                                        editing={editingId === facility.id}
                                        onStartEditing={() => setEditingId(facility.id)}
                                        onStopEditing={() => setEditingId(null)}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

interface FacilityRowProps {
    facility: Facility;
    canManage: boolean;
    editing: boolean;
    onStartEditing: () => void;
    onStopEditing: () => void;
}

function FacilityRow({ facility, canManage, editing, onStartEditing, onStopEditing }: FacilityRowProps) {
    const form = useForm({ name: facility.name });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/admin/facilities/${facility.id}`, {
            preserveScroll: true,
            onSuccess: onStopEditing,
        });
    }

    return (
        <tr>
            <td className="px-6 py-4">
                {editing && canManage ? (
                    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
                        <Field
                            label="Facility name"
                            name={`name-${facility.id}`}
                            required
                            className="sm:max-w-xs"
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                            error={form.errors.name}
                        />
                        <Button type="submit" size="sm" disabled={form.processing}>
                            Save
                        </Button>
                        <Button variant="ghost" size="sm" onClick={onStopEditing}>
                            Cancel
                        </Button>
                    </form>
                ) : (
                    <span className="font-medium text-slate-900">{facility.name}</span>
                )}
            </td>
            <td className="px-6 py-4 text-slate-600">{facility.courts_count ?? 0}</td>
            {canManage && (
                <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={onStartEditing}>
                            Edit
                        </Button>
                        <Link
                            href={`/admin/facilities/${facility.id}`}
                            method="delete"
                            as="button"
                            className={buttonClasses('danger', 'sm')}
                        >
                            Delete
                        </Link>
                    </div>
                </td>
            )}
        </tr>
    );
}
