'use client';

import SectionBackdrop from '@/components/ui/SectionBackdrop';
import { SITE_STATS } from '@/lib/site-stats';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail, Phone, MapPin, Clock,
    MessageSquare, ArrowRight, Plus, Minus,
} from 'lucide-react';
import Navbar from '@/components/Navbar/navbar';
import SocialIcon from '@/components/SocialIcon';
import { SOCIALS } from '@/lib/socials';
import ContactForm from './ContactForm';
import { RESPONSE_TIME, WHATSAPP_URL } from './shared';

const contactInfo = [
    { icon: Mail, title: 'Email', value: 'soporte@jacana-dev.com', link: 'mailto:soporte@jacana-dev.com', external: false },
    { icon: Phone, title: 'Teléfono', value: '+506 8790 5876', link: 'tel:+50687905876', external: false },
    { icon: MapPin, title: 'Ubicación', value: 'San Pedro, Montes de Oca, Costa Rica', link: 'https://maps.google.com/?q=San+Pedro,+Montes+de+Oca,+Costa+Rica', external: true },
    { icon: Clock, title: 'Horario', value: 'Lun – Vie · 9:00 – 18:00', link: null, external: false },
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

export default function Contact() {
    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const [online, setOnline] = useState<boolean | null>(null);

    // Estado de atención (solo en cliente para evitar diferencias de hidratación)
    useEffect(() => {
        setOnline(isBusinessHoursNow());
        const timer = setInterval(() => setOnline(isBusinessHoursNow()), 60_000);
        return () => clearInterval(timer);
    }, []);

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
                            <ContactForm />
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
