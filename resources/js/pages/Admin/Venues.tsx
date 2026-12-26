import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import { buttonClasses } from '../../components/ui/Button';
import { AdminLayout } from '../../layouts/AdminLayout';
import type { SharedProps, Venue } from '../../types';

interface VenuesProps {
    venues: Venue[];
}

export default function Venues({ venues }: VenuesProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Venue management</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Venues
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Manage club locations, contact details, and time zones used across scheduling.
                        </p>
                    </div>
                    {canManage && (
                        <Link href="/admin/venues/create" className={buttonClasses('primary')}>
                            Add venue
                        </Link>
                    )}
                </header>

                {venues.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No venues yet.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {canManage
                                ? 'Create your first venue to start registering courts.'
                                : 'An administrator needs to set up the club venue first.'}
                        </p>
                    </section>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Venue</th>
                                    <th className="px-6 py-3">Time zone</th>
                                    <th className="px-6 py-3">Courts</th>
                                    <th className="px-6 py-3">Status</th>
                                    {canManage && <th className="px-6 py-3 text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {venues.map((venue) => (
                                    <tr key={venue.id}>
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-900">{venue.name}</p>
                                            <p className="mt-0.5 text-xs text-slate-500">/{venue.slug}</p>
                                            <p className="mt-1 max-w-md text-xs text-slate-500">{venue.address}</p>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{venue.timezone}</td>
                                        <td className="px-6 py-4 text-slate-600">{venue.courts_count ?? 0}</td>
                                        <td className="px-6 py-4">
                                            <Badge tone={venue.is_active ? 'brand' : 'slate'}>
                                                {venue.is_active ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </td>
                                        {canManage && (
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/admin/venues/${venue.id}/edit`}
                                                        className={buttonClasses('secondary', 'sm')}
                                                    >
                                                        Edit
                                                    </Link>
                                                    <Link
                                                        href={`/admin/venues/${venue.id}`}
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
