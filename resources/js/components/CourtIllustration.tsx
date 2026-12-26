export function CourtIllustration() {
    return (
        <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-brand-400/20 blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/50 bg-gradient-to-br from-brand-700 via-brand-800 to-slate-950 p-4 shadow-2xl shadow-brand-900/20 sm:p-6">
                <svg
                    viewBox="0 0 480 360"
                    className="w-full"
                    role="img"
                    aria-label="Top-down illustration of a padel court"
                >
                    <defs>
                        <linearGradient id="court-surface" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#1fb584" />
                            <stop offset="100%" stopColor="#0f5c46" />
                        </linearGradient>
                    </defs>

                    <rect x="24" y="24" width="432" height="312" rx="28" fill="url(#court-surface)" />
                    <rect
                        x="24"
                        y="24"
                        width="432"
                        height="312"
                        rx="28"
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                    />

                    <rect
                        x="96"
                        y="64"
                        width="288"
                        height="232"
                        rx="8"
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.9"
                        strokeWidth="3"
                    />
                    <path d="M240 64v232" stroke="white" strokeOpacity="0.75" strokeWidth="2.5" />
                    <path d="M96 180h288" stroke="white" strokeOpacity="0.55" strokeWidth="2" />
                    <path d="M96 104h288M96 256h288" stroke="white" strokeOpacity="0.55" strokeWidth="2" />

                    <path
                        d="M240 108v144"
                        stroke="#d6f26b"
                        strokeWidth="3"
                        strokeDasharray="7 7"
                        strokeLinecap="round"
                    />

                    <path
                        d="M62 118h34M62 242h34M384 118h34M384 242h34"
                        stroke="white"
                        strokeOpacity="0.45"
                        strokeWidth="6"
                        strokeLinecap="round"
                    />

                    <circle cx="384" cy="86" r="14" fill="#d6f26b" />
                    <path d="M378 86c2-4 7-5 11-2" stroke="#0f5c46" strokeWidth="1.8" strokeLinecap="round" />
                </svg>

                <div className="absolute top-6 right-6 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-lg backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-brand-500" />
                    Slot available · 19:00
                </div>

                <div className="absolute bottom-6 left-6 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Court 02</p>
                    <p className="text-sm font-semibold text-slate-900">Panoramic · 90 min</p>
                </div>
            </div>
        </div>
    );
}
