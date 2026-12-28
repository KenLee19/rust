import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { ClockIcon, CourtIcon } from '../../../components/icons';
import { buttonClasses } from '../../../components/ui/Button';
import { CustomerLayout } from '../../../layouts/CustomerLayout';
import { SLOT_STATUS_LABELS } from '../../../lib/booking';
import { cn, formatRupiah, todayInTimeZone } from '../../../lib/utils';
import type {
    AvailabilityResponse,
    AvailabilitySlot,
    BookingSettings,
    Court,
    SharedProps,
    SlotStatus,
} from '../../../types';

interface CalendarProps {
    courts: Court[];
    settings: BookingSettings;
}

const SLOT_CARD_STYLES: Record<SlotStatus, string> = {
    available: 'border-brand-200 bg-white text-slate-900 hover:border-brand-400 hover:bg-brand-50 cursor-pointer',
    held: 'border-amber-200 bg-amber-50 text-amber-800 cursor-not-allowed',
    booked: 'border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed',
    closed: 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed',
    maintenance: 'border-amber-200 bg-amber-50/60 text-amber-700 cursor-not-allowed',
};

const SLOT_STATUS_DOT: Record<SlotStatus, string> = {
    available: 'bg-brand-500',
    held: 'bg-amber-500',
    booked: 'bg-slate-500',
    closed: 'bg-slate-300',
    maintenance: 'bg-red-500',
};

const SLOT_STATUSES: SlotStatus[] = ['available', 'held', 'booked', 'closed', 'maintenance'];

