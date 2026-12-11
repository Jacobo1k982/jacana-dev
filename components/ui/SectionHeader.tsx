// Encabezado común de las secciones del inicio: número + etiqueta, título serif y apoyo.
// Es un componente de servidor (sin JS en el cliente).
import type { ReactNode } from 'react';

const DISPLAY = { fontFamily: "'Cormorant Garamond', Georgia, serif" } as const;
const MONO = { fontFamily: 'var(--font-mono), ui-monospace, monospace' } as const;

interface Props {
    id: string;
    index: string;
    eyebrow: string;
    title: ReactNode;
    description?: ReactNode;
    className?: string;
}

export default function SectionHeader({ id, index, eyebrow, title, description, className = '' }: Props) {
    return (
        <header className={`mb-12 grid gap-6 sm:mb-16 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12 ${className}`}>
            <div>
                <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-lime-300/90" style={MONO}>
                    <span className="tabular-nums text-lime-400">{index}</span>
                    <span aria-hidden="true" className="h-px w-10 bg-lime-400/50" />
                    {eyebrow}
                </p>
                <h2
                    id={id}
                    className="mt-5 max-w-3xl text-balance text-4xl font-light leading-[1.04] tracking-tight text-white sm:text-5xl md:text-6xl"
                    style={DISPLAY}
                >
                    {title}
                </h2>
            </div>
            {description && <p className="max-w-sm text-sm leading-relaxed text-slate-400 sm:text-base md:text-right">{description}</p>}
        </header>
    );
}
