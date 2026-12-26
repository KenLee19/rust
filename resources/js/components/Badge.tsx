import type { ReactNode } from 'react';

import { cn } from '../lib/utils';

type BadgeTone = 'brand' | 'amber' | 'sky' | 'slate';

const TONES: Record<BadgeTone, string> = {
    brand: 'border-brand-200 bg-brand-50 text-brand-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    sky: 'border-sky-200 bg-sky-50 text-sky-800',
    slate: 'border-slate-200 bg-slate-100 text-slate-600',
};

export function Badge({
    children,
    tone = 'slate',
    className,
}: {
    children: ReactNode;
    tone?: BadgeTone;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
                TONES[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
