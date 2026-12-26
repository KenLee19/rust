import { Link, usePage } from '@inertiajs/react';

import { CourtIllustration } from '../components/CourtIllustration';
import { ArrowRightIcon, CalendarIcon, CardIcon, ShieldIcon } from '../components/icons';
import { buttonClasses } from '../components/ui/Button';
import { PublicLayout } from '../layouts/PublicLayout';
import type { SharedProps } from '../types';

export default function Home() {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <PublicLayout>
            <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-brand-50/40 to-slate-50">
                <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
                    <div className="space-y-7">
                        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-800 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-brand-500" />
                            Padel court booking & club management
                        </span>

                        <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                            Book your court.
                            <br />
                            Bring your <span className="font-serif font-normal text-brand-700 italic">game</span>.
                        </h1>

                        <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                            Find a time that fits, reserve your padel court, and keep every match organized. One place
                            for players, staff, and club administrators.
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            {user ? (
                                <>
                                    <Link href="/dashboard" className={buttonClasses('primary', 'lg')}>
                                        Go to dashboard
                                        <ArrowRightIcon className="h-4 w-4" />
                                    </Link>
                                    {auth.permissions.admin.viewDashboard && (
                                        <Link href="/admin" className={buttonClasses('secondary', 'lg')}>
                                            Open admin console
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <>
                                    <Link href="/register" className={buttonClasses('primary', 'lg')}>
                                        Create an account
                                        <ArrowRightIcon className="h-4 w-4" />
                                    </Link>
                                    <Link href="/login" className={buttonClasses('secondary', 'lg')}>
                                        Sign in
                                    </Link>
                                </>
                            )}
                        </div>

                        <ul className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-6">
                            {[
                                'Real-time court availability',
                                'Secure customer accounts',
                                'Dedicated admin workspace',
                            ].map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
                                            <path
                                                d="m2.5 6.2 2.1 2.1 4.9-4.8"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <CourtIllustration />
                </div>
            </section>

            <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
                <div className="max-w-2xl">
                    <p className="text-sm font-semibold tracking-[0.18em] text-brand-700 uppercase">
                        Everything in sync
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                        A calmer way to run and book courts
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                        From the first available slot to the final payment status, PadelCourt keeps players and club
                        teams looking at the same clear picture.
                    </p>
                </div>

                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    <FeatureCard
                        icon={<CalendarIcon className="h-5 w-5" />}
                        title="Clear availability"
                        description="See open slots at a glance, pick your date and duration, and lock in a court without back-and-forth messages."
                    />
                    <FeatureCard
                        icon={<CardIcon className="h-5 w-5" />}
                        title="Transparent payments"
                        description="Booking totals, down payments, and outstanding balances are calculated on the backend and easy to follow."
                    />
                    <FeatureCard
                        icon={<ShieldIcon className="h-5 w-5" />}
                        title="Role-aware access"
                        description="Customers manage their own bookings, staff handle daily operations, and administrators configure the club."
                    />
                </div>
            </section>

            <section className="border-y border-slate-200 bg-white">
                <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
                    <div className="rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-8">
                        <span className="inline-flex rounded-xl bg-brand-700 p-2.5 text-white">
                            <CalendarIcon className="h-5 w-5" />
                        </span>
                        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">For players</h3>
                        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                            <li>Create your account and keep your contact details up to date.</li>
                            <li>Browse courts, compare schedules, and choose a slot that works for you.</li>
                            <li>Follow every booking, payment status, and upcoming match in one place.</li>
                        </ul>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
                        <span className="inline-flex rounded-xl bg-slate-900 p-2.5 text-white">
                            <ShieldIcon className="h-5 w-5" />
                        </span>
                        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">For club teams</h3>
                        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                            <li>Manage courts, operating hours, pricing rules, and closures centrally.</li>
                            <li>Review bookings, calendars, and manual payment verification from one dashboard.</li>
                            <li>Give staff the daily tools they need without exposing sensitive settings.</li>
                        </ul>
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
                <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                    <div>
                        <p className="text-sm font-semibold tracking-[0.18em] text-brand-700 uppercase">How it works</p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                            From sign-up to match day in three steps
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-slate-600">
                            Start with your PadelCourt account today. Court discovery and online booking are rolling out
                            next, using the same profile and layout.
                        </p>
                    </div>

                    <ol className="space-y-4">
                        <Step
                            number="01"
                            title="Create your account"
                            description="Register as a customer with your name, email, and phone number. Administrators and staff sign in to their own workspace."
                        />
                        <Step
                            number="02"
                            title="Choose your court and time"
                            description="Browse open slots, pick a duration that suits your match, and confirm the booking details in a few taps."
                        />
                        <Step
                            number="03"
                            title="Pay and play"
                            description="Follow your payment status, arrive at the venue, and come back anytime to review past and upcoming bookings."
                        />
                    </ol>
                </div>
            </section>

            <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-slate-950 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
                    <div
                        className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-accent-400/20 blur-3xl"
                        aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                        <div className="max-w-xl space-y-2">
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Ready for your next match?
                            </h2>
                            <p className="text-base leading-relaxed text-brand-100/90">
                                {user
                                    ? 'Your account is ready. Head to your dashboard to review your profile and get set for booking.'
                                    : 'Create your PadelCourt account and be first on court when booking opens.'}
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                            {user ? (
                                <Link
                                    href="/dashboard"
                                    className={buttonClasses(
                                        'primary',
                                        'lg',
                                        'bg-white text-brand-900 hover:bg-brand-50',
                                    )}
                                >
                                    Go to dashboard
                                    <ArrowRightIcon className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/register"
                                        className={buttonClasses(
                                            'primary',
                                            'lg',
                                            'bg-white text-brand-900 hover:bg-brand-50',
                                        )}
                                    >
                                        Create an account
                                        <ArrowRightIcon className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        href="/login"
                                        className={buttonClasses(
                                            'ghost',
                                            'lg',
                                            'text-white ring-1 ring-white/30 ring-inset hover:bg-white/10',
                                        )}
                                    >
                                        Sign in
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                {icon}
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
        </article>
    );
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
    return (
        <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-accent-400">
                {number}
            </span>
            <div>
                <h3 className="text-base font-semibold text-slate-950">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
        </li>
    );
}
