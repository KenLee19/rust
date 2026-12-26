import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '../../lib/utils';

interface SelectProps extends Omit<ComponentProps<'select'>, 'children'> {
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}

export function Select({ label, error, hint, id, className, children, ...props }: SelectProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
        <div className="space-y-1.5">
            <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <select
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={errorId ?? hintId}
                className={cn(
                    'block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2',
                    error
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-slate-300 focus:border-brand-600 focus:ring-brand-100',
                    className,
                )}
                {...props}
            >
                {children}
            </select>
            {hint && !error && (
                <p id={hintId} className="text-xs text-slate-500">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="text-sm text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
