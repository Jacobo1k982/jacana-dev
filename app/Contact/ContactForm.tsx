"use client";

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence, useAnimationControls, useReducedMotion } from 'framer-motion';
import {
    Mail, Phone, Send, MessageSquare, CheckCircle, AlertCircle, User, Building,
    ArrowRight, ArrowLeft, Check, Pencil,
    Globe, Smartphone, Cloud, Sparkles, Compass, Palette, Ellipsis,
} from 'lucide-react';
import { MESSAGE_MAX, RESPONSE_TIME, WHATSAPP_URL, services, budgetRanges } from './shared';

const DRAFT_KEY = 'jacana-contact-draft';
const SUBMIT_TIMEOUT_MS = 15000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormData = {
    name: string; email: string; company: string; phone: string;
    service: string; budget: string; message: string;
    website: string; // honeypot anti-spam — debe quedar siempre vacío
};
type FieldErrors = Partial<Record<keyof FormData, string>>;

const EMPTY: FormData = { name: '', email: '', company: '', phone: '', service: '', budget: '', message: '', website: '' };

const SERVICE_ICONS: Record<string, React.ElementType> = {
    'Desarrollo Web': Globe,
    'Aplicaciones Móviles': Smartphone,
    'Cloud & DevOps': Cloud,
    'Inteligencia Artificial': Sparkles,
    'Consultoría Técnica': Compass,
    'Diseño UI/UX': Palette,
    'Otro': Ellipsis,
};

const STEPS = [
    { key: 'tu', label: 'Tú', title: '¿Con quién hablamos?', subtitle: 'Solo lo básico para poder responderte.' },
    { key: 'proyecto', label: 'Proyecto', title: '¿Qué necesitas?', subtitle: 'Elige lo que mejor describa tu proyecto. Es opcional.' },
    { key: 'mensaje', label: 'Mensaje', title: 'Cuéntanos tu idea', subtitle: 'Cuanto más contexto, mejor será nuestra primera respuesta.' },
] as const;

const STEP_FIELDS: (keyof FormData)[][] = [['name', 'email', 'company', 'phone'], ['service', 'budget'], ['message']];

const phoneDigits = (v: string) => v.replace(/\D/g, '');

function validate(d: FormData): FieldErrors {
    const e: FieldErrors = {};
    if (!d.name.trim()) e.name = 'Tu nombre es requerido.';
    if (!d.email.trim()) e.email = 'Tu email es requerido.';
    else if (!EMAIL_RE.test(d.email.trim())) e.email = 'Ingresa un email válido.';
    if (d.phone.trim()) {
        const n = phoneDigits(d.phone).length;
        if (n < 8 || n > 15) e.phone = 'Ingresa un teléfono válido (8 dígitos en Costa Rica).';
    }
    if (!d.message.trim()) e.message = 'Cuéntanos brevemente sobre tu proyecto.';
    else if (d.message.length > MESSAGE_MAX) e.message = `Máximo ${MESSAGE_MAX} caracteres.`;
    return e;
}

/** Formatea teléfonos locales de 8 dígitos como "8790 5876"; deja intactos los internacionales (+...). */
function formatPhone(v: string): string {
    if (v.trim().startsWith('+')) return v.replace(/[^\d+\s-]/g, '');
    const d = phoneDigits(v).slice(0, 8);
    return d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d;
}

const DOMAIN_FIXES: Record<string, string> = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gnail.com': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotnail.com': 'hotmail.com',
    'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com',
    'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com',
    'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com',
};
function suggestEmail(email: string): string | null {
    const m = email.trim().match(/^([^\s@]+)@([^\s@]+)$/);
    if (!m) return null;
    const fix = DOMAIN_FIXES[m[2].toLowerCase()];
    return fix ? `${m[1]}@${fix}` : null;
}

