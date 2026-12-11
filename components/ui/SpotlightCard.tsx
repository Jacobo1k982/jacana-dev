'use client';

import { useRef } from 'react';

interface Props {
    children: React.ReactNode;
    className?: string;
    /** Color de la luz como "r,g,b". Por defecto el lime de la marca. */
    glow?: string;
}

/**
 * Tarjeta con una luz que sigue al cursor. La luz solo aparece al pasar el mouse,
 * no intercepta clics y no se activa en pantallas táctiles.
 */
export default function SpotlightCard({ children, className = '', glow = '176,208,0' }: Props) {
    const ref = useRef<HTMLDivElement>(null);

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const el = ref.current;
        if (!el || e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    return (
        <div ref={ref} onPointerMove={onMove} className={`group/spot relative overflow-hidden ${className}`}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
                style={{ background: `radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(${glow},0.11), transparent 62%)` }}
            />
            <div className="relative z-10 h-full">{children}</div>
        </div>
    );
}
