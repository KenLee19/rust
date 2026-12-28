import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { Badge } from '../../../components/Badge';
import { ArrowRightIcon, CalendarIcon, CardIcon, ClockIcon, CourtIcon, VenueIcon } from '../../../components/icons';
import { buttonClasses } from '../../../components/ui/Button';
import { CustomerLayout } from '../../../layouts/CustomerLayout';
import {
    BOOKING_STATUS_LABELS,
    BOOKING_STATUS_TONES,
    PAYMENT_STATUS_LABELS,
    PAYMENT_STATUS_TONES,
    PAYMENT_TYPE_LABELS,
} from '../../../lib/booking';
import { formatDateTimeInTimeZone, formatRupiah, formatTimeInTimeZone } from '../../../lib/utils';
import type { Booking, Payment } from '../../../types';

interface BookingDetailProps {
    booking: Booking;
}

function useCountdown(target: string | null): number | null {
    const [remaining, setRemaining] = useState<number | null>(() =>
        target ? Math.max(0, new Date(target).getTime() - Date.now()) : null,
    );

    useEffect(() => {
        if (!target) {
            setRemaining(null);
            return;
        }

        const update = () => setRemaining(Math.max(0, new Date(target).getTime() - Date.now()));
        update();
        const timer = window.setInterval(update, 1000);

        return () => window.clearInterval(timer);
    }, [target]);

    return remaining;
}

function formatCountdown(milliseconds: number): string {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (value: number) => String(value).padStart(2, '0');

    return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

function instructionFor(booking: Booking): string {
    switch (booking.booking_status) {
        case 'pending_payment':
            return 'Selesaikan pembayaran DP sebelum batas waktu. Slot akan dilepas otomatis jika pembayaran belum diterima.';
        case 'confirmed':
            return 'Booking terkonfirmasi. Tunjukkan kode booking dan nama pemesan saat datang ke venue.';
        case 'checked_in':
            return 'Selamat bermain! Hubungi staff venue jika membutuhkan bantuan.';
        case 'completed':
            return 'Sesi bermain telah selesai. Terima kasih telah bermain di PadelCourt.';
        case 'cancelled':
        case 'expired':
        case 'rejected':
            return 'Booking ini tidak aktif. Silakan buat booking baru untuk memilih jadwal lain.';
    }
}

function PaymentRow({ payment, timeZone }: { payment: Payment; timeZone: string }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-slate-900">
                        {PAYMENT_TYPE_LABELS[payment.payment_type] ?? payment.payment_type}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">{payment.payment_code}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatRupiah(payment.amount)}</p>
                    <Badge tone={PAYMENT_STATUS_TONES[payment.payment_status] ?? 'slate'}>
                        {PAYMENT_STATUS_LABELS[payment.payment_status] ?? payment.payment_status}
                    </Badge>
                </div>
            </div>

            <dl className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                {payment.paid_at && (
                    <div>
                        <dt className="font-medium text-slate-500">Waktu pembayaran</dt>
                        <dd>{formatDateTimeInTimeZone(payment.paid_at, timeZone)}</dd>
                    </div>
                )}
                {payment.payment_status === 'pending' && payment.expired_at && (
                    <div>
                        <dt className="font-medium text-slate-500">Batas pembayaran</dt>
                        <dd>{formatDateTimeInTimeZone(payment.expired_at, timeZone)}</dd>
                    </div>
                )}
                {payment.payment_url && (
                    <div className="sm:col-span-2">
                        <dt className="font-medium text-slate-500">Halaman pembayaran</dt>
                        <dd>
                            <a
                                href={payment.payment_url}
                                className="font-semibold text-brand-700 hover:text-brand-800"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Lanjutkan pembayaran
                            </a>
                        </dd>
                    </div>
                )}
            </dl>
        </div>
    );
}

