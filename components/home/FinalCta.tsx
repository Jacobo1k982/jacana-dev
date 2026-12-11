// components/home/FinalCta.tsx
import Link from 'next/link';
import { ArrowRight, Mail, MessageCircle, Phone, Clock } from 'lucide-react';
import { RESPONSE_TIME, WHATSAPP_URL } from '@/app/Contact/shared';

const DISPLAY = { fontFamily: "'Cormorant Garamond', Georgia, serif" } as const;

const CHANNELS = [
    { icon: MessageCircle, label: 'WhatsApp', value: 'Escríbenos ahora', href: WHATSAPP_URL, external: true },
    { icon: Mail, label: 'Correo', value: 'soporte@jacana-dev.com', href: 'mailto:soporte@jacana-dev.com', external: false },
    { icon: Phone, label: 'Teléfono', value: '+506 8790 5876', href: 'tel:+50687905876', external: false },
] as const;

export default function FinalCta() {
    return (
        <section aria-labelledby="cta-title" className="relative overflow-hidden bg-[#090d13] py-24 sm:py-32">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime-400/50 to-transparent" />
                <div className="absolute left-1/2 top-1/2 h-[480px] w-[min(95vw,820px)] -translate-x-1/2 -translate-y-1/2 animate-aurora rounded-full bg-lime-400/[0.08] blur-[130px]" />
            </div>

            <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6">
                <div className="text-center">
                    <p className="inline-flex items-center gap-2.5 border border-slate-700 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-lime-400" aria-hidden="true" />
                        Respondemos en {RESPONSE_TIME}
                    </p>
                    <h2 id="cta-title" className="mt-8 text-balance text-4xl font-light leading-[1.06] tracking-tight text-white sm:text-5xl md:text-7xl" style={DISPLAY}>
                        ¿Tienes una idea o un sistema que <em className="not-italic text-lime-300">mejorar</em>?
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                        Cuéntanos qué necesitas. Te respondemos con una propuesta clara y los siguientes pasos.
                    </p>

                    <div className="mt-10 flex justify-center">
                        <Link
                            href="/Contact"
                            className="group inline-flex items-center justify-center gap-3 bg-lime-400 px-10 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#090d13] shadow-[0_0_50px_-12px_rgba(176,208,0,0.8)] transition-colors hover:bg-lime-300"
                        >
                            Cotiza tu proyecto
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <ul className="mt-14 grid gap-px border border-slate-800/80 bg-slate-800/80 sm:grid-cols-3">
                    {CHANNELS.map(({ icon: Icon, label, value, href, external }) => (
                        <li key={label} className="bg-[#0b1017]">
                            <a
                                href={href}
                                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                className="group flex h-full flex-col gap-2 p-6 outline-none transition-colors hover:bg-lime-400/[0.05] focus-visible:bg-lime-400/[0.07]"
                            >
                                <Icon className="h-5 w-5 text-lime-400/80 transition-colors group-hover:text-lime-300" aria-hidden="true" />
                                <span className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{label}</span>
                                <span className="text-base text-white">{value}</span>
                                {external && <span className="sr-only">(se abre en una pestaña nueva)</span>}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
