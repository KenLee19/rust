import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Badge } from '../../components/Badge';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Field } from '../../components/ui/Field';
import { Select } from '../../components/ui/Select';
import { AdminLayout } from '../../layouts/AdminLayout';
import { DAY_LABELS, minutesToTimeInput, timeInputToMinutes } from '../../lib/utils';
import type { OperatingHour, SharedProps, Venue } from '../../types';

interface OperatingHoursProps {
    hours: OperatingHour[];
    venues: Venue[];
}

export default function OperatingHours({ hours, venues }: OperatingHoursProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;

    const create = useForm({
        venue_id: venues[0]?.id ?? 0,
        day_of_week: 1,
        opens_minutes: 420,
        closes_minutes: 1320,
        is_closed: false,
    });

    function submitCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        create.post('/admin/operating-hours', { preserveScroll: true });
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Operating hours
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Weekly opening windows per venue. Booking slots in later phases respect these hours.
                    </p>
                </header>

                {canManage && venues.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Add weekly schedule</h2>
                        <form onSubmit={submitCreate} className="mt-4 grid items-end gap-5 sm:grid-cols-5">
                            <Select
                                label="Venue"
                                name="venue_id"
                                required
                                value={create.data.venue_id}
                                onChange={(event) => create.setData('venue_id', Number(event.target.value))}
                                error={create.errors.venue_id}
                            >
                                {venues.map((venue) => (
                                    <option key={venue.id} value={venue.id}>
                                        {venue.name}
                                    </option>
                                ))}
                            </Select>
                            <Select
                                label="Day"
                                name="day_of_week"
                                required
                                value={create.data.day_of_week}
                                onChange={(event) => create.setData('day_of_week', Number(event.target.value))}
                                error={create.errors.day_of_week}
                            >
                                {DAY_LABELS.map((day, index) => (
                                    <option key={day} value={index}>
                                        {day}
                                    </option>
                                ))}
                            </Select>
                            <Field
                                label="Opens at"
                                name="opens_minutes"
                                type="time"
                                required
                                value={minutesToTimeInput(create.data.opens_minutes)}
                                onChange={(event) =>
                                    create.setData('opens_minutes', timeInputToMinutes(event.target.value))
                                }
                                error={create.errors.opens_minutes}
                            />
                            <Field
                                label="Closes at"
                                name="closes_minutes"
                                type="time"
                                required
                                value={minutesToTimeInput(create.data.closes_minutes)}
                                onChange={(event) =>
                                    create.setData('closes_minutes', timeInputToMinutes(event.target.value))
                                }
                                error={create.errors.closes_minutes}
                            />
                            <div className="space-y-3">
                                <Checkbox
                                    label="Closed all day"
                                    name="is_closed"
                                    checked={create.data.is_closed}
                                    onChange={(event) => create.setData('is_closed', event.target.checked)}
                                    error={create.errors.is_closed}
                                />
                                <Button type="submit" disabled={create.processing}>
                                    {create.processing ? 'Saving…' : 'Add hours'}
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {hours.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No schedules yet.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {canManage
                                ? 'Add the weekly operating windows for each venue.'
                                : 'Operating hours will appear once an administrator sets them.'}
                        </p>
                    </section>
                ) : (
                    <div className="space-y-4">
                        {hours.map((hour) => (
                            <HourRow key={hour.id} hour={hour} canManage={canManage} venues={venues} />
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

interface HourRowProps {
    hour: OperatingHour;
    canManage: boolean;
    venues: Venue[];
}

function HourRow({ hour, canManage, venues }: HourRowProps) {
    const form = useForm({
        venue_id: hour.venue_id,
        day_of_week: hour.day_of_week,
        opens_minutes: hour.opens_minutes,
        closes_minutes: hour.closes_minutes,
        is_closed: hour.is_closed,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/admin/operating-hours/${hour.id}`, { preserveScroll: true });
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <form onSubmit={submit} className="grid items-end gap-5 sm:grid-cols-6">
                <Select
                    label="Venue"
                    name={`venue_id-${hour.id}`}
                    required
                    disabled={!canManage}
                    value={form.data.venue_id}
                    onChange={(event) => form.setData('venue_id', Number(event.target.value))}
                    error={form.errors.venue_id}
                >
                    {venues.map((venue) => (
                        <option key={venue.id} value={venue.id}>
                            {venue.name}
                        </option>
                    ))}
                </Select>
                <Select
                    label="Day"
                    name={`day_of_week-${hour.id}`}
                    required
                    disabled={!canManage}
                    value={form.data.day_of_week}
                    onChange={(event) => form.setData('day_of_week', Number(event.target.value))}
                    error={form.errors.day_of_week}
                >
                    {DAY_LABELS.map((day, index) => (
                        <option key={day} value={index}>
                            {day}
                        </option>
                    ))}
                </Select>
                <Field
                    label="Opens at"
                    name={`opens-${hour.id}`}
                    type="time"
                    required
                    disabled={!canManage}
                    value={minutesToTimeInput(form.data.opens_minutes)}
                    onChange={(event) => form.setData('opens_minutes', timeInputToMinutes(event.target.value))}
                    error={form.errors.opens_minutes}
                />
                <Field
                    label="Closes at"
                    name={`closes-${hour.id}`}
                    type="time"
                    required
                    disabled={!canManage}
                    value={minutesToTimeInput(form.data.closes_minutes)}
                    onChange={(event) => form.setData('closes_minutes', timeInputToMinutes(event.target.value))}
                    error={form.errors.closes_minutes}
                />
                <Checkbox
                    label="Closed"
                    name={`is_closed-${hour.id}`}
                    disabled={!canManage}
                    checked={form.data.is_closed}
                    onChange={(event) => form.setData('is_closed', event.target.checked)}
                    error={form.errors.is_closed}
                />
                {canManage ? (
                    <div className="flex gap-2">
                        <Button type="submit" size="sm" disabled={form.processing}>
                            Save
                        </Button>
                        <Link
                            href={`/admin/operating-hours/${hour.id}`}
                            method="delete"
                            as="button"
                            className={buttonClasses('danger', 'sm')}
                        >
                            Remove
                        </Link>
                    </div>
                ) : (
                    <Badge tone={hour.is_closed ? 'slate' : 'brand'}>{hour.is_closed ? 'Closed' : 'Open'}</Badge>
                )}
            </form>
        </section>
    );
}
