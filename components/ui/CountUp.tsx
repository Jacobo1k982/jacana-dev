'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface Props {
    value: number;
    suffix?: string;
    className?: string;
    duration?: number;
}

/** Número que cuenta desde 0 al entrar en pantalla. Sin movimiento si el usuario lo pidió así. */
export default function CountUp({ value, suffix = '', className, duration = 1.6 }: Props) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
    const reduce = useReducedMotion();
    // El valor final se renderiza desde el servidor: sin JS o con movimiento reducido el número ya es correcto.
    const [n, setN] = useState(value);

    useEffect(() => {
        if (!inView || reduce) return;
        setN(0);
        const controls = animate(0, value, {
            duration,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (v) => setN(Math.round(v)),
        });
        return () => controls.stop();
    }, [inView, reduce, value, duration]);

    return (
        <span ref={ref} className={className}>
            {n}
            {suffix}
        </span>
    );
}
