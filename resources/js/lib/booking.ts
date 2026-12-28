import type { BadgeTone } from '../components/Badge';
import type { BookingStatus, PaymentStatus, PaymentType, SlotStatus } from '../types';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
    pending_payment: 'Menunggu pembayaran',
    confirmed: 'Terkonfirmasi',
    checked_in: 'Sudah check-in',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
    expired: 'Kadaluarsa',
    rejected: 'Ditolak',
};

export const BOOKING_STATUS_TONES: Record<BookingStatus, BadgeTone> = {
    pending_payment: 'amber',
    confirmed: 'brand',
    checked_in: 'sky',
    completed: 'slate',
    cancelled: 'danger',
    expired: 'slate',
    rejected: 'danger',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    pending: 'Menunggu',
    paid: 'Lunas',
    failed: 'Gagal',
    expired: 'Kadaluarsa',
    refunded: 'Dikembalikan',
    partially_refunded: 'Dikembalikan sebagian',
};

export const PAYMENT_STATUS_TONES: Record<PaymentStatus, BadgeTone> = {
    pending: 'amber',
    paid: 'brand',
    failed: 'danger',
    expired: 'slate',
    refunded: 'sky',
    partially_refunded: 'sky',
};

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
    dp: 'DP',
    settlement: 'Pelunasan',
};

export const SLOT_STATUS_LABELS: Record<SlotStatus, string> = {
    available: 'Tersedia',
    held: 'Ditahan',
    booked: 'Dipesan',
    closed: 'Tutup',
    maintenance: 'Maintenance',
};
