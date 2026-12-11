'use client';

import SectionBackdrop from '@/components/ui/SectionBackdrop';
import SectionHeader from '@/components/ui/SectionHeader';
import SpotlightCard from '@/components/ui/SpotlightCard';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
    ShoppingCart, FileCheck2, Boxes, Calculator, Store, Workflow,
    ArrowUpRight, ArrowRight, GitBranch, ChevronDown, CheckCircle2, CreditCard,
} from 'lucide-react';

// Color de marca de DaxCloud (coral). El resto de la sección sigue la paleta de Jacana Dev.
const CORAL = '#FF6B5E';
const DISPLAY = { fontFamily: "'Cormorant Garamond', Georgia, serif" } as const;
const MONO = { fontFamily: 'var(--font-mono), ui-monospace, monospace' } as const;

const CAPABILITIES = [
    { icon: ShoppingCart, title: 'POS en la nube', body: 'Efectivo, tarjeta, pago mixto y venta a crédito.' },
    { icon: FileCheck2, title: 'Facturación electrónica', body: 'Comprobantes enviados directo a Hacienda.' },
    { icon: Boxes, title: 'Inventario', body: 'Control de stock por producto y por negocio.' },
    { icon: Calculator, title: 'Contabilidad y reportes', body: 'Números del negocio en un solo dashboard.' },
    { icon: Store, title: 'Catálogo y tienda online', body: 'Pedidos en línea que llegan al POS.' },
    { icon: Workflow, title: 'Automatizaciones', body: 'Flujos con n8n: cada pedido dispara una notificación.' },
] as const;

// Arquitectura real de producción (de arriba hacia abajo)
const LAYERS = [
    { label: 'Cliente', name: 'Aplicación web', tech: 'Next.js' },
    { label: 'Entrada', name: 'Proxy inverso y SSL', tech: 'Nginx · Certbot' },
    { label: 'Servicio', name: 'API multi-tenant', tech: 'NestJS' },
    { label: 'Datos', name: 'Base de datos', tech: 'PostgreSQL · Prisma' },
] as const;

const PIPELINE = ['git push', 'GitHub Actions', 'Imagen Docker', 'Docker Compose en VPS'] as const;

