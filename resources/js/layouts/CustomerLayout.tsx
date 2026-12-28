import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Brand } from '../components/Brand';
import { FlashMessages } from '../components/FlashMessages';
import {
    ArrowRightIcon,
    CalendarIcon,
    ClockIcon,
    HomeIcon,
    LogOutIcon,
    ShieldIcon,
    UserIcon,
} from '../components/icons';
import { buttonClasses } from '../components/ui/Button';
import { cn, formatRole, initials } from '../lib/utils';
import type { SharedProps } from '../types';

interface NavItem {
    label: string;
    href: string;
    icon: typeof HomeIcon;
    active: boolean;
}

export function CustomerLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedProps>();
    const { auth } = page.props;
    const user = auth.user;
    const path = page.url.split('?')[0];

    if (!user) {
        return null;
    }

    const navItems: NavItem[] = [
        { label: 'Dashboard', href: '/dashboard', icon: HomeIcon, active: path === '/dashboard' },
        {
            label: 'Booking',
            href: '/booking',
            icon: CalendarIcon,
            active: path === '/booking' || path.startsWith('/booking/'),
        },
        { label: 'My bookings', href: '/my-bookings', icon: ClockIcon, active: path === '/my-bookings' },
        { label: 'Profile', href: '/profile', icon: UserIcon, active: path === '/profile' },
    ];

    if (auth.permissions.admin.viewDashboard) {
        navItems.push({
            label: 'Admin console',
            href: '/admin',
            icon: ShieldIcon,
            active: path.startsWith('/admin'),
        });
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
            <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
                <div className="flex h-16 items-center border-b border-slate-200 px-6">
                    <Link href="/" aria-label="PadelCourt home">
                        <Brand alwaysShowText />
                    </Link>
                </div>

                <nav className="flex-1 space-y-1 p-4" aria-label="Customer navigation">
                    {navItems.map((item) => (
                        <NavLink key={item.href} item={item} />
                    ))}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                            {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                            <p className="truncate text-xs text-slate-500">{formatRole(user.role)}</p>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className={buttonClasses('ghost', 'sm', 'w-full justify-start text-slate-600')}
                    >
                        <LogOutIcon className="h-4 w-4" />
                        Sign out
                    </Link>
                </div>
            </aside>

            <div className="flex min-h-screen flex-1 flex-col">
                <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:hidden">
                    <Link href="/" aria-label="PadelCourt home">
                        <Brand alwaysShowText />
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className={buttonClasses('ghost', 'sm', 'text-slate-600')}
                    >
                        <LogOutIcon className="h-4 w-4" />
                        Sign out
                    </Link>
                </header>

                <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                                item.active
                                    ? 'bg-brand-50 text-brand-800'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    ))}
                </div>

                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
                    <div className="mx-auto w-full max-w-5xl">
                        <FlashMessages />
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

function NavLink({ item }: { item: NavItem }) {
    return (
        <Link
            href={item.href}
            className={cn(
                'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                item.active ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )}
        >
            <item.icon className={cn('h-5 w-5', item.active ? 'text-brand-600' : 'text-slate-400')} />
            {item.label}
            {item.active && <ArrowRightIcon className="ml-auto h-4 w-4 text-brand-500" />}
        </Link>
    );
}
