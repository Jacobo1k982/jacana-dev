'use client';

import SectionBackdrop from '@/components/ui/SectionBackdrop';
import { SITE_STATS } from '@/lib/site-stats';
import { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    Mail, Phone, MapPin, Clock, Send,
    MessageSquare, CheckCircle, AlertCircle,
    User, Building, FileText, ArrowRight, Plus, Minus,
} from 'lucide-react';
import Navbar from '@/components/Navbar/navbar';
import SocialIcon from '@/components/SocialIcon';
import { SOCIALS } from '@/lib/socials';

const contactInfo = [
    { icon: Mail, title: 'Email', value: 'soporte@jacana-dev.com', link: 'mailto:soporte@jacana-dev.com', external: false },
    { icon: Phone, title: 'Teléfono', value: '+506 8790 5876', link: 'tel:+50687905876', external: false },
    { icon: MapPin, title: 'Ubicación', value: 'San Pedro, Montes de Oca, Costa Rica', link: 'https://maps.google.com/?q=San+Pedro,+Montes+de+Oca,+Costa+Rica', external: true },
    { icon: Clock, title: 'Horario', value: 'Lun – Vie · 9:00 – 18:00', link: null, external: false },
];

const services = [
    'Desarrollo Web', 'Aplicaciones Móviles', 'Cloud & DevOps',
    'Inteligencia Artificial', 'Consultoría Técnica', 'Diseño UI/UX', 'Otro',
];

const budgetRanges = [
    'Menos de $5,000', '$5,000 – $15,000', '$15,000 – $50,000',
    'Más de $50,000', 'Por definir',
];

const faqs = [
    {
        question: '¿Cuánto tiempo toma desarrollar un proyecto?',
        answer: 'El tiempo varía según la complejidad del proyecto. Una landing page puede tomar 1–2 semanas, mientras que una aplicación completa puede requerir 2–6 meses.',
    },
    {
        question: '¿Ofrecen mantenimiento post-lanzamiento?',
        answer: 'Sí, ofrecemos planes de mantenimiento que incluyen actualizaciones, mejoras y soporte técnico continuo.',
    },
    {
        question: '¿Trabajas con clientes internacionales?',
        answer: 'Por ahora trabajo principalmente con clientes en Costa Rica, pero estoy listo para recibir proyectos internacionales — la comunicación remota en español e inglés no es ningún problema.',
    },
    {
        question: '¿Cómo es el proceso de desarrollo?',
        answer: 'Seguimos metodologías ágiles: descubrimiento, diseño, desarrollo iterativo, testing y lanzamiento con retroalimentación continua.',
    },
];

const stats = [
    { value: String(SITE_STATS.projects), label: 'Proyectos' },
    { value: String(SITE_STATS.ownProducts), label: 'Productos propios' },
    { value: SITE_STATS.years, label: 'Años' },
    { value: '30 días', label: 'Soporte post-entrega' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MAX = 600;
const DRAFT_KEY = 'jacana-contact-draft';
const SUBMIT_TIMEOUT_MS = 15000;
// Tiempo de respuesta que prometemos al visitante (ajústalo al que realmente cumples)
const RESPONSE_TIME = 'menos de 1 día hábil';
const WHATSAPP_URL = `https://wa.me/50687905876?text=${encodeURIComponent('Hola Jacana Dev, me gustaría conversar sobre un proyecto.')}`;

/** ¿Estamos dentro del horario de atención? (Costa Rica, UTC-6 sin horario de verano) */
function isBusinessHoursNow(): boolean {
    try {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Costa_Rica', weekday: 'short', hour: 'numeric', hour12: false,
        }).formatToParts(new Date());
        const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
        const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
        return !['Sat', 'Sun'].includes(weekday) && hour >= 9 && hour < 18;
    } catch {
        return false;
    }
}