/* ------------------------------------------------------------------ */
/*  Campo con etiqueta flotante, línea de foco animada y estado válido */
/* ------------------------------------------------------------------ */
type FieldProps = {
    label: string; icon: React.ElementType; error?: string; valid?: boolean; required?: boolean; hint?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>;

function FloatingField({ label, icon: Icon, error, valid, required, hint, ...props }: FieldProps) {
    const id = useId();
    const errId = `${id}-err`;
    return (
        <div className="space-y-1.5">
            <div className="relative pt-5">
                <input
                    id={id}
                    {...props}
                    placeholder=" "
                    required={required}
                    aria-invalid={!!error}
                    aria-describedby={error ? errId : undefined}
                    className="peer block w-full bg-transparent pb-2.5 pt-3 pl-7 pr-8 text-[15px] text-white outline-none border-b border-slate-700/70 hover:border-slate-500/80 transition-colors"
                />
                <Icon className={`pointer-events-none absolute left-0 top-[34px] h-4 w-4 transition-colors duration-300 ${error ? 'text-red-400' : 'text-slate-600 peer-focus:text-lime-400'}`} />
                <label
                    htmlFor={id}
                    className={`pointer-events-none absolute left-7 top-[30px] origin-left text-sm transition-all duration-300 ease-out
                        peer-focus:-translate-y-[22px] peer-focus:scale-[0.78] peer-focus:text-lime-300
                        peer-[:not(:placeholder-shown)]:-translate-y-[22px] peer-[:not(:placeholder-shown)]:scale-[0.78]
                        peer-autofill:-translate-y-[22px] peer-autofill:scale-[0.78]
                        ${error ? 'text-red-300/90' : 'text-slate-500'}`}
                >
                    {label}{required && <span className="text-lime-400/70"> *</span>}
                </label>
                {/* Línea de foco que crece desde el centro */}
                <span aria-hidden className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 transition-transform duration-500 ease-out peer-focus:scale-x-100 ${error ? 'bg-red-400' : 'bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-400'}`} />
                {/* Estado: válido / error */}
                <AnimatePresence initial={false}>
                    {valid && !error && (
                        <motion.span key="ok" aria-hidden initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                            className="absolute right-0 top-[33px] flex h-4 w-4 items-center justify-center rounded-full bg-lime-400/20 text-lime-300">
                            <Check className="h-3 w-3" strokeWidth={3} />
                        </motion.span>
                    )}
                    {error && (
                        <motion.span key="err" aria-hidden initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                            className="absolute right-0 top-[33px] text-red-400">
                            <AlertCircle className="h-4 w-4" />
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>
            <AnimatePresence initial={false}>
                {(error || hint) && (
                    <motion.div key={error ? 'e' : 'h'} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }} className="overflow-hidden">
                        {error
                            ? <p id={errId} role="alert" className="pl-7 text-[11px] text-red-400/90">{error}</p>
                            : <div className="pl-7 text-[11px] text-slate-500">{hint}</div>}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Textarea con auto-altura, etiqueta flotante y anillo de progreso   */
/* ------------------------------------------------------------------ */
function MessageField({ value, onChange, onBlur, error }: {
    value: string; onChange: React.ChangeEventHandler<HTMLTextAreaElement>; onBlur: React.FocusEventHandler<HTMLTextAreaElement>; error?: string;
}) {
    const id = useId();
    const ref = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.min(Math.max(el.scrollHeight, 120), 260)}px`;
    }, [value]);

    const pct = Math.min(value.length / MESSAGE_MAX, 1);
    const R = 9;
    const C = 2 * Math.PI * R;
    const ringColor = pct >= 1 ? '#f87171' : pct > 0.85 ? '#fbbf24' : '#a3e635';

    return (
        <div className="space-y-1.5">
            <div className="relative pt-5">
                <textarea
                    id={id}
                    ref={ref}
                    name="message"
                    data-autofocus
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    required
                    rows={4}
                    maxLength={MESSAGE_MAX}
                    placeholder=" "
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-err` : undefined}
                    className="peer block w-full resize-none bg-transparent pb-3 pt-3 pl-7 pr-9 text-[15px] leading-relaxed text-white outline-none border-b border-slate-700/70 hover:border-slate-500/80 transition-colors"
                />
                <MessageSquare className={`pointer-events-none absolute left-0 top-[34px] h-4 w-4 transition-colors duration-300 ${error ? 'text-red-400' : 'text-slate-600 peer-focus:text-lime-400'}`} />
                <label
                    htmlFor={id}
                    className={`pointer-events-none absolute left-7 top-[30px] origin-left text-sm transition-all duration-300 ease-out
                        peer-focus:-translate-y-[22px] peer-focus:scale-[0.78] peer-focus:text-lime-300
                        peer-[:not(:placeholder-shown)]:-translate-y-[22px] peer-[:not(:placeholder-shown)]:scale-[0.78]
                        ${error ? 'text-red-300/90' : 'text-slate-500'}`}
                >
                    Cuéntanos sobre tu proyecto <span className="text-lime-400/70">*</span>
                </label>
                <span aria-hidden className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 transition-transform duration-500 ease-out peer-focus:scale-x-100 ${error ? 'bg-red-400' : 'bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-400'}`} />
                {/* Anillo de caracteres */}
                <div className="absolute bottom-3 right-0 flex items-center gap-2" aria-hidden>
                    {pct > 0.85 && <span className="text-[10px] tabular-nums text-slate-500">{MESSAGE_MAX - value.length}</span>}
                    <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90">
                        <circle cx="11" cy="11" r={R} fill="none" stroke="rgba(100,116,139,0.25)" strokeWidth="2" />
                        <circle cx="11" cy="11" r={R} fill="none" stroke={ringColor} strokeWidth="2" strokeLinecap="round"
                            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset .25s ease, stroke .25s ease' }} />
                    </svg>
                </div>
            </div>
            <div className="flex items-start justify-between gap-4 pl-7">
                <AnimatePresence initial={false}>
                    {error && (
                        <motion.p id={`${id}-err`} role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[11px] text-red-400/90">{error}</motion.p>
                    )}
                </AnimatePresence>
                <span className="sr-only" aria-live="polite">{value.length} de {MESSAGE_MAX} caracteres</span>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Grupo de chips (selección única) con resalte que se desliza        */
/* ------------------------------------------------------------------ */
function ChipGroup({ name, label, options, value, onChange, icons }: {
    name: string; label: string; options: string[]; value: string; onChange: (v: string) => void; icons?: Record<string, React.ElementType>;
}) {
    const reduce = useReducedMotion();
    const labelId = useId();
    return (
        <div role="group" aria-labelledby={labelId} className="space-y-3">
            <p id={labelId} className="text-xs font-medium uppercase tracking-[0.15em] text-slate-400">{label}</p>
            <div className="flex flex-wrap gap-2.5">
                {options.map((opt) => {
                    const selected = value === opt;
                    const Icon = icons?.[opt];
                    return (
                        <motion.button
                            key={opt}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(selected ? '' : opt)}
                            whileHover={reduce ? undefined : { y: -2 }}
                            whileTap={reduce ? undefined : { scale: 0.96 }}
                            className={`relative flex items-center gap-2 border px-4 py-2.5 text-sm transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400/70
                                ${selected ? 'border-lime-400/70 text-white' : 'border-slate-700/70 text-slate-400 hover:border-slate-500 hover:text-slate-200'}`}
                        >
                            {selected && (
                                <motion.span
                                    layoutId={`chip-${name}`}
                                    aria-hidden
                                    className="absolute inset-0 bg-lime-400/10 shadow-[0_0_24px_-6px_rgba(163,230,53,0.55)]"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                />
                            )}
                            {Icon && <Icon className={`relative h-4 w-4 transition-colors ${selected ? 'text-lime-300' : 'text-slate-500'}`} />}
                            <span className="relative">{opt}</span>
                            <AnimatePresence initial={false}>
                                {selected && (
                                    <motion.span key="c" initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 16 }} exit={{ scale: 0, width: 0 }} className="relative flex h-4 items-center justify-center overflow-hidden text-lime-300">
                                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Indicador de pasos con línea de progreso animada                    */
/* ------------------------------------------------------------------ */
function Stepper({ step, onGo, maxReached }: { step: number; onGo: (i: number) => void; maxReached: number }) {
    return (
        <nav aria-label="Progreso del formulario" className="mb-10">
            <ol className="relative flex items-start justify-between">
                <span aria-hidden className="absolute left-[14px] right-[14px] top-[14px] h-px bg-slate-800" />
                <motion.span
                    aria-hidden
                    className="absolute left-[14px] right-[14px] top-[14px] h-px origin-left bg-gradient-to-r from-lime-300 to-emerald-400"
                    initial={false}
                    animate={{ scaleX: step / (STEPS.length - 1) }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
                {STEPS.map((s, i) => {
                    const done = i < step;
                    const current = i === step;
                    const reachable = i <= maxReached && !current;
                    return (
                        <li key={s.key} className="relative z-10 flex flex-col items-center gap-2" aria-current={current ? 'step' : undefined}>
                            <button
                                type="button"
                                disabled={!reachable}
                                onClick={() => onGo(i)}
                                aria-label={`Paso ${i + 1}: ${s.label}${done ? ' (completado)' : ''}`}
                                className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-medium transition-all duration-500
                                    ${done ? 'border-lime-400 bg-lime-400 text-[#0d1117]' : current ? 'border-lime-400 bg-[#0d1117] text-lime-300' : 'border-slate-700 bg-[#0d1117] text-slate-600'}
                                    ${reachable ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
                            >
                                {current && <span aria-hidden className="absolute inset-0 rounded-full border border-lime-400/60 animate-ping" />}
                                <AnimatePresence mode="wait" initial={false}>
                                    {done
                                        ? <motion.span key="d" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><Check className="h-3.5 w-3.5" strokeWidth={3} /></motion.span>
                                        : <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{i + 1}</motion.span>}
                                </AnimatePresence>
                            </button>
                            <span className={`text-[10px] uppercase tracking-[0.2em] transition-colors duration-500 ${current ? 'text-lime-300' : done ? 'text-slate-300' : 'text-slate-600'}`}>{s.label}</span>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

type SentSummary = { name: string; email: string; at: string };

// Chispas que salen del check al confirmarse el envío (posiciones fijas: sin aleatoriedad, sin problemas de hidratación)
const BURST = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + (i % 2 ? 0.12 : 0);
    const dist = 62 + (i % 4) * 14;
    return {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        size: 3 + (i % 3),
        delay: 0.5 + (i % 6) * 0.025,
        color: ['#ecfccb', '#a3e635', '#34d399'][i % 3],
    };
});

function SuccessPanel({ sent, onReset }: { sent: SentSummary; onReset: () => void }) {
    const reduce = useReducedMotion();
    const headingRef = useRef<HTMLHeadingElement>(null);
    const firstName = sent.name.split(/\s+/)[0] || 'amigo';

    // Mueve el foco al mensaje para lectores de pantalla y navegación con teclado
    useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);

    const steps = [
        { title: 'Mensaje recibido', desc: `Hoy a las ${sent.at} (hora de Costa Rica).`, state: 'done' as const },
        { title: 'Lo revisamos con calma', desc: 'Lo leemos con atención para responderte con algo útil, no con una plantilla.', state: 'active' as const },
        { title: 'Te respondemos', desc: `En ${RESPONSE_TIME}, a ${sent.email}.`, state: 'next' as const },
    ];

    return (
        <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative py-4 sm:py-8 text-center"
        >
            {/* Check animado */}
            <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
                {!reduce && (
                    <motion.span
                        aria-hidden
                        className="absolute inset-0 rounded-full bg-lime-400/25 blur-2xl"
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: [0.4, 1.25, 1], opacity: [0, 0.9, 0.5] }}
                        transition={{ duration: 1.4, ease: 'easeOut' }}
                    />
                )}
                {!reduce && BURST.map((b, i) => (
                    <motion.span
                        key={i}
                        aria-hidden
                        className="absolute rounded-full"
                        style={{ width: b.size, height: b.size, background: b.color, boxShadow: `0 0 8px ${b.color}` }}
                        initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                        animate={{ x: b.x, y: b.y, opacity: [0, 1, 0], scale: [0, 1.2, 0.6] }}
                        transition={{ duration: 1.1, delay: b.delay, ease: 'easeOut' }}
                    />
                ))}
                <svg viewBox="0 0 100 100" className="relative h-24 w-24" aria-hidden>
                    <defs>
                        <linearGradient id="ok-grad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#d9f99d" />
                            <stop offset="55%" stopColor="#a3e635" />
                            <stop offset="100%" stopColor="#34d399" />
                        </linearGradient>
                    </defs>
                    <motion.circle
                        cx="50" cy="50" r="44" fill="rgba(163,230,53,0.06)" stroke="url(#ok-grad)" strokeWidth="2.5" strokeLinecap="round"
                        initial={reduce ? false : { pathLength: 0, rotate: -90 }}
                        animate={{ pathLength: 1, rotate: -90 }}
                        style={{ originX: '50%', originY: '50%' }}
                        transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                    />
                    <motion.path
                        d="M31 52 L44 65 L70 37" fill="none" stroke="url(#ok-grad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55, delay: 0.7, ease: 'easeOut' }}
                    />
                </svg>
            </div>

            <motion.p
                initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }}
                className="text-[10px] uppercase tracking-[0.3em] text-lime-400/70 mb-3"
            >
                — Mensaje enviado
            </motion.p>
            <motion.h3
                ref={headingRef}
                tabIndex={-1}
                initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl sm:text-5xl font-light text-white leading-tight outline-none"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
                Gracias, <span className="bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-400 bg-clip-text text-transparent">{firstName}</span>.
            </motion.h3>
            <motion.p
                initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15, duration: 0.7 }}
                className="mt-3 text-sm sm:text-base text-slate-400 max-w-md mx-auto leading-relaxed"
            >
                Tu mensaje ya está en camino. Te enviamos una confirmación a <span className="text-slate-200">{sent.email}</span> (si no la ves, revisa spam).
            </motion.p>

            {/* Línea de tiempo */}
            <ol className="mt-10 mx-auto max-w-md text-left">
                {steps.map((st, i) => (
                    <motion.li
                        key={st.title}
                        initial={reduce ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.3 + i * 0.18, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex gap-4 pb-6 last:pb-0"
                    >
                        {i < steps.length - 1 && (
                            <span aria-hidden className={`absolute left-[13px] top-7 bottom-0 w-px ${st.state === 'done' ? 'bg-lime-400/50' : 'bg-slate-700/60'}`} />
                        )}
                        <span className={`relative mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border
                            ${st.state === 'done' ? 'border-lime-400/70 bg-lime-400/15 text-lime-300'
                                : st.state === 'active' ? 'border-lime-400/50 text-lime-300'
                                    : 'border-slate-700 text-slate-600'}`}>
                            {st.state === 'done' ? <CheckCircle className="h-3.5 w-3.5" /> : (
                                <>
                                    {st.state === 'active' && !reduce && <span aria-hidden className="absolute inset-0 rounded-full border border-lime-400/50 animate-ping" />}
                                    <span className={`h-1.5 w-1.5 rounded-full ${st.state === 'active' ? 'bg-lime-400' : 'bg-slate-600'}`} />
                                </>
                            )}
                        </span>
                        <span>
                            <span className={`block text-sm ${st.state === 'next' ? 'text-slate-400' : 'text-white'}`}>{st.title}</span>
                            <span className="block text-xs text-slate-500 leading-relaxed mt-0.5">{st.desc}</span>
                        </span>
                    </motion.li>
                ))}
            </ol>

            {/* Acciones */}
            <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.95, duration: 0.6 }}
                className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3"
            >
                <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-3 border border-emerald-400/40 text-sm text-emerald-300 hover:bg-emerald-400/10 hover:border-emerald-400/70 transition-colors"
                >
                    <MessageSquare className="w-4 h-4" />
                    ¿Urgente? Escríbenos por WhatsApp
                </a>
                <button
                    type="button"
                    onClick={onReset}
                    className="px-6 py-3 text-sm text-slate-400 hover:text-white underline-offset-4 hover:underline transition-colors"
                >
                    Enviar otro mensaje
                </button>
            </motion.div>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  Formulario principal                                                */
/* ------------------------------------------------------------------ */
export default function ContactForm() {
    const reduce = useReducedMotion();
    const [formData, setFormData] = useState<FormData>(EMPTY);
    const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
    const [step, setStep] = useState(0);
    const [maxReached, setMaxReached] = useState(0);
    const [dir, setDir] = useState<1 | -1>(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [sent, setSent] = useState<SentSummary | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const mounted = useRef(false);
    const shake = useAnimationControls();

    // Recupera el borrador (sessionStorage) y el servicio preseleccionado (?servicio=...)
    useEffect(() => {
        try {
            const raw = sessionStorage.getItem(DRAFT_KEY);
            if (raw) setFormData((f) => ({ ...f, ...(JSON.parse(raw) as Partial<FormData>), website: '' }));
        } catch { /* sin storage o borrador corrupto */ }
        try {
            const sv = new URLSearchParams(window.location.search).get('servicio');
            if (sv && services.includes(sv)) setFormData((f) => ({ ...f, service: sv }));
        } catch { /* noop */ }
    }, []);

    // Guarda el borrador mientras escribe
    useEffect(() => {
        try {
            const { website: _hp, ...draft } = formData;
            if (Object.values(draft).some((v) => v)) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
            else sessionStorage.removeItem(DRAFT_KEY);
        } catch { /* storage no disponible */ }
    }, [formData]);

    // Foco automático al cambiar de paso (no en la carga inicial, para no mover la página)
    useEffect(() => {
        if (!mounted.current) { mounted.current = true; return; }
        const t = setTimeout(() => cardRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }), reduce ? 0 : 380);
        return () => clearTimeout(t);
    }, [step, reduce]);

    // Luz que sigue al cursor sobre la tarjeta
    const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const el = cardRef.current;
        if (!el || reduce) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, [reduce]);

    const errors = validate(formData);
    const set = (name: keyof FormData, value: string) => setFormData((f) => ({ ...f, [name]: value }));
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        set(name as keyof FormData, name === 'phone' ? formatPhone(value) : value);
    };
    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => setTouched((t) => ({ ...t, [e.target.name]: true }));
    const fieldError = (k: keyof FormData) => (touched[k] ? errors[k] : undefined);

    const stepHasErrors = (i: number) => STEP_FIELDS[i].some((k) => errors[k]);
    const failStep = (i: number) => {
        setTouched((t) => ({ ...t, ...Object.fromEntries(STEP_FIELDS[i].map((k) => [k, true])) }));
        const first = STEP_FIELDS[i].find((k) => errors[k]);
        if (first) cardRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        if (!reduce) shake.start({ x: [0, -9, 8, -5, 3, 0], transition: { duration: 0.42 } });
    };

    const go = (to: number) => {
        if (to > step) {
            for (let i = step; i < to; i++) {
                if (stepHasErrors(i)) { failStep(i); return; }
            }
        }
        setDir(to > step ? 1 : -1);
        setStep(to);
        setMaxReached((m) => Math.max(m, to));
    };

    const next = () => {
        if (stepHasErrors(step)) { failStep(step); return; }
        go(step + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < STEPS.length - 1) { next(); return; }
        setErrorMessage(null);

        // Si falta algo en pasos anteriores, vuelve a ese paso
        for (let i = 0; i < STEPS.length; i++) {
            if (stepHasErrors(i)) {
                setSubmitStatus('error');
                if (i !== step) { setDir(-1); setStep(i); setTimeout(() => failStep(i), 450); } else failStep(i);
                return;
            }
        }

        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            setErrorMessage('Parece que no tienes conexión a internet. Tu mensaje se conserva: reintenta cuando vuelvas a estar en línea.');
            setSubmitStatus('error');
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus('idle');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
                signal: controller.signal,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setErrorMessage(data?.error || 'No se pudo enviar el mensaje. Intenta de nuevo.');
                setSubmitStatus('error');
                return;
            }
            setSent({
                name: formData.name.trim(),
                email: formData.email.trim(),
                at: new Date().toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Costa_Rica' }),
            });
            setSubmitStatus('success');
            setFormData(EMPTY);
            setTouched({});
            setStep(0);
            setMaxReached(0);
            try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
            requestAnimationFrame(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
        } catch (err) {
            const aborted = err instanceof DOMException && err.name === 'AbortError';
            setErrorMessage(aborted
                ? 'El envío tardó demasiado. Tu mensaje se conserva: intenta de nuevo o escríbenos por WhatsApp.'
                : 'No pudimos conectar con el servidor. Tu mensaje se conserva: revisa tu conexión e intenta de nuevo.');
            setSubmitStatus('error');
        } finally {
            clearTimeout(timer);
            setIsSubmitting(false);
        }
    };

    const emailFix = touched.email && !errors.email ? suggestEmail(formData.email) : null;
    const slide = {
        enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 36 }),
        center: { opacity: 1, x: 0 },
        exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -36 }),
    };
    const last = step === STEPS.length - 1;

    return (
        <div
            ref={cardRef}
            onMouseMove={onMouseMove}
            className="group relative scroll-mt-24 overflow-hidden border border-slate-800/80 bg-white/[0.02] p-6 sm:p-8 lg:p-10"
        >
            {/* Luz que sigue al cursor + línea superior */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgba(163,230,53,0.07), transparent 60%)' }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime-400/60 to-transparent" />

            <AnimatePresence mode="wait" initial={false}>
                {submitStatus === 'success' && sent ? (
                    <SuccessPanel key="success" sent={sent} onReset={() => { setSubmitStatus('idle'); setSent(null); }} />
                ) : (
                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="relative">
                        <Stepper step={step} onGo={go} maxReached={maxReached} />

                        <motion.form animate={shake} onSubmit={handleSubmit} noValidate>
                            {/* Honeypot anti-spam — oculto para personas, visible para bots */}
                            <input type="text" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" aria-hidden="true"
                                className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" />

                            <div className="min-h-[360px]">
                                <AnimatePresence mode="wait" custom={dir} initial={false}>
                                    <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}>
                                        <div className="mb-7">
                                            <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-lime-400/70">— Paso {step + 1} de {STEPS.length}</p>
                                            <h3 className="text-2xl font-light text-white sm:text-3xl" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{STEPS[step].title}</h3>
                                            <p className="mt-1.5 text-sm text-slate-500">{STEPS[step].subtitle}</p>
                                        </div>

                                        {step === 0 && (
                                            <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                                                <FloatingField label="Nombre completo" icon={User} type="text" name="name" autoComplete="name" data-autofocus required
                                                    value={formData.name} onChange={handleChange} onBlur={handleBlur}
                                                    error={fieldError('name')} valid={touched.name && !errors.name && !!formData.name.trim()} />
                                                <FloatingField label="Email" icon={Mail} type="email" name="email" autoComplete="email" inputMode="email" required
                                                    value={formData.email} onChange={handleChange} onBlur={handleBlur}
                                                    error={fieldError('email')} valid={touched.email && !errors.email && !!formData.email.trim()}
                                                    hint={emailFix && (
                                                        <button type="button" onClick={() => set('email', emailFix)} className="text-lime-300 underline underline-offset-2 hover:text-lime-200">
                                                            ¿Quisiste decir {emailFix}?
                                                        </button>
                                                    )} />
                                                <FloatingField label="Empresa (opcional)" icon={Building} type="text" name="company" autoComplete="organization"
                                                    value={formData.company} onChange={handleChange} onBlur={handleBlur}
                                                    valid={!!formData.company.trim()} />
                                                <FloatingField label="Teléfono (opcional)" icon={Phone} type="tel" name="phone" autoComplete="tel" inputMode="tel"
                                                    value={formData.phone} onChange={handleChange} onBlur={handleBlur}
                                                    error={fieldError('phone')} valid={touched.phone && !errors.phone && !!formData.phone.trim()} />
                                            </div>
                                        )}

                                        {step === 1 && (
                                            <div className="space-y-9">
                                                <ChipGroup name="service" label="Servicio de interés" options={services} value={formData.service} onChange={(v) => set('service', v)} icons={SERVICE_ICONS} />
                                                <ChipGroup name="budget" label="Presupuesto estimado" options={budgetRanges} value={formData.budget} onChange={(v) => set('budget', v)} />
                                            </div>
                                        )}

                                        {step === 2 && (
                                            <div className="space-y-6">
                                                {/* Resumen de lo elegido */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-slate-800/80 bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
                                                    <span className="flex items-center gap-2 text-slate-200"><User className="h-3.5 w-3.5 text-lime-400/80" />{formData.name || '—'}</span>
                                                    <span className="break-all">{formData.email || '—'}</span>
                                                    {formData.service && <span className="rounded-sm bg-lime-400/10 px-2 py-0.5 text-lime-300">{formData.service}</span>}
                                                    {formData.budget && <span className="rounded-sm bg-slate-700/40 px-2 py-0.5 text-slate-300">{formData.budget}</span>}
                                                    <button type="button" onClick={() => go(0)} className="ml-auto flex items-center gap-1 text-slate-500 transition-colors hover:text-lime-300">
                                                        <Pencil className="h-3 w-3" />Editar
                                                    </button>
                                                </div>
                                                <MessageField value={formData.message} onChange={handleChange} onBlur={handleBlur} error={fieldError('message')} />
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>

                            {/* Navegación */}
                            <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-4">
                                    {step > 0 && (
                                        <button type="button" onClick={() => go(step - 1)} className="group/back flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-white">
                                            <ArrowLeft className="h-4 w-4 transition-transform group-hover/back:-translate-x-1" />Atrás
                                        </button>
                                    )}
                                    <p className="hidden text-[11px] leading-relaxed text-slate-600 sm:block">
                                        Usamos tus datos solo para responder tu consulta; no los compartimos con terceros.
                                    </p>
                                </div>

                                <motion.button
                                    type="submit"
                                    disabled={isSubmitting}
                                    whileHover={reduce || isSubmitting ? undefined : { scale: 1.02 }}
                                    whileTap={reduce || isSubmitting ? undefined : { scale: 0.97 }}
                                    className="group/btn relative flex w-full items-center justify-center gap-3 overflow-hidden bg-lime-400 px-9 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-[#131923]
                                        shadow-[0_0_34px_-8px_rgba(163,230,53,0.65)] transition-colors hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                                >
                                    <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 group-hover/btn:translate-x-[400%]" />
                                    {isSubmitting && <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 animate-pulse bg-[#131923]/50" />}
                                    {isSubmitting ? (
                                        <><span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-800/40 border-t-slate-900" />Enviando…</>
                                    ) : last ? (
                                        <><Send className="h-4 w-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />Enviar mensaje</>
                                    ) : (
                                        <>Continuar<ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" /></>
                                    )}
                                </motion.button>
                            </div>
                            <p className="mt-4 text-[11px] leading-relaxed text-slate-600 sm:hidden">
                                Usamos tus datos solo para responder tu consulta; no los compartimos con terceros.
                            </p>

                            <div role="status" aria-live="polite" className="sr-only">
                                {isSubmitting && 'Enviando mensaje'}
                                {submitStatus === 'error' && (errorMessage || 'Revisa los campos marcados')}
                            </div>

                            <AnimatePresence>
                                {submitStatus === 'error' && errorMessage && (
                                    <motion.div role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                        className="mt-5 flex items-start gap-3 border-l-2 border-red-500/60 bg-red-500/5 p-4">
                                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                                        <p className="text-sm text-red-300/90">{errorMessage}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
