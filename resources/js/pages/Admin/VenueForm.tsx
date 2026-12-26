import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Field } from '../../components/ui/Field';
import { Select } from '../../components/ui/Select';
import { TextArea } from '../../components/ui/TextArea';
import { AdminLayout } from '../../layouts/AdminLayout';
import type { Venue } from '../../types';

const TIMEZONES = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'UTC'];

interface VenueFormProps {
    venue?: Venue;
}

export default function VenueForm({ venue }: VenueFormProps) {
    const editing = venue !== undefined;

    const { data, setData, post, put, processing, errors } = useForm({
        name: venue?.name ?? '',
        slug: venue?.slug ?? '',
        address: venue?.address ?? '',
        description: venue?.description ?? '',
        phone: venue?.phone ?? '',
        timezone: venue?.timezone ?? 'Asia/Jakarta',
        is_active: venue?.is_active ?? true,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editing) {
            put(`/admin/venues/${venue?.id}`, { preserveScroll: true });

            return;
        }

        post('/admin/venues');
    }

    return (
        <AdminLayout>
            <div className="mx-auto max-w-3xl space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        {editing ? 'Edit venue' : 'Add venue'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Venue details drive booking display and schedule time zones.
                    </p>
                </header>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <form onSubmit={submit} className="space-y-5">
                        <Field
                            label="Venue name"
                            name="name"
                            required
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            error={errors.name}
                        />

                        <Field
                            label="Slug"
                            name="slug"
                            required
                            hint="Lowercase letters, numbers, and dashes, for example padel-arena-jakarta."
                            value={data.slug}
                            onChange={(event) => setData('slug', event.target.value)}
                            error={errors.slug}
                        />

                        <TextArea
                            label="Address"
                            name="address"
                            required
                            value={data.address}
                            onChange={(event) => setData('address', event.target.value)}
                            error={errors.address}
                        />

                        <TextArea
                            label="Description"
                            name="description"
                            value={data.description}
                            onChange={(event) => setData('description', event.target.value)}
                            error={errors.description}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Contact phone"
                                name="phone"
                                type="tel"
                                value={data.phone}
                                onChange={(event) => setData('phone', event.target.value)}
                                error={errors.phone}
                            />
                            <Select
                                label="Time zone"
                                name="timezone"
                                required
                                value={data.timezone}
                                onChange={(event) => setData('timezone', event.target.value)}
                                error={errors.timezone}
                            >
                                {TIMEZONES.map((zone) => (
                                    <option key={zone} value={zone}>
                                        {zone}
                                    </option>
                                ))}
                            </Select>
                        </div>

                        <Checkbox
                            label="Venue is active"
                            name="is_active"
                            checked={data.is_active}
                            onChange={(event) => setData('is_active', event.target.checked)}
                            error={errors.is_active}
                        />

                        <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Saving…' : editing ? 'Save changes' : 'Create venue'}
                            </Button>
                            <Link
                                href="/admin/venues"
                                className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
