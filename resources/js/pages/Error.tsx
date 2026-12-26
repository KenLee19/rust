import { Link } from '@inertiajs/react';

import { Brand } from '../components/Brand';
import { buttonClasses } from '../components/ui/Button';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-12 text-slate-900">
            <Link href="/" aria-label="PadelCourt home" className="mb-10">
                <Brand alwaysShowText />
            </Link>

            <main className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
                <p className="font-serif text-6xl leading-none text-brand-700 italic">{error.status}</p>
                <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-950">
                    {error.status === 404
                        ? 'Page not found'
                        : error.status === 403
                          ? 'Access denied'
                          : 'Something went wrong'}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {error.status === 403
                        ? 'You do not have permission to view this page. If you believe this is a mistake, sign in with an account that has access.'
                        : error.message}
                </p>
                <Link href="/" className={buttonClasses('primary', 'md', 'mt-6')}>
                    Back to home
                </Link>
            </main>
        </div>
    );
}
