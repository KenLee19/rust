import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Badge } from '../../components/Badge';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Field } from '../../components/ui/Field';
import { Select } from '../../components/ui/Select';
import { AdminLayout } from '../../layouts/AdminLayout';
import { DAY_LABELS, formatRupiah, minutesToTimeInput, timeInputToMinutes } from '../../lib/utils';
import type { Court, PricingRule, SharedProps } from '../../types';

type EmptyOrNumber = '' | number;

function toMinutesOrEmpty(value: string): EmptyOrNumber {
    return value === '' ? '' : timeInputToMinutes(value);
}

interface PricingRulesProps {
    rules: PricingRule[];
    courts: Court[];
}

export default function PricingRules({ rules, courts }: PricingRulesProps) {
    const canManage = usePage<SharedProps>().props.auth.permissions.admin.manage;

    const create = useForm({
        court_id: '' as EmptyOrNumber,
        day_of_week: '' as EmptyOrNumber,
        starts_minutes: '' as EmptyOrNumber,
        closes_minutes: '' as EmptyOrNumber,
        price_per_hour: 200000,
        effective_from: '',
        effective_until: '',
        is_active: true,
    });

    function submitCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        create.post('/admin/pricing-rules', { preserveScroll: true });
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header>
                    <p className="text-sm font-semibold text-brand-700">Venue management</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Pricing rules
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Hourly prices per court or period. Booking totals in later phases are computed from these rules.
                    </p>
                </header>

                {canManage && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-950">Add pricing rule</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Leave court, day, or window empty to price every court, day, or hour alike.
                        </p>
                        <form onSubmit={submitCreate} className="mt-4 grid items-end gap-5 sm:grid-cols-4">
                            <Select
                                label="Court"
                                name="court_id"
                                value={create.data.court_id}
                                onChange={(event) =>
                                    create.setData(
                                        'court_id',
                                        event.target.value === '' ? '' : Number(event.target.value),
                                    )
                                }
                                error={create.errors.court_id}
                            >
                                <option value="">All courts</option>
                                {courts.map((court) => (
                                    <option key={court.id} value={court.id}>
                                        {court.name} ({court.code})
                                    </option>
                                ))}
                            </Select>
                            <Select
                                label="Day"
                                name="day_of_week"
                                value={create.data.day_of_week}
                                onChange={(event) =>
                                    create.setData(
                                        'day_of_week',
                                        event.target.value === '' ? '' : Number(event.target.value),
                                    )
                                }
                                error={create.errors.day_of_week}
                            >
                                <option value="">Any day</option>
                                {DAY_LABELS.map((day, index) => (
                                    <option key={day} value={index}>
                                        {day}
                                    </option>
                                ))}
                            </Select>
                            <Field
                                label="From"
                                name="starts_minutes"
                                type="time"
                                value={
                                    create.data.starts_minutes === ''
                                        ? ''
                                        : minutesToTimeInput(create.data.starts_minutes)
                                }
                                onChange={(event) =>
                                    create.setData('starts_minutes', toMinutesOrEmpty(event.target.value))
                                }
                                error={create.errors.starts_minutes}
                            />
                            <Field
                                label="Until"
                                name="closes_minutes"
                                type="time"
                                value={
                                    create.data.closes_minutes === ''
                                        ? ''
                                        : minutesToTimeInput(create.data.closes_minutes)
                                }
                                onChange={(event) =>
                                    create.setData('closes_minutes', toMinutesOrEmpty(event.target.value))
                                }
                                error={create.errors.closes_minutes}
                            />
                            <Field
                                label="Price per hour (Rp)"
                                name="price_per_hour"
                                type="number"
                                min={1}
                                required
                                value={String(create.data.price_per_hour)}
                                onChange={(event) => create.setData('price_per_hour', Number(event.target.value))}
                                error={create.errors.price_per_hour}
                            />
                            <Field
                                label="Effective from"
                                name="effective_from"
                                type="date"
                                required
                                value={create.data.effective_from}
                                onChange={(event) => create.setData('effective_from', event.target.value)}
                                error={create.errors.effective_from}
                            />
                            <Field
                                label="Effective until"
                                name="effective_until"
                                type="date"
                                value={create.data.effective_until}
                                onChange={(event) => create.setData('effective_until', event.target.value)}
                                error={create.errors.effective_until}
                            />
                            <div className="space-y-3">
                                <Checkbox
                                    label="Active"
                                    name="is_active"
                                    checked={create.data.is_active}
                                    onChange={(event) => create.setData('is_active', event.target.checked)}
                                    error={create.errors.is_active}
                                />
                                <Button type="submit" disabled={create.processing}>
                                    {create.processing ? 'Saving…' : 'Add rule'}
                                </Button>
                            </div>
                        </form>
                    </section>
                )}

                {rules.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">No pricing rules yet.</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {canManage
                                ? 'Add rules so future bookings have prices to compute from.'
                                : 'Pricing will appear once an administrator defines it.'}
                        </p>
                    </section>
                ) : (
                    <div className="space-y-4">
                        {rules.map((rule) => (
                            <RuleRow key={rule.id} rule={rule} courts={courts} canManage={canManage} />
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

interface RuleRowProps {
    rule: PricingRule;
    courts: Court[];
    canManage: boolean;
}

function RuleRow({ rule, courts, canManage }: RuleRowProps) {
    const form = useForm({
        court_id: (rule.court_id ?? '') as EmptyOrNumber,
        day_of_week: (rule.day_of_week ?? '') as EmptyOrNumber,
        starts_minutes: (rule.starts_minutes ?? '') as EmptyOrNumber,
        closes_minutes: (rule.closes_minutes ?? '') as EmptyOrNumber,
        price_per_hour: rule.price_per_hour,
        effective_from: rule.effective_from.slice(0, 10),
        effective_until: rule.effective_until?.slice(0, 10) ?? '',
        is_active: rule.is_active,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/admin/pricing-rules/${rule.id}`, { preserveScroll: true });
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="font-semibold text-slate-900">{formatRupiah(rule.price_per_hour)} / hour</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {rule.court?.name ?? 'All courts'} ·{' '}
                        {rule.day_of_week === null ? 'Any day' : DAY_LABELS[rule.day_of_week]} ·{' '}
                        {rule.starts_minutes === null || rule.closes_minutes === null
                            ? 'All day'
                            : `${minutesToTimeInput(rule.starts_minutes)}–${minutesToTimeInput(rule.closes_minutes)}`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Effective {rule.effective_from.slice(0, 10)}
                        {rule.effective_until ? ` until ${rule.effective_until.slice(0, 10)}` : ''}
                    </p>
                </div>
                <Badge tone={rule.is_active ? 'brand' : 'slate'}>{rule.is_active ? 'Active' : 'Inactive'}</Badge>
            </div>

            {canManage && (
                <form onSubmit={submit} className="mt-5 grid items-end gap-5 sm:grid-cols-4">
                    <Select
                        label="Court"
                        name={`court_id-${rule.id}`}
                        value={form.data.court_id}
                        onChange={(event) =>
                            form.setData('court_id', event.target.value === '' ? '' : Number(event.target.value))
                        }
                        error={form.errors.court_id}
                    >
                        <option value="">All courts</option>
                        {courts.map((court) => (
                            <option key={court.id} value={court.id}>
                                {court.name} ({court.code})
                            </option>
                        ))}
                    </Select>
                    <Select
                        label="Day"
                        name={`day_of_week-${rule.id}`}
                        value={form.data.day_of_week}
                        onChange={(event) =>
                            form.setData('day_of_week', event.target.value === '' ? '' : Number(event.target.value))
                        }
                        error={form.errors.day_of_week}
                    >
                        <option value="">Any day</option>
                        {DAY_LABELS.map((day, index) => (
                            <option key={day} value={index}>
                                {day}
                            </option>
                        ))}
                    </Select>
                    <Field
                        label="From"
                        name={`starts_minutes-${rule.id}`}
                        type="time"
                        value={form.data.starts_minutes === '' ? '' : minutesToTimeInput(form.data.starts_minutes)}
                        onChange={(event) => form.setData('starts_minutes', toMinutesOrEmpty(event.target.value))}
                        error={form.errors.starts_minutes}
                    />
                    <Field
                        label="Until"
                        name={`closes_minutes-${rule.id}`}
                        type="time"
                        value={form.data.closes_minutes === '' ? '' : minutesToTimeInput(form.data.closes_minutes)}
                        onChange={(event) => form.setData('closes_minutes', toMinutesOrEmpty(event.target.value))}
                        error={form.errors.closes_minutes}
                    />
                    <Field
                        label="Price per hour (Rp)"
                        name={`price_per_hour-${rule.id}`}
                        type="number"
                        min={1}
                        required
                        value={String(form.data.price_per_hour)}
                        onChange={(event) => form.setData('price_per_hour', Number(event.target.value))}
                        error={form.errors.price_per_hour}
                    />
                    <Field
                        label="Effective from"
                        name={`effective_from-${rule.id}`}
                        type="date"
                        required
                        value={form.data.effective_from}
                        onChange={(event) => form.setData('effective_from', event.target.value)}
                        error={form.errors.effective_from}
                    />
                    <Field
                        label="Effective until"
                        name={`effective_until-${rule.id}`}
                        type="date"
                        value={form.data.effective_until}
                        onChange={(event) => form.setData('effective_until', event.target.value)}
                        error={form.errors.effective_until}
                    />
                    <div className="space-y-3">
                        <Checkbox
                            label="Active"
                            name={`is_active-${rule.id}`}
                            checked={form.data.is_active}
                            onChange={(event) => form.setData('is_active', event.target.checked)}
                            error={form.errors.is_active}
                        />
                        <div className="flex gap-2">
                            <Button type="submit" size="sm" disabled={form.processing}>
                                Save
                            </Button>
                            <Link
                                href={`/admin/pricing-rules/${rule.id}`}
                                method="delete"
                                as="button"
                                className={buttonClasses('danger', 'sm')}
                            >
                                Delete
                            </Link>
                        </div>
                    </div>
                </form>
            )}
        </section>
    );
}
