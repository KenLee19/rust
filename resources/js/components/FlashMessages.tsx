import { usePage } from '@inertiajs/react';

import type { FlashProps, SharedProps } from '../types';

export function FlashMessages() {
    const page = usePage<SharedProps>();
    const flash = page.flash as FlashProps;
    const status = typeof flash.status === 'string' ? flash.status : page.props.status;

    if (!status) {
        return null;
    }

    return (
        <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900"
        >
            <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path
                    d="m8.5 12.2 2.3 2.3 4.7-4.9"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span>{status}</span>
        </div>
    );
}
