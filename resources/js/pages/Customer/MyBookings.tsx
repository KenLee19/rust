import { Link, usePage } from '@inertiajs/react';

import { Badge } from '../../components/Badge';
import { ArrowRightIcon, CalendarIcon } from '../../components/icons';
import { buttonClasses } from '../../components/ui/Button';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import {
    BOOKING_STATUS_LABELS,
    BOOKING_STATUS_TONES,
    PAYMENT_STATUS_LABELS,
    PAYMENT_STATUS_TONES,
} from '../../lib/booking';
import { formatDateTimeInTimeZone, formatRupiah, formatTimeInTimeZone } from '../../lib/utils';
import type { Booking, Payment, SharedProps } from '../../types';

interface MyBookingsProps {
    bookings: Booking[];
}

function primaryPayment(booking: Booking): Payment | undefined {
    return booking.payments?.find((payment) => payment.payment_type === 'dp') ?? booking.payments?.[0];
}

export default function MyBookings({ bookings }: MyBookingsProps) {
    const page = usePage<SharedProps>();
    const { auth } = page.props;
    const user = auth.user;

    if (!user) {
        return null;
    }

    return (
        <CustomerLayout>
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Riwayat booking</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Bookings kamu
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Lihat jadwal, status pembayaran, dan riwayat semua pemesanan lapangan.
                        </p>
                    </div>
                    <Link href="/booking" className={buttonClasses('primary', 'sm')}>
                        <CalendarIcon className="h-4 w-4" />
                        Buat booking baru
                    </Link>
                </header>

                {bookings.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <CalendarIcon className="h-6 w-6" />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">Belum ada booking</h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Mulai booking lapangan pertama kamu dan lihat riwayatnya di sini.
                        </p>
                        <Link href="/booking" className={buttonClasses('secondary', 'sm', 'mt-6')}>
                            Buat booking
                        </Link>
                    </section>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Booking</th>
                                    <th className="px-6 py-3">Lapangan</th>
                                    <th className="px-6 py-3">Tanggal &amp; waktu</th>
                                    <th className="px-6 py-3">Durasi</th>
                                    <th className="px-6 py-3 text-right">Total</th>
                                    <th className="px-6 py-3 text-right">DP</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Pembayaran</th>
                                    <th className="px-6 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {bookings.map((booking) => {
                                    const timeZone = booking.venue?.timezone ?? 'Asia/Jakarta';
                                    const payment = primaryPayment(booking);

                                    return (
                                        <tr key={booking.id}>
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-slate-900">{booking.booking_code}</p>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    {booking.venue?.name ?? '—'}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-slate-900">
                                                    {booking.court?.name ?? '—'}
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    {booking.court?.code ?? '—'}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                {formatDateTimeInTimeZone(booking.start_at, timeZone)} –{' '}
                                                {formatTimeInTimeZone(booking.end_at, timeZone)}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                {booking.duration_minutes} menit
                                            </td>
                                            <td className="px-6 py-4 text-right text-slate-900">
                                                {formatRupiah(booking.total_price)}
                                            </td>
                                            <td className="px-6 py-4 text-right text-slate-500">
                                                {formatRupiah(booking.dp_amount)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge tone={BOOKING_STATUS_TONES[booking.booking_status] ?? 'slate'}>
                                                    {BOOKING_STATUS_LABELS[booking.booking_status] ??
                                                        booking.booking_status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                {payment ? (
                                                    <div className="space-y-1">
                                                        <Badge
                                                            tone={
                                                                PAYMENT_STATUS_TONES[payment.payment_status] ?? 'slate'
                                                            }
                                                        >
                                                            {PAYMENT_STATUS_LABELS[payment.payment_status] ??
                                                                payment.payment_status}
                                                        </Badge>
                                                        {payment.paid_at && (
                                                            <p className="text-xs text-slate-500">
                                                                {formatDateTimeInTimeZone(payment.paid_at, timeZone)}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link
                                                    href={`/booking/${booking.id}`}
                                                    className={buttonClasses('secondary', 'sm')}
                                                >
                                                    Lihat detail
                                                    <ArrowRightIcon className="ml-1 h-3 w-3" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </CustomerLayout>
    );
}
