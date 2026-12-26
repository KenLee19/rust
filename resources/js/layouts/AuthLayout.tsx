import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Brand } from '../components/Brand';
import { FlashMessages } from '../components/FlashMessages';

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-800 via-brand-900 to-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
                <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
                    <svg viewBox="0 0 600 800" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect
                            x="150"
                            y="80"
                            width="300"
                            height="640"
                            rx="18"
                            fill="none"
                            stroke="white"
                            strokeWidth="2"
                        />
                        <path d="M300 80v640M150 400h300" stroke="white" strokeWidth="2" />
                        <path d="M150 220h300M150 580h300" stroke="white" strokeWidth="1.5" opacity="0.5" />
                        <circle cx="420" cy="180" r="34" fill="#d6f26b" opacity="0.9" />
                    </svg>
                </div>

                <Link href="/" className="relative z-10 w-fit" aria-label="PadelCourt home">
                    <Brand alwaysShowText tone="light" />
                </Link>

                <div className="relative z-10 max-w-md space-y-5">
                    <p className="text-sm font-semibold tracking-[0.2em] text-accent-400 uppercase">PadelCourt</p>
                    <h1 className="text-4xl leading-tight font-semibold tracking-tight">
                        Book your court. Bring your game.
                    </h1>
                    <p className="text-base leading-relaxed text-brand-100/90">
                        Reserve padel courts in a few taps, keep track of every booking, and let your club run
                        operations from one calm dashboard.
                    </p>
                    <ul className="space-y-2 text-sm text-brand-100/85">
                        <li className="flex items-center gap-2.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                            Clear schedules and real-time availability
                        </li>
                        <li className="flex items-center gap-2.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                            Transparent pricing and payment status
                        </li>
                        <li className="flex items-center gap-2.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                            One workspace for players and club staff
                        </li>
                    </ul>
                </div>

                <p className="relative z-10 text-xs text-brand-200/70">
                    © {new Date().getFullYear()} PadelCourt. All rights reserved.
                </p>
            </aside>

            <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
                <div className="w-full max-w-md">
                    <div className="mb-8 lg:hidden">
                        <Link href="/" aria-label="PadelCourt home">
                            <Brand alwaysShowText />
                        </Link>
                    </div>

                    <FlashMessages />

                    <div className="mb-8 space-y-2">
                        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h2>
                        <p className="text-sm leading-relaxed text-slate-600">{subtitle}</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">{children}</div>
                </div>
            </div>
        </div>
    );
}