export default function BookingDetail({ booking }: BookingDetailProps) {
    const timeZone = booking.venue?.timezone ?? 'Asia/Jakarta';
    const payments = [...(booking.payments ?? [])].sort(
        (left, right) => new Date(left.created_at).getTime() - new Date(right.created_at).getTime(),
    );
    const primaryPayment = payments.find((payment) => payment.payment_type === 'dp') ?? payments[0];
    const isPendingPayment = booking.booking_status === 'pending_payment';
    const remainingMs = useCountdown(isPendingPayment ? booking.expires_at : null);

    return (
        <CustomerLayout>
            <div className="space-y-6">
                <header className="space-y-4">
                    <Link href="/my-bookings" className={buttonClasses('ghost', 'sm', '-ml-2 text-slate-600')}>
                        <ArrowRightIcon className="h-4 w-4 rotate-180" />
                        Kembali ke riwayat booking
                    </Link>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold text-brand-700">Detail booking</p>
                            <h1 className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                {booking.booking_code}
                            </h1>
                            <p className="mt-1 text-sm text-slate-600">
                                Dibuat pada {formatDateTimeInTimeZone(booking.created_at, timeZone)}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={BOOKING_STATUS_TONES[booking.booking_status] ?? 'slate'}>
                                {BOOKING_STATUS_LABELS[booking.booking_status] ?? booking.booking_status}
                            </Badge>
                            {primaryPayment && (
                                <Badge tone={PAYMENT_STATUS_TONES[primaryPayment.payment_status] ?? 'slate'}>
                                    Pembayaran:{' '}
                                    {PAYMENT_STATUS_LABELS[primaryPayment.payment_status] ??
                                        primaryPayment.payment_status}
                                </Badge>
                            )}
                        </div>
                    </div>
                </header>

                {isPendingPayment && booking.expires_at && (
                    <section
                        className={
                            remainingMs === 0
                                ? 'rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900'
                                : 'rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900'
                        }
                    >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold">
                                        {remainingMs === 0
                                            ? 'Waktu pembayaran habis'
                                            : 'Selesaikan pembayaran DP sebelum batas waktu'}
                                    </p>
                                    <p className="mt-1 text-sm opacity-80">
                                        Batas pembayaran: {formatDateTimeInTimeZone(booking.expires_at, timeZone)} (
                                        {timeZone})
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-medium uppercase tracking-wide opacity-70">Sisa waktu</p>
                                <p className="font-mono text-2xl font-semibold tabular-nums">
                                    {formatCountdown(remainingMs ?? 0)}
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
                    <div className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-950">
                                <CalendarIcon className="h-5 w-5 text-brand-600" />
                                Jadwal bermain
                            </h2>

                            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Venue
                                    </dt>
                                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                                        {booking.venue?.name ?? '—'}
                                    </dd>
                                    {booking.venue?.address && (
                                        <dd className="mt-1 text-sm text-slate-600">{booking.venue.address}</dd>
                                    )}
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Lapangan
                                    </dt>
                                    <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-900">
                                        <CourtIcon className="h-4 w-4 text-slate-400" />
                                        {booking.court?.name ?? '—'}
                                        {booking.court?.code && (
                                            <span className="font-normal text-slate-500">({booking.court.code})</span>
                                        )}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Tanggal &amp; waktu
                                    </dt>
                                    <dd className="mt-1 text-sm text-slate-900">
                                        {formatDateTimeInTimeZone(booking.start_at, timeZone)} –{' '}
                                        {formatTimeInTimeZone(booking.end_at, timeZone)}
                                    </dd>
                                    <dd className="mt-0.5 text-xs text-slate-500">Zona waktu {timeZone}</dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Durasi
                                    </dt>
                                    <dd className="mt-1 text-sm text-slate-900">{booking.duration_minutes} menit</dd>
                                </div>

                                {booking.notes && (
                                    <div className="sm:col-span-2">
                                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Catatan
                                        </dt>
                                        <dd className="mt-1 whitespace-pre-line text-sm text-slate-700">
                                            {booking.notes}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-950">
                                <CardIcon className="h-5 w-5 text-brand-600" />
                                Rincian pembayaran
                            </h2>

                            <dl className="mt-5 space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-4">
                                    <dt className="text-slate-600">Total harga</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {formatRupiah(booking.total_price)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <dt className="text-slate-600">DP</dt>
                                    <dd className="font-semibold text-slate-900">{formatRupiah(booking.dp_amount)}</dd>
                                </div>
                                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                                    <dt className="text-slate-600">Sisa pembayaran</dt>
                                    <dd className="text-base font-semibold text-slate-900">
                                        {formatRupiah(booking.remaining_amount)}
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-5 space-y-3">
                                <h3 className="text-sm font-semibold text-slate-900">Transaksi</h3>
                                {payments.length === 0 ? (
                                    <p className="text-sm text-slate-500">
                                        Belum ada transaksi pembayaran untuk booking ini.
                                    </p>
                                ) : (
                                    payments.map((payment) => (
                                        <PaymentRow key={payment.id} payment={payment} timeZone={timeZone} />
                                    ))
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-950">
                                <VenueIcon className="h-5 w-5 text-brand-600" />
                                Instruksi venue
                            </h2>
                            <p className="mt-4 text-sm text-slate-700">{instructionFor(booking)}</p>
                            {booking.venue?.description && (
                                <p className="mt-3 text-sm text-slate-600">{booking.venue.description}</p>
                            )}
                            <dl className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                                {booking.venue?.phone && (
                                    <div>
                                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Telepon venue
                                        </dt>
                                        <dd className="mt-0.5">{booking.venue.phone}</dd>
                                    </div>
                                )}
                                {booking.venue?.address && (
                                    <div>
                                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Alamat
                                        </dt>
                                        <dd className="mt-0.5">{booking.venue.address}</dd>
                                    </div>
                                )}
                            </dl>
                        </section>
                    </div>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Ringkasan</h2>
                            <dl className="mt-4 space-y-4 text-sm">
                                <div>
                                    <dt className="text-xs text-slate-500">Kode booking</dt>
                                    <dd className="mt-1 font-mono font-semibold text-slate-900">
                                        {booking.booking_code}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500">Status booking</dt>
                                    <dd className="mt-1">
                                        <Badge tone={BOOKING_STATUS_TONES[booking.booking_status] ?? 'slate'}>
                                            {BOOKING_STATUS_LABELS[booking.booking_status] ?? booking.booking_status}
                                        </Badge>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500">Status pembayaran</dt>
                                    <dd className="mt-1">
                                        {primaryPayment ? (
                                            <Badge
                                                tone={PAYMENT_STATUS_TONES[primaryPayment.payment_status] ?? 'slate'}
                                            >
                                                {PAYMENT_STATUS_LABELS[primaryPayment.payment_status] ??
                                                    primaryPayment.payment_status}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-500">—</span>
                                        )}
                                    </dd>
                                </div>
                                {primaryPayment?.paid_at && (
                                    <div>
                                        <dt className="text-xs text-slate-500">Waktu pembayaran</dt>
                                        <dd className="mt-1 text-slate-800">
                                            {formatDateTimeInTimeZone(primaryPayment.paid_at, timeZone)}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                                Butuh bantuan?
                            </h2>
                            <p className="mt-3 text-sm text-slate-600">
                                Hubungi venue secara langsung jika ada kendala dengan jadwal atau pembayaran.
                            </p>
                            {booking.venue?.phone && (
                                <p className="mt-2 text-sm font-semibold text-slate-900">{booking.venue.phone}</p>
                            )}
                            <Link href="/booking" className={buttonClasses('secondary', 'sm', 'mt-4 w-full')}>
                                <CalendarIcon className="h-4 w-4" />
                                Buat booking lain
                            </Link>
                        </section>
                    </aside>
                </div>
            </div>
        </CustomerLayout>
    );
}
