import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Badge } from '../../components/Badge';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Field } from '../../components/ui/Field';
import { Select } from '../../components/ui/Select';
import { TextArea } from '../../components/ui/TextArea';
import { AdminLayout } from '../../layouts/AdminLayout';
import type { Court, CourtStatus, Facility, Venue } from '../../types';

const STATUS_OPTIONS: Array<{ value: CourtStatus; label: string }> = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'maintenance', label: 'Maintenance' },
];

interface CourtFormProps {
    court?: Court;
    venues: Venue[];
    facilities: Facility[];
}

export default function CourtForm({ court, venues, facilities }: CourtFormProps) {
    const editing = court !== undefined;

    const { data, setData, post, put, processing, errors } = useForm({
        venue_id: court?.venue_id ?? venues[0]?.id ?? 0,
        name: court?.name ?? '',
        code: court?.code ?? '',
        description: court?.description ?? '',
        hourly_price: court?.hourly_price ?? 200000,
        status: (court?.status ?? 'active') as CourtStatus,
        facility_ids: (court?.facilities ?? []).map((facility) => facility.id),
    });

    const upload = useForm<{ photo: File | null }>({ photo: null });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editing) {
            put(`/admin/courts/${court?.id}`, { preserveScroll: true });

            return;
        }

        post('/admin/courts');
    }

    function submitUpload(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!court || !upload.data.photo) {
            return;
        }

        upload.post(`/admin/courts/${court.id}/images`, {
            preserveScroll: true,
            onSuccess: () => upload.reset(),
        });
    }

    function toggleFacility(id: number, checked: boolean) {
        setData(
            'facility_ids',
            checked ? [...data.facility_ids, id] : data.facility_ids.filter((facilityId) => facilityId !== id),
        );
    }

    return (
        <AdminLayout>
            <div className="mx-auto max-w-4xl space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        {editing ? 'Edit court' : 'Add court'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Court records feed availability, pricing, and photo galleries.
                    </p>
                </header>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Court name"
                                name="name"
                                required
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                error={errors.name}
                            />
                            <Field
                                label="Court code"
                                name="code"
                                required
                                hint="Unique shorthand, for example COURT-A."
                                value={data.code}
                                onChange={(event) => setData('code', event.target.value)}
                                error={errors.code}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                            <Select
                                label="Venue"
                                name="venue_id"
                                required
                                value={data.venue_id}
                                onChange={(event) => setData('venue_id', Number(event.target.value))}
                                error={errors.venue_id}
                            >
                                {venues.map((venue) => (
                                    <option key={venue.id} value={venue.id}>
                                        {venue.name}
                                    </option>
                                ))}
                            </Select>
                            <Field
                                label="Hourly price (Rp)"
                                name="hourly_price"
                                type="number"
                                min={1}
                                required
                                hint="Whole rupiah, no decimals."
                                value={String(data.hourly_price)}
                                onChange={(event) => setData('hourly_price', Number(event.target.value))}
                                error={errors.hourly_price}
                            />
                            <Select
                                label="Status"
                                name="status"
                                required
                                value={data.status}
                                onChange={(event) => setData('status', event.target.value as CourtStatus)}
                                error={errors.status}
                            >
                                {STATUS_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </Select>
                        </div>

                        <TextArea
                            label="Description"
                            name="description"
                            value={data.description}
                            onChange={(event) => setData('description', event.target.value)}
                            error={errors.description}
                        />

                        {facilities.length > 0 && (
                            <fieldset className="space-y-2">
                                <legend className="text-sm font-medium text-slate-700">Facilities</legend>
                                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                    {facilities.map((facility) => (
                                        <Checkbox
                                            key={facility.id}
                                            label={facility.name}
                                            checked={data.facility_ids.includes(facility.id)}
                                            onChange={(event) => toggleFacility(facility.id, event.target.checked)}
                                        />
                                    ))}
                                </div>
                                {errors.facility_ids && <p className="text-sm text-red-600">{errors.facility_ids}</p>}
                            </fieldset>
                        )}

                        <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Saving…' : editing ? 'Save changes' : 'Create court'}
                            </Button>
                            <Link
                                href="/admin/courts"
                                className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </section>

                {editing && court && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Court photos</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Upload court shots and curate the gallery customers see before booking.
                        </p>

                        <form onSubmit={submitUpload} className="mt-5 flex flex-wrap items-end gap-3">
                            <Field
                                label="Photo"
                                name="photo"
                                type="file"
                                accept="image/*"
                                onChange={(event) => upload.setData('photo', event.target.files?.[0] ?? null)}
                                error={upload.errors.photo}
                            />
                            <Button type="submit" disabled={upload.processing || !upload.data.photo}>
                                {upload.processing ? 'Uploading…' : 'Upload photo'}
                            </Button>
                        </form>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {(court.images ?? []).map((image) => (
                                <figure
                                    key={image.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                                >
                                    <img
                                        src={`/storage/${image.image_path}`}
                                        alt={`${court.name} photo`}
                                        className="h-40 w-full object-cover"
                                    />
                                    <figcaption className="flex items-center justify-between gap-2 px-4 py-3">
                                        <Badge tone="slate">#{image.sort_order}</Badge>
                                        <Link
                                            href={`/admin/courts/${court.id}/images/${image.id}`}
                                            method="delete"
                                            as="button"
                                            className={buttonClasses('danger', 'sm')}
                                        >
                                            Remove
                                        </Link>
                                    </figcaption>
                                </figure>
                            ))}
                            {(court.images ?? []).length === 0 && (
                                <p className="text-sm text-slate-500">No photos uploaded yet.</p>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}