type FormData = {
    name: string; email: string; company: string; phone: string;
    service: string; budget: string; message: string;
    website: string; // honeypot anti-spam — debe quedar siempre vacío
};

type FieldErrors = Partial<Record<keyof FormData, string>>;

function validate(data: FormData): FieldErrors {
    const errors: FieldErrors = {};
    if (!data.name.trim()) errors.name = 'Tu nombre es requerido.';
    if (!data.email.trim()) errors.email = 'Tu email es requerido.';
    else if (!EMAIL_RE.test(data.email.trim())) errors.email = 'Ingresa un email válido.';
    if (!data.message.trim()) errors.message = 'Cuéntanos brevemente sobre tu proyecto.';
    else if (data.message.length > MESSAGE_MAX) errors.message = `Máximo ${MESSAGE_MAX} caracteres.`;
    return errors;
}

const InputField = ({
    label, icon: Icon, required, error, hint, ...props
}: {
    label: string; icon: React.ElementType; required?: boolean; error?: string; hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) => {
    const id = useId();
    const errorId = `${id}-error`;
    return (
        <div className="group space-y-2">
            <label htmlFor={id} className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                <Icon className="w-3.5 h-3.5 text-lime-400/80" />
                {label}{required && <span className="text-lime-400/60">*</span>}
            </label>
            <input
                id={id}
                {...props}
                required={required}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                className={`w-full px-0 py-3.5 rounded-none bg-transparent border-b text-white placeholder-slate-600 text-sm
                    focus:outline-none transition-colors duration-300
                    ${error ? 'border-red-500/70 focus:border-red-400' : 'border-slate-700/60 hover:border-slate-500/80 focus:border-lime-400/60'}`}
            />
            {error ? (
                <p id={errorId} role="alert" className="text-[11px] text-red-400/90">{error}</p>
            ) : hint ? (
                <p className="text-[11px] text-slate-600">{hint}</p>
            ) : null}
        </div>
    );
};

const SelectField = ({
    label, icon: Icon, options, placeholder, ...props
}: {
    label: string; icon: React.ElementType; options: string[]; placeholder: string;
} & React.SelectHTMLAttributes<HTMLSelectElement>) => {
    const id = useId();
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                <Icon className="w-3.5 h-3.5 text-lime-400/80" />
                {label}
            </label>
            <select
                id={id}
                {...props}
                className="w-full px-0 py-3.5 rounded-none bg-transparent border-b border-slate-700/60 text-sm text-white
                    focus:border-lime-400/60 focus:outline-none transition-colors duration-300
                    hover:border-slate-500/80 appearance-none cursor-pointer"
            >
                <option value="" className="bg-[#161b22] text-slate-500">{placeholder}</option>
                {options.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#161b22] text-white">{opt}</option>
                ))}
            </select>
        </div>
    );
};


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

