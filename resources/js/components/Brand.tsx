import { cn } from '../lib/utils';

interface BrandProps {
    className?: string;
    alwaysShowText?: boolean;
    tone?: 'default' | 'light';
}

export function Brand({ className, alwaysShowText = false, tone = 'default' }: BrandProps) {
    return (
        <span className={cn('inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight', className)}>
            <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
                <rect
                    width="40"
                    height="40"
                    rx="11"
                    className={tone === 'light' ? 'fill-brand-500' : 'fill-brand-700'}
                />
                <rect
                    x="8"
                    y="8"
                    width="24"
                    height="24"
                    rx="2"
                    fill="none"
                    stroke="white"
                    strokeWidth="1.6"
                    opacity="0.92"
                />
                <path d="M20 8v24M8 20h24" stroke="white" strokeWidth="1.4" opacity="0.7" />
                <path d="M8 13h24M8 27h24" stroke="white" strokeWidth="1.4" opacity="0.45" />
                <circle cx="28.5" cy="11.5" r="3.5" className="fill-accent-400" />
            </svg>
            <span
                className={cn(
                    !alwaysShowText && 'hidden sm:inline',
                    tone === 'light' ? 'text-white' : 'text-slate-900',
                )}
            >
                Padel<span className={tone === 'light' ? 'text-accent-400' : 'text-brand-600'}>Court</span>
            </span>
        </span>
    );
}