export default function Calendar({ courts, settings }: CalendarProps) {
    const page = usePage<SharedProps>();
    const { auth } = page.props;

    const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [durationMinutes, setDurationMinutes] = useState(settings.min_duration_minutes);
    const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const form = useForm({
        court_id: 0,
        date: '',
        start_time: '',
        duration_minutes: settings.min_duration_minutes,
        notes: '',
    });

    const interval = Math.max(1, settings.slot_interval_minutes);
    const durationOptions: number[] = [];
    for (
        let duration = settings.min_duration_minutes;
        duration <= settings.max_duration_minutes;
        duration += interval
    ) {
        durationOptions.push(duration);
    }

    const timeZone = selectedCourt?.venue?.timezone ?? 'Asia/Jakarta';
    const today = todayInTimeZone(timeZone);
    const canBook = auth.user?.role === 'customer';
    const formError = Object.values(form.errors).find((message) => Boolean(message));

    useEffect(() => {
        if (!selectedCourt || !selectedDate) {
            setAvailability(null);
            setError(null);
            setLoading(false);

            return;
        }

        let cancelled = false;
        const params = new URLSearchParams({
            date: selectedDate,
            duration_minutes: String(durationMinutes),
        });

        setLoading(true);
        setError(null);
        setAvailability(null);

        fetch(`/booking/courts/${selectedCourt.id}/availability?${params.toString()}`, {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
            .then(async (response) => {
                if (cancelled) return;

                if (!response.ok) {
                    let message = 'Gagal memuat ketersediaan slot.';
                    try {
                        const payload = (await response.json()) as { message?: string };
                        if (payload.message) message = payload.message;
                    } catch {
                        // Keep the generic error when the response has no JSON body.
                    }
                    throw new Error(message);
                }

                const data = (await response.json()) as AvailabilityResponse;
                if (!cancelled) setAvailability(data);
            })
            .catch((requestError: unknown) => {
                if (cancelled) return;
                setError(requestError instanceof Error ? requestError.message : 'Gagal terhubung ke server.');
                setAvailability(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [selectedCourt, selectedDate, durationMinutes, refreshKey]);

    const selectCourt = (court: Court) => {
        if (court.status !== 'active') return;

        setSelectedCourt(court);
        if (!selectedDate) {
            setSelectedDate(todayInTimeZone(court.venue?.timezone ?? 'Asia/Jakarta'));
        }
    };

    const selectSlot = (slot: AvailabilitySlot) => {
        if (!selectedCourt || !selectedDate || slot.status !== 'available' || !canBook || form.processing) {
            return;
        }

        form.transform((data) => ({
            ...data,
            court_id: selectedCourt.id,
            date: selectedDate,
            start_time: slot.start_time,
            duration_minutes: durationMinutes,
        }));

        form.post('/booking', {
            preserveScroll: true,
        });
    };

    return (
        <CustomerLayout>
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand-700">Booking lapangan</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Pilih jadwal bermain
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Pilih lapangan, tanggal, dan waktu. DP {settings.dp_percentage}% dibayarkan untuk
                            mengonfirmasi reservasi dengan batas waktu {settings.hold_minutes} menit.
                        </p>
                    </div>
                </header>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-950">1. Pilih lapangan</h2>
                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {courts.map((court) => (
                            <button
                                key={court.id}
                                type="button"
                                onClick={() => selectCourt(court)}
                                disabled={court.status !== 'active'}
                                className={cn(
                                    'flex flex-col items-center justify-between rounded-xl border p-4 text-sm transition',
                                    selectedCourt?.id === court.id
                                        ? 'border-brand-600 bg-brand-50 text-brand-900'
                                        : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50',
                                    court.status !== 'active' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                                )}
                            >
                                <CourtIcon className="mb-2 h-8 w-8 text-slate-400" />
                                <div className="w-full text-left">
                                    <p className="font-semibold text-slate-900">{court.name}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {court.code}
                                        {court.venue?.name ? ` · ${court.venue.name}` : ''}
                                    </p>
                                    <p className="mt-1 text-xs font-medium">{formatRupiah(court.hourly_price)} / jam</p>
                                </div>
                                {court.status !== 'active' && (
                                    <span className="mt-2 text-xs font-medium text-slate-500">
                                        {court.status === 'maintenance' ? 'Maintenance' : 'Tidak aktif'}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    {courts.length === 0 && (
                        <p className="mt-4 text-sm text-slate-500">Belum ada lapangan aktif. Silakan hubungi admin.</p>
                    )}
                </section>

                {selectedCourt && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-950">
                            2. Pilih tanggal dan durasi
                        </h2>

                        <div className="grid items-start gap-6 sm:grid-cols-12">
                            <div className="sm:col-span-4">
                                <label htmlFor="booking-date" className="mb-2 block text-sm font-medium text-slate-700">
                                    Tanggal
                                </label>
                                <input
                                    id="booking-date"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(event) => setSelectedDate(event.target.value)}
                                    min={today}
                                    className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                                />
                                <p className="mt-1.5 text-xs text-slate-500">Zona waktu venue: {timeZone}</p>
                            </div>

                            <div className="sm:col-span-8">
                                <span className="mb-2 block text-sm font-medium text-slate-700">Durasi</span>
                                <div className="flex flex-wrap gap-2">
                                    {durationOptions.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setDurationMinutes(option)}
                                            className={cn(
                                                'rounded-xl border px-3 py-2.5 text-sm font-medium transition',
                                                durationMinutes === option
                                                    ? 'border-brand-600 bg-brand-50 text-brand-900'
                                                    : 'border-slate-300 text-slate-700 hover:border-slate-400',
                                            )}
                                        >
                                            {option} menit
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-2 text-xs text-slate-500">
                                    Durasi {settings.min_duration_minutes}–{settings.max_duration_minutes} menit, slot
                                    setiap {interval} menit.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setRefreshKey((key) => key + 1)}
                                disabled={loading || !selectedDate}
                                className={buttonClasses('secondary', 'sm')}
                            >
                                {loading ? 'Memuat...' : 'Muat ulang jadwal'}
                            </button>
                            <span className="text-xs text-slate-500">Ketersediaan diperbarui dari server.</span>
                        </div>

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                                {error}
                            </div>
                        )}

                        {availability && (
                            <div className="mt-8">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="text-lg font-semibold tracking-tight text-slate-950">
                                            Slot {availability.date}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-600">
                                            Waktu ditampilkan dalam zona {availability.timezone}.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                                        {SLOT_STATUSES.map((status) => (
                                            <span key={status} className="inline-flex items-center gap-1.5">
                                                <span
                                                    className={cn('h-2.5 w-2.5 rounded-full', SLOT_STATUS_DOT[status])}
                                                />
                                                {SLOT_STATUS_LABELS[status]}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {formError && (
                                    <div
                                        role="alert"
                                        className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                                    >
                                        {formError}
                                    </div>
                                )}

                                {!availability.is_open ? (
                                    <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                                        Venue tidak beroperasi pada tanggal ini.
                                    </p>
                                ) : availability.slots.length === 0 ? (
                                    <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                                        Tidak ada slot pada jam operasional untuk durasi ini.
                                    </p>
                                ) : (
                                    <div className="mt-6 grid gap-3 sm:grid-cols-4 lg:grid-cols-6">
                                        {availability.slots.map((slot) => {
                                            const selectable =
                                                slot.status === 'available' && canBook && !form.processing;

                                            return (
                                                <button
                                                    key={slot.start_at}
                                                    type="button"
                                                    disabled={!selectable}
                                                    onClick={() => selectSlot(slot)}
                                                    className={cn(
                                                        'flex flex-col items-center justify-center rounded-xl border p-3 text-sm transition',
                                                        SLOT_CARD_STYLES[slot.status],
                                                        !canBook && 'opacity-60',
                                                    )}
                                                >
                                                    <ClockIcon className="mb-1 h-5 w-5" />
                                                    <p className="font-semibold">
                                                        {slot.start_time}–{slot.end_time}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-medium">
                                                        {slot.status === 'available'
                                                            ? formatRupiah(slot.price)
                                                            : SLOT_STATUS_LABELS[slot.status]}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {canBook && (
                                    <div className="mt-6">
                                        <label
                                            htmlFor="booking-notes"
                                            className="mb-2 block text-sm font-medium text-slate-700"
                                        >
                                            Catatan (opsional)
                                        </label>
                                        <textarea
                                            id="booking-notes"
                                            rows={2}
                                            maxLength={1000}
                                            value={form.data.notes}
                                            onChange={(event) => form.setData('notes', event.target.value)}
                                            className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                                            placeholder="Contoh: butuh pinjam raket"
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}

                {!canBook && (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
                        <p className="text-sm text-slate-600">
                            Hanya pelanggan yang dapat membuat booking. Akun staff dan admin dapat melihat ketersediaan,
                            tetapi tidak dapat memesan slot.
                        </p>
                    </section>
                )}
            </div>
        </CustomerLayout>
    );
}
