import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Brand } from '../components/Brand';
import { FlashMessages } from '../components/FlashMessages';
import { buttonClasses } from '../components/ui/Button';
import type { SharedProps } from '../types';

export function PublicLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" aria-label="PadelCourt home">
                        <Brand />
                    </Link>

                    <nav className="flex items-center gap-1.5 sm:gap-3" aria-label="Main navigation">
                        <Link
                            href="/"
                            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
                        >
                            Home
                        </Link>

                        {user ? (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                >
                                    Dashboard
                                </Link>
                                {auth.permissions.admin.viewDashboard && (
                                    <Link
                                        href="/admin"
                                        className={buttonClasses('secondary', 'sm', 'hidden sm:inline-flex')}
                                    >
                                        Admin
                                    </Link>
                                )}
                                <Link href="/logout" method="post" as="button" className={buttonClasses('ghost', 'sm')}>
                                    Sign out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className={buttonClasses('ghost', 'sm')}>
                                    Sign in
                                </Link>
                                <Link href="/register" className={buttonClasses('primary', 'sm')}>
                                    Get started
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="flex-1">
                <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
                    <FlashMessages />
                </div>
                {children}
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <Brand alwaysShowText />
                    <p>© {new Date().getFullYear()} PadelCourt. Book. Play. Repeat.</p>
                </div>
            </footer>
        </div>
    );
}