export default function Contact() {
    const [formData, setFormData] = useState<FormData>({
        name: '', email: '', company: '', phone: '', service: '', budget: '', message: '', website: '',
    });
    const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const [online, setOnline] = useState<boolean | null>(null);
    const [sent, setSent] = useState<SentSummary | null>(null);
    const statusRef = useRef<HTMLDivElement>(null);

    // Estado de atención (solo en cliente para evitar diferencias de hidratación)
    useEffect(() => {
        setOnline(isBusinessHoursNow());
        const t = setInterval(() => setOnline(isBusinessHoursNow()), 60_000);
        return () => clearInterval(t);
    }, []);

    // Prefill del servicio cuando se llega desde una página de servicio (?servicio=...)
    useEffect(() => {
        // Recupera el borrador si el visitante recargó o hubo un error (sessionStorage: no persiste en equipos compartidos)
        try {
            const raw = sessionStorage.getItem(DRAFT_KEY);
            if (raw) {
                const draft = JSON.parse(raw) as Partial<FormData>;
                setFormData((f) => ({ ...f, ...draft, website: '' }));
            }
        } catch { /* sin storage o borrador corrupto: se ignora */ }
        try {
            const sv = new URLSearchParams(window.location.search).get('servicio');
            if (sv && services.includes(sv)) setFormData((f) => ({ ...f, service: sv }));
        } catch { /* sin acceso a la URL: se deja el formulario vacío */ }
    }, []);

    // Guarda el borrador mientras escribe
    useEffect(() => {
        try {
            const { website: _hp, ...draft } = formData;
            if (Object.values(draft).some((v) => v)) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
            else sessionStorage.removeItem(DRAFT_KEY);
        } catch { /* storage no disponible */ }
    }, [formData]);

    const errors = validate(formData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setTouched((t) => ({ ...t, [e.target.name]: true }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTouched({ name: true, email: true, message: true });
        setErrorMessage(null);

        if (Object.keys(errors).length > 0) {
            setSubmitStatus('error');
            // Lleva el foco al primer campo con error (teclado y lectores de pantalla)
            const first = (['name', 'email', 'message'] as const).find((k) => errors[k]);
            if (first) document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
            return;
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
            setFormData({ name: '', email: '', company: '', phone: '', service: '', budget: '', message: '', website: '' });
            setTouched({});
            try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
            requestAnimationFrame(() => statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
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

    return (
        <main className="min-h-screen bg-[#090d13]">
            <Navbar />
            <section id="contact" className="relative py-24 md:py-36 overflow-hidden bg-[#0d1117] scroll-mt-20">
                <SectionBackdrop variant="spotlight" />
                {/* Grain overlay */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.025]"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'repeat',
                        backgroundSize: '128px 128px',
                    }}
                />
                <div className="absolute top-1/4 left-0 w-[500px] h-[500px] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] rounded-full bg-lime-900/8 blur-[120px] pointer-events-none" />

                <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8">

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="mb-16 md:mb-20"
                    >
                        <p className="text-xs font-medium uppercase tracking-[0.3em] text-lime-400/70 mb-5">
                            — Contacto
                        </p>
                        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                            <h1
                                className="text-4xl md:text-6xl font-light text-white leading-[1.1] tracking-tight"
                                style={{ fontFamily: "'Cormorant Garamond', 'Garamond', Georgia, serif" }}
                            >
                                ¿Tienes un proyecto<br />
                                <span className="bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-400 bg-clip-text text-transparent">en mente?</span>
                            </h1>
                            <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                                Cuéntanos sobre tu idea y construyamos algo memorable juntos.
                            </p>
                        </div>
                        <div className="mt-10 h-px bg-gradient-to-r from-slate-700/60 via-lime-400/20 to-transparent" />
                    </motion.div>

                    {/* Main Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-16">

                        {/* Left */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="lg:col-span-2 space-y-10"
                        >
                            <div className="space-y-0">
                                {contactInfo.map((item, i) => {
                                    const Icon = item.icon;
                                    const primary = i === 0;
                                    const content = (
                                        <>
                                            <div className="flex items-center gap-4 min-w-0">
                                                <span className={`shrink-0 w-9 h-9 flex items-center justify-center border transition-colors ${primary ? 'border-lime-400/40 bg-lime-400/10' : 'border-slate-700/60 group-hover:border-lime-400/40'}`}>
                                                    <Icon className={`w-4 h-4 transition-colors ${primary ? 'text-lime-400' : 'text-slate-500 group-hover:text-lime-400/80'}`} />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className={`text-[10px] uppercase tracking-[0.2em] mb-0.5 ${primary ? 'text-lime-400/70' : 'text-slate-600'}`}>{primary ? 'Escríbenos · Soporte y proyectos' : item.title}</p>
                                                    <p className={`${primary ? 'text-base text-white' : 'text-sm text-slate-300 group-hover:text-white'} transition-colors break-words`}>{item.value}</p>
                                                </div>
                                            </div>
                                            {item.link && (
                                                <ArrowRight className="shrink-0 w-4 h-4 text-slate-700 group-hover:text-lime-400/60 group-hover:translate-x-1 transition-all" />
                                            )}
                                        </>
                                    );
                                    const rowClass = primary
                                        ? 'group flex items-center justify-between gap-4 p-5 mb-3 border border-lime-400/25 bg-lime-400/[0.04] hover:bg-lime-400/[0.08] hover:border-lime-400/50 transition-colors'
                                        : 'group flex items-center justify-between gap-4 py-5 border-b border-slate-800/60 transition-colors';

                                    if (!item.link) {
                                        return (
                                            <motion.div
                                                key={item.title}
                                                initial={{ opacity: 0, x: -12 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: i * 0.08, duration: 0.5 }}
                                                className={rowClass}
                                            >
                                                {content}
                                            </motion.div>
                                        );
                                    }
                                    return (
                                        <motion.a
                                            key={item.title}
                                            href={item.link}
                                            target={item.external ? '_blank' : undefined}
                                            rel={item.external ? 'noopener noreferrer' : undefined}
                                            initial={{ opacity: 0, x: -12 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: i * 0.08, duration: 0.5 }}
                                            className={`${rowClass} hover:border-slate-600/60`}
                                        >
                                            {content}
                                        </motion.a>
                                    );
                                })}
                            </div>

                            {/* WhatsApp + estado de atención */}
                            <div className="space-y-3">
                                <a
                                    href={WHATSAPP_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between gap-4 p-4 border border-emerald-400/30 bg-emerald-400/[0.04] hover:bg-emerald-400/[0.09] hover:border-emerald-400/60 transition-colors"
                                >
                                    <span className="flex items-center gap-3">
                                        <MessageSquare className="w-4 h-4 text-emerald-400" />
                                        <span>
                                            <span className="block text-sm text-white">Escríbenos por WhatsApp</span>
                                            <span className="block text-[11px] text-slate-500">La forma más rápida de hablar con nosotros</span>
                                        </span>
                                    </span>
                                    <ArrowRight className="shrink-0 w-4 h-4 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                                </a>
                                {online !== null && (
                                    <p className="flex items-start gap-2 text-xs text-slate-500" role="status">
                                        <span className={`mt-1 inline-block w-2 h-2 rounded-full shrink-0 ${online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                                        {online
                                            ? <>En línea ahora · respondemos en {RESPONSE_TIME}.</>
                                            : <>Fuera de horario (Lun–Vie 9:00–18:00, hora de Costa Rica). Puedes escribirnos a cualquier hora: te respondemos el próximo día hábil.</>}
                                    </p>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-px bg-slate-800/40 border border-slate-800/60">
                                {stats.map((s, i) => (
                                    <motion.div
                                        key={s.label}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.06 + 0.2 }}
                                        className="bg-[#131923] p-4 sm:p-6 text-center"
                                    >
                                        <p
                                            className="text-2xl sm:text-3xl font-light text-lime-300 mb-1"
                                            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                                        >{s.value}</p>
                                        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-600">{s.label}</p>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Social */}
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-600 mb-4">Síguenos</p>
                                <div className="flex gap-3">
                                    {SOCIALS.map((s) => (
                                        <motion.a
                                            key={s.key}
                                            href={s.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${s.label}: ${s.handle}`}
                                            title={`${s.label} · ${s.handle}`}
                                            whileHover={{ y: -2 }}
                                            className="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center border border-slate-800/80 hover:border-lime-400/50 text-slate-500 hover:text-lime-300 hover:bg-lime-400/5 transition-all"
                                        >
                                            <SocialIcon name={s.key} className="w-4 h-4" />
                                        </motion.a>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* Right: Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="md:col-span-2 lg:col-span-3"
                        >
                            <div ref={statusRef} className="relative border border-slate-800/80 bg-white/[0.02] p-6 sm:p-8 lg:p-10 scroll-mt-24">
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime-400/60 to-transparent" />
                            <AnimatePresence mode="wait" initial={false}>
                            {submitStatus === 'success' && sent ? (
                                <SuccessPanel
                                    key="success"
                                    sent={sent}
                                    onReset={() => { setSubmitStatus('idle'); setSent(null); }}
                                />
                            ) : (
                            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                            <div className="mb-8">
                                <p className="text-[10px] uppercase tracking-[0.3em] text-lime-400/70 mb-2">— Nuevo mensaje</p>
                                <h3 className="text-2xl sm:text-3xl font-light text-white" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                                    Cuéntanos sobre tu proyecto
                                </h3>
                            </div>
                            <form onSubmit={handleSubmit} noValidate className="space-y-8">
                                {/* Honeypot anti-spam — oculto para personas, visible para bots */}
                                <input
                                    type="text"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    className="absolute left-[-9999px] top-auto w-px h-px overflow-hidden"
                                />
                                <div className="grid sm:grid-cols-2 gap-8">
                                    <InputField
                                        label="Nombre completo" icon={User} type="text" name="name" autoComplete="name"
                                        value={formData.name} onChange={handleChange} onBlur={handleBlur} required
                                        placeholder="Tu nombre" error={touched.name ? errors.name : undefined}
                                    />
                                    <InputField
                                        label="Email" icon={Mail} type="email" name="email" autoComplete="email" inputMode="email"
                                        value={formData.email} onChange={handleChange} onBlur={handleBlur} required
                                        placeholder="tu@email.com" error={touched.email ? errors.email : undefined}
                                    />
                                    <InputField
                                        label="Empresa" icon={Building} type="text" name="company" autoComplete="organization"
                                        value={formData.company} onChange={handleChange}
                                        placeholder="Nombre de tu empresa"
                                    />
                                    <InputField
                                        label="Teléfono" icon={Phone} type="tel" name="phone" autoComplete="tel" inputMode="tel"
                                        value={formData.phone} onChange={handleChange}
                                        placeholder="+506 0000 0000"
                                    />
                                    <SelectField label="Servicio de interés" icon={FileText} options={services} placeholder="Selecciona un servicio" name="service" value={formData.service} onChange={handleChange} />
                                    <SelectField label="Presupuesto estimado" icon={FileText} options={budgetRanges} placeholder="Selecciona un rango" name="budget" value={formData.budget} onChange={handleChange} />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-4">
                                        <label htmlFor="contact-message" className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                                            <MessageSquare className="w-3.5 h-3.5 text-lime-400/80" />
                                            Mensaje <span className="text-lime-400/60">*</span>
                                        </label>
                                        <span className={`text-[11px] tabular-nums ${formData.message.length > MESSAGE_MAX ? 'text-red-400/90' : 'text-slate-600'}`}>
                                            {formData.message.length}/{MESSAGE_MAX}
                                        </span>
                                    </div>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        required
                                        rows={5}
                                        maxLength={MESSAGE_MAX}
                                        placeholder="Cuéntanos sobre tu proyecto, objetivos y cualquier detalle importante…"
                                        aria-invalid={!!(touched.message && errors.message)}
                                        aria-describedby={touched.message && errors.message ? 'contact-message-error' : undefined}
                                        className={`w-full px-0 py-3.5 rounded-none bg-transparent text-white placeholder-slate-600 text-sm border-b
                                            focus:outline-none transition-colors duration-300 resize-none
                                            ${touched.message && errors.message ? 'border-red-500/70 focus:border-red-400' : 'border-slate-700/60 hover:border-slate-500/80 focus:border-lime-400/60'}`}
                                    />
                                    {touched.message && errors.message && (
                                        <p id="contact-message-error" role="alert" className="text-[11px] text-red-400/90">{errors.message}</p>
                                    )}
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                                    <p className="text-[11px] text-slate-600 leading-relaxed">
                                        Los campos con <span className="text-lime-400/60">*</span> son requeridos.<br />
                                        Usamos tus datos solo para responder tu consulta; no los compartimos con terceros.
                                    </p>
                                    <motion.button
                                        type="submit"
                                        disabled={isSubmitting}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="group w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-lime-400 text-[#131923]
                                            text-sm font-semibold uppercase tracking-[0.15em]
                                            hover:bg-lime-300 shadow-[0_0_30px_-8px_rgba(176, 208, 0,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <><div className="w-4 h-4 border-2 border-slate-800/40 border-t-slate-900 rounded-full animate-spin" />Enviando…</>
                                        ) : submitStatus === 'success' ? (
                                            <><CheckCircle className="w-4 h-4 text-emerald-700" />Enviado</>
                                        ) : (
                                            <><Send className="w-4 h-4" />Enviar mensaje</>
                                        )}
                                    </motion.button>
                                </div>

                                <div role="status" aria-live="polite" className="sr-only">
                                    {isSubmitting && 'Enviando mensaje'}
                                    {submitStatus === 'success' && 'Mensaje enviado correctamente'}
                                    {submitStatus === 'error' && (errorMessage || 'Revisa los campos marcados antes de enviar el formulario')}
                                </div>

                                <AnimatePresence>
                                    {submitStatus === 'error' && (
                                        <motion.div
                                            role="alert"
                                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                            className="flex items-center gap-3 p-4 border-l-2 border-red-500/60 bg-red-500/5"
                                        >
                                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                                            <p className="text-sm text-red-400/80">{errorMessage || 'Revisa los campos marcados antes de enviar el formulario.'}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </form>
                            </motion.div>
                            )}
                            </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>

                    {/* FAQ */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="mt-24 md:mt-28"
                    >
                        <div className="h-px bg-gradient-to-r from-transparent via-slate-700/40 to-transparent mb-16" />
                        <div className="grid md:grid-cols-3 gap-12">
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-lime-400/70 mb-4">— FAQ</p>
                                <h3
                                    className="text-3xl md:text-4xl font-light text-white leading-snug"
                                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                                >
                                    Preguntas<br />
                                    <em className="text-slate-500 not-italic">frecuentes</em>
                                </h3>
                            </div>
                            <div className="md:col-span-2 space-y-0">
                                {faqs.map((faq, i) => {
                                    const panelId = `faq-panel-${i}`;
                                    const isOpen = openFaq === i;
                                    return (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, y: 16 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: i * 0.07 }}
                                            className={`border-b border-slate-800/60 last:border-b-0 transition-colors ${openFaq === i ? 'bg-lime-400/[0.03]' : ''}`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setOpenFaq(isOpen ? null : i)}
                                                aria-expanded={isOpen}
                                                aria-controls={panelId}
                                                className="w-full flex items-center justify-between gap-4 py-5 text-left group"
                                            >
                                                <span className="text-sm text-slate-300 group-hover:text-white transition-colors leading-relaxed">
                                                    {faq.question}
                                                </span>
                                                <span className="shrink-0 w-7 h-7 flex items-center justify-center border border-slate-700/60 group-hover:border-lime-400/40 transition-colors">
                                                    {isOpen
                                                        ? <Minus className="w-3 h-3 text-lime-400/80" />
                                                        : <Plus className="w-3 h-3 text-slate-500 group-hover:text-lime-400/80 transition-colors" />
                                                    }
                                                </span>
                                            </button>
                                            <AnimatePresence>
                                                {isOpen && (
                                                    <motion.div
                                                        id={panelId}
                                                        role="region"
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                                                        className="overflow-hidden"
                                                    >
                                                        <p className="pb-5 text-sm text-slate-500 leading-relaxed pr-4 sm:pr-12">{faq.answer}</p>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </main>
    );
}
