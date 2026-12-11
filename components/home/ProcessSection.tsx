'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { Search, PenTool, Code2, Rocket } from 'lucide-react';
import SectionBackdrop from '@/components/ui/SectionBackdrop';
import SectionHeader from '@/components/ui/SectionHeader';

const MONO = { fontFamily: 'var(--font-mono), ui-monospace, monospace' } as const;

// Descripción del proceso de trabajo. Sin plazos inventados: cada proyecto define los suyos.
const STEPS = [
    {
        icon: Search,
        title: 'Descubrimiento',
        body: 'Escuchamos el problema, entendemos tu negocio y definimos qué sí y qué no entra en el proyecto.',
        output: 'Alcance claro y propuesta',
    },
    {
        icon: PenTool,
        title: 'Diseño y alcance',
        body: 'Acordamos pantallas, flujos y datos antes de programar, para que no haya sorpresas a mitad de camino.',
        output: 'Diseño aprobado por ti',
    },
    {
        icon: Code2,
        title: 'Desarrollo por etapas',
        body: 'Construimos en fases y las entregamos una a una. En el portal de cliente ves el avance, apruebas y comentas.',
        output: 'Avances que puedes revisar',
    },
    {
        icon: Rocket,
        title: 'Lanzamiento y soporte',
        body: 'Publicamos en producción y te acompañamos después: incluimos 30 días de soporte tras la entrega.',
        output: '30 días de soporte incluidos',
    },
] as const;

export default function ProcessSection() {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

    return (
        <section aria-labelledby="process-title" className="relative overflow-hidden border-t border-slate-800/40 bg-[#090d13] py-20 sm:py-28 md:py-32">
            <SectionBackdrop variant="dots" />
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 md:px-8">
                <SectionHeader
                    id="process-title"
                    index="04"
                    eyebrow="Cómo trabajamos"
                    title="Un proceso simple, sin sorpresas"
                    description="Sabes en qué etapa va tu proyecto en todo momento, porque lo ves tú mismo."
                />

                <div className="relative">
                    {/* Línea de progreso ligada al scroll */}
                    <div aria-hidden="true" className="absolute left-0 right-0 top-[21px] hidden h-px w-full bg-slate-800 md:block">
                        <motion.div
                            className="h-full w-full origin-left bg-lime-400"
                            style={reduce ? { scaleX: 1 } : { scaleX: progress }}
                        />
                    </div>

                    <ol ref={ref} className="grid gap-10 md:grid-cols-4 md:gap-6">
                        {STEPS.map(({ icon: Icon, title, body, output }, i) => (
                            <motion.li
                                key={title}
                                initial={reduce ? false : { opacity: 0, y: 28 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-80px' }}
                                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                                className="relative flex gap-5 md:block md:pt-14"
                            >
                                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center border border-lime-400/50 bg-[#090d13] text-lime-300 md:absolute md:left-0 md:top-0">
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div>
                                    <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500" style={MONO}>Paso {String(i + 1).padStart(2, '0')}</p>
                                    <h3 className="mt-2 text-xl font-medium text-white">{title}</h3>
                                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{body}</p>
                                    <p className="mt-4 inline-block border border-slate-700 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-lime-300/90">{output}</p>
                                </div>
                            </motion.li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
