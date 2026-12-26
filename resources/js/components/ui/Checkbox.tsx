import { useId, type ComponentProps } from 'react';

import { cn } from '../../lib/utils';

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
    label: string;
    error?: string;
}

export function Checkbox({ label, error, id, className, ...props }: CheckboxProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <div className="space-y-1.5">
            <label htmlFor={inputId} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <input
                    id={inputId}
                    type="checkbox"
                    value="true"
                    className={cn(
                        'h-4 w-4 rounded border-slate-300 text-brand-700 shadow-sm focus:ring-brand-200',
                        className,
                    )}
                    {...props}
                />
                {label}
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}
