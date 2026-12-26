import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import { buttonClasses } from '../../components/ui/Button';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatCourtStatus, formatRupiah, statusTone } from '../../lib/utils';
import type { Court, SharedProps } from '../../types';

interface CourtsProps {
    courts: Court[];
}

export default function Courts({ courts }: CourtsProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Venue management</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Courts
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Register every padel court, set hourly pricing, and keep availability status current.
                        </p>
                    </div>
                    {canManage && (
                        <Link href="/admin/courts/create" className={buttonClasses('primary')}>
                            Add court
                        </Link>
                    )}
                </header>

                {courts.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No courts yet.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {canManage
                                ? 'Add your first court so bookings have somewhere to land.'
                                : 'An administrator needs to register courts first.'}
                        </p>
                    </section>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Court</th>
                                    <th className="px-6 py-3">Venue</th>
                                    <th className="px-6 py-3">Hourly price</th>
                                    <th className="px-6 py-3">Facilities</th>
                                    <th className="px-6 py-3">Photos</th>
                                    <th className="px-6 py-3">Status</th>
                                    {canManage && <th className="px-6 py-3 text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {courts.map((court) => (
                                    <tr key={court.id}>
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-900">{court.name}</p>
                                            <p className="mt-0.5 text-xs text-slate-500">{court.code}</p>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{court.venue?.name ?? '—'}</td>
                                        <td className="px-6 py-4 text-slate-600">{formatRupiah(court.hourly_price)}</td>
                                        <td className="px-6 py-4 text-slate-600">{court.facilities?.length ?? 0}</td>
                                        <td className="px-6 py-4 text-slate-600">{court.images?.length ?? 0}</td>
                                        <td className="px-6 py-4">
                                            <Badge tone={statusTone(court.status)}>
                                                {formatCourtStatus(court.status)}
                                            </Badge>
                                        </td>
                                        {canManage && (
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/admin/courts/${court.id}/edit`}
                                                        className={buttonClasses('secondary', 'sm')}
                                                    >
                                                        Edit
                                                    </Link>
                                                    <Link
                                                        href={`/admin/courts/${court.id}`}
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