// Venta de ejemplo para la ilustración (datos ficticios)
const SAMPLE_ITEMS = [
    { name: 'Café americano', qty: 2, price: 1500 },
    { name: 'Sándwich de pollo', qty: 1, price: 3200 },
    { name: 'Jugo natural', qty: 1, price: 1800 },
] as const;
const SAMPLE_TOTAL = SAMPLE_ITEMS.reduce((sum, i) => sum + i.qty * i.price, 0);
const colones = (n: number) => `₡${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
const LAST_STEP = SAMPLE_ITEMS.length + 2; // ítems, pago, factura enviada

const fadeUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
};

/** Ilustración: una venta que se arma sola y termina con la factura enviada. */
function PosTicket() {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.35 });
    // El estado final se renderiza primero (servidor, sin JS y movimiento reducido): la ilustración nunca queda vacía.
    const [step, setStep] = useState(LAST_STEP);

    useEffect(() => {
        if (reduce || !inView) return;
        setStep(0);
        const id = setInterval(() => setStep((s) => (s >= LAST_STEP + 2 ? 0 : s + 1)), 1150);
        return () => clearInterval(id);
    }, [reduce, inView]);

    const shown = Math.min(step, SAMPLE_ITEMS.length);
    const paid = step >= SAMPLE_ITEMS.length + 1;
    const invoiced = step >= LAST_STEP;
    const subtotal = SAMPLE_ITEMS.slice(0, shown).reduce((sum, i) => sum + i.qty * i.price, 0);

    return (
        <div ref={ref} className="relative mx-auto w-full max-w-md" role="img" aria-label="Ilustración de una venta en caja: se agregan productos, se paga con tarjeta y se envía la factura electrónica.">
            <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${CORAL}22, transparent 65%)` }} />
            <div className="border border-slate-700/70 bg-[#0f151d] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                    <span className="flex items-center gap-2.5 text-xs uppercase tracking-[0.2em] text-slate-300">
                        <span className="h-2 w-2 rounded-full" style={{ background: CORAL }} aria-hidden="true" />
                        Caja 1
                    </span>
                    <span className="text-[11px] text-slate-500" style={MONO}>Venta #1042</span>
                </div>

                <ul className="min-h-[168px] space-y-0 px-5 py-4">
                    <AnimatePresence initial={false}>
                        {SAMPLE_ITEMS.slice(0, shown).map((item) => (
                            <motion.li
                                key={item.name}
                                initial={{ opacity: 0, x: -16, height: 0 }}
                                animate={{ opacity: 1, x: 0, height: 'auto' }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                            >
                                <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-slate-800 py-2.5">
                                    <span className="text-sm text-slate-200">
                                        <span className="mr-2 text-slate-500" style={MONO}>{item.qty}×</span>
                                        {item.name}
                                    </span>
                                    <span className="text-sm tabular-nums text-slate-300">{colones(item.qty * item.price)}</span>
                                </div>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                    {shown === 0 && <li className="py-2.5 text-sm text-slate-500">Escaneando productos…</li>}
                </ul>

                <div className="border-t border-slate-800 bg-slate-900/40 px-5 py-4">
                    <div className="flex items-end justify-between">
                        <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Total</span>
                        <span className="text-3xl font-light tabular-nums text-white" style={DISPLAY}>
                            {colones(invoiced || paid ? SAMPLE_TOTAL : subtotal)}
                        </span>
                    </div>

                    <div className="mt-4 grid gap-2">
                        <motion.div
                            animate={{ opacity: paid ? 1 : 0.35 }}
                            className="flex items-center gap-2.5 border border-slate-800 px-3 py-2 text-xs text-slate-300"
                        >
                            <CreditCard className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {paid ? 'Pago con tarjeta aprobado' : 'Esperando pago'}
                        </motion.div>
                        <motion.div
                            animate={{ opacity: invoiced ? 1 : 0.35 }}
                            className={`flex items-center gap-2.5 border px-3 py-2 text-xs transition-colors ${invoiced ? 'border-lime-400/50 bg-lime-400/10 text-lime-200' : 'border-slate-800 text-slate-300'}`}
                        >
                            <CheckCircle2 className={`h-3.5 w-3.5 ${invoiced ? 'text-lime-300' : 'text-slate-500'}`} aria-hidden="true" />
                            {invoiced ? 'Factura electrónica enviada a Hacienda' : 'Factura electrónica pendiente'}
                        </motion.div>
                    </div>
                </div>
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-500">Ilustración con datos de ejemplo</p>
        </div>
    );
}

export default function DaxCloudShowcase() {
    return (
        <section id="daxcloud" aria-labelledby="daxcloud-title" className="relative overflow-hidden border-t border-slate-800/40 bg-[#090d13] py-20 sm:py-28 md:py-32">
            <SectionBackdrop variant="beam" accent="#FF6B5E" secondary="#5f7fa8" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/4 h-[520px] w-[520px] animate-aurora rounded-full opacity-[0.08] blur-[150px]"
                style={{ background: CORAL }}
            />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-6 md:px-8">
                <motion.div {...fadeUp} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                    <SectionHeader
                        id="daxcloud-title"
                        index="01"
                        eyebrow="Producto estrella"
                        title={
                            <>
                                <span className="inline-flex items-center gap-4">
                                    DaxCloud
                                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: CORAL }} aria-hidden="true" />
                                </span>
                                <br />
                                <em className="not-italic text-slate-400">el sistema operativo de tu negocio</em>
                            </>
                        }
                        description="Un SaaS propio de Jacana Dev, en producción. La mejor prueba de cómo construimos software."
                    />
                </motion.div>

                <div className="grid gap-5 lg:grid-cols-12">
                    {/* Ilustración */}
                    <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-7">
                        <SpotlightCard glow="255,107,94" className="h-full border border-slate-800/80 bg-[#0d131b]">
                            <div className="flex h-full flex-col justify-between gap-10 p-6 sm:p-9">
                                <div>
                                    <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400" style={MONO}>Una venta, de punta a punta</p>
                                    <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-300">
                                        Ventas, inventario, facturación electrónica y tienda online en una sola plataforma multi-negocio,
                                        pensada para comercios de Costa Rica y Latinoamérica.
                                    </p>
                                </div>
                                <PosTicket />
                                <div className="flex flex-wrap gap-3">
                                    <a
                                        href="https://daxcloud.shop"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group inline-flex items-center gap-2.5 bg-lime-400 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#090d13] transition-colors hover:bg-lime-300"
                                    >
                                        Visitar DaxCloud
                                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                                        <span className="sr-only">(se abre en una pestaña nueva)</span>
                                    </a>
                                    <Link
                                        href="/projects"
                                        className="inline-flex items-center gap-2 border border-slate-600 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.15em] text-slate-200 transition-colors hover:border-lime-400/60 hover:text-white"
                                    >
                                        Ver más proyectos
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>
                        </SpotlightCard>
                    </motion.div>

                    {/* Capacidades */}
                    <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-5">
                        <SpotlightCard className="h-full border border-slate-800/80 bg-[#0d131b]">
                            <ul className="grid h-full grid-cols-1 divide-y divide-slate-800/80 sm:grid-cols-2 sm:divide-y-0">
                                {CAPABILITIES.map(({ icon: Icon, title, body }, i) => (
                                    <li
                                        key={title}
                                        className={`group/cap p-6 transition-colors hover:bg-lime-400/[0.04] sm:p-7 ${i % 2 === 0 ? 'sm:border-r sm:border-slate-800/80' : ''} ${i < CAPABILITIES.length - 2 ? 'sm:border-b sm:border-slate-800/80' : ''}`}
                                    >
                                        <Icon className="h-5 w-5 text-lime-400/80 transition-all group-hover/cap:-translate-y-0.5 group-hover/cap:text-lime-300" aria-hidden="true" />
                                        <h3 className="mt-4 text-base font-medium text-white">{title}</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{body}</p>
                                    </li>
                                ))}
                            </ul>
                        </SpotlightCard>
                    </motion.div>

                    {/* Arquitectura */}
                    <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-12">
                        <SpotlightCard className="border border-slate-800/80 bg-[#0d131b]">
                            <div className="grid gap-10 p-6 sm:p-9 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
                                <div>
                                    <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300/90" style={MONO}>Bajo el capó</p>
                                    <h3 className="mt-3 text-3xl font-light text-white sm:text-4xl" style={DISPLAY}>Arquitectura en producción</h3>
                                    <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                                        Lo que corre hoy: cada capa tiene un rol claro y cada cambio llega a producción de forma automática.
                                    </p>

                                    <div className="mt-8">
                                        <p className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-slate-300" style={MONO}>
                                            <GitBranch className="h-3.5 w-3.5 text-lime-400/80" aria-hidden="true" />
                                            Despliegue continuo
                                        </p>
                                        <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
                                            {PIPELINE.map((step, i) => (
                                                <li key={step} className="flex items-center gap-2">
                                                    <span className="border border-slate-700 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-slate-200" style={MONO}>{step}</span>
                                                    {i < PIPELINE.length - 1 && <ArrowRight className="h-3 w-3 text-lime-400/50" aria-hidden="true" />}
                                                </li>
                                            ))}
                                        </ol>
                                        <p className="mt-4 text-xs leading-relaxed text-slate-500">Monorepo con Turborepo · Docker · Nginx · migraciones con Prisma.</p>
                                    </div>
                                </div>

                                <div>
                                    <ol>
                                        {LAYERS.map((layer, i) => (
                                            <li key={layer.label}>
                                                <div className="flex items-center justify-between gap-4 border border-slate-800 bg-slate-900/40 px-5 py-4 transition-colors hover:border-lime-400/40">
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{layer.label}</p>
                                                        <p className="mt-0.5 text-sm text-slate-100">{layer.name}</p>
                                                    </div>
                                                    <span className="shrink-0 text-right text-xs uppercase tracking-[0.12em] text-lime-300" style={MONO}>{layer.tech}</span>
                                                </div>
                                                {i < LAYERS.length - 1 && <ChevronDown className="mx-auto my-1 h-3.5 w-3.5 text-slate-600" aria-hidden="true" />}
                                            </li>
                                        ))}
                                    </ol>
                                    <div className="mt-3 flex items-center justify-between gap-4 border border-dashed border-slate-700 px-5 py-4">
                                        <div>
                                            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">Lateral</p>
                                            <p className="mt-0.5 text-sm text-slate-100">Automatizaciones</p>
                                        </div>
                                        <span className="text-xs uppercase tracking-[0.12em] text-lime-300" style={MONO}>n8n</span>
                                    </div>
                                </div>
                            </div>
                        </SpotlightCard>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
