'use client';

import { useState, useEffect } from 'react';
import NextImage from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, X, Home, Layers, Monitor, Server, Smartphone, Cloud,
    Database, Brain, Plug, Users, FolderKanban, Code2, Palette,
    Terminal, CloudCog, GitBranch, FileText, Mail, ChevronRight,
    ChevronDown, Sparkles, Zap, ArrowRight, ExternalLink, Star,
    TrendingUp, Shield, Cpu, Globe, Rocket, Settings, PenTool, Code,
    Hexagon, Plus, LogIn
} from 'lucide-react';
import navLinksData from '@/data/navLinks.json';
import { LoginDialog, RegisterDialog, UserMenu } from '@/components/auth';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Home, Layers, Monitor, Server, Smartphone, Cloud,
    Database, Brain, Plug, Users, FolderKanban, Code2, Palette,
    Terminal, CloudCog, GitBranch, FileText, Mail, ChevronRight,
    Sparkles, Zap, Cpu, Rocket, ArrowRight, ExternalLink, Star,
    TrendingUp, Shield, Globe, Settings, PenTool, Code, Hexagon,
};

const navLinks = navLinksData.map(link => ({
    ...link,
    icon: iconMap[link.icon] || ChevronRight,
    submenu: link.submenu?.map(item => ({
        ...item,
        icon: iconMap[item.icon] || ChevronRight,
    })),
}));

const categoryAccent: Record<string, string> = {
    'Desarrollo Frontend': 'text-sky-400 border-sky-400/30 bg-sky-400/5',
    'Desarrollo Backend': 'text-indigo-400 border-indigo-400/30 bg-indigo-400/5',
    'Aplicaciones Móviles': 'text-violet-400 border-violet-400/30 bg-violet-400/5',
    'Cloud & DevOps': 'text-orange-400 border-orange-400/30 bg-orange-400/5',
    'Bases de Datos': 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5',
    'Inteligencia Artificial': 'text-rose-400 border-rose-400/30 bg-rose-400/5',
    'APIs & Integraciones': 'text-lime-400 border-lime-400/30 bg-lime-400/5',
    'Consultoría Técnica': 'text-teal-400 border-teal-400/30 bg-teal-400/5',
    default: 'text-lime-400 border-lime-400/30 bg-lime-400/5',
};

const getAccent = (label: string) =>
    (categoryAccent[label] ?? categoryAccent.default).split(' ');

// ─── Flat className constants — evitan hydration mismatch por \r\n en template literals ──
const cx = {
    btnLogin: 'flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 xl:px-4 py-2 text-[11px] font-medium uppercase tracking-[0.13em] text-slate-400 hover:text-white border border-transparent hover:border-white/10 rounded-sm transition-all duration-200',
    // CTA de negocio — la acción que realmente mueve la aguja (antes: "Registrarse")
    btnPrimary: 'flex shrink-0 items-center gap-1.5 whitespace-nowrap px-5 py-2 bg-white text-[#090d13] text-[11px] font-semibold uppercase tracking-[0.13em] hover:bg-lime-50 transition-colors duration-200',
    btnHamburger: 'lg:hidden w-10 h-10 flex items-center justify-center border border-white/10 hover:border-lime-400/30 transition-colors duration-200',
};

// ─── Scroll progress bar ─────────────────────────────────────────────────────
function ScrollProgress() {
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        const update = () => {
            const h = document.documentElement.scrollHeight - window.innerHeight;
            setProgress(h > 0 ? (window.scrollY / h) * 100 : 0);
        };
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);
    return (
        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/5">
            <motion.div
                className="h-full bg-gradient-to-r from-lime-400/80 to-lime-300/60"
                style={{ scaleX: progress / 100, transformOrigin: 'left' }}
            />
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
    const [openMobileSubmenu, setOpenMobileSubmenu] = useState<string | null>(null);
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const { data: session, status } = useSession();
    const isAuthenticated = status === 'authenticated';
    const user = session?.user;
    const handleLogout = () => signOut({ callbackUrl: '/' });

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMenuOpen]);

    return (
        <>
            {/* ════════════════════════════════
                DESKTOP NAVBAR
            ════════════════════════════════ */}
            <motion.nav
                initial={{ y: -80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-[#090d13]/96 backdrop-blur-2xl border-b border-white/[0.06] shadow-xl shadow-black/40' : 'bg-transparent'}`}
            >
                <ScrollProgress />
                <div className="max-w-7xl mx-auto px-5 md:px-8">
                    <div className="flex items-center justify-between h-16 md:h-[68px]">

                        {/* Logo */}
                        <motion.a
                            href="/"
                            aria-label="Jacana Developers — inicio"
                            className="shrink-0 flex items-center gap-3"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <NextImage
                                src="/logo-mark.png"
                                alt=""
                                width={48}
                                height={48}
                                priority
                                className="w-11 h-11 md:w-12 md:h-12 object-contain drop-shadow-[0_0_14px_rgba(176,208,0,0.25)]"
                            />
                            <span className="hidden sm:flex flex-col leading-none" aria-hidden="true">
                                <span
                                    className="text-[17px] text-white tracking-[0.04em]"
                                    style={{ fontFamily: 'var(--font-logo), system-ui, sans-serif' }}
                                >
                                    JACANA
                                </span>
                                <span
                                    className="mt-1 text-[8px] font-bold uppercase text-lime-400"
                                    style={{ fontFamily: 'var(--font-logo-sub), var(--font-logo), system-ui, sans-serif', letterSpacing: '0.42em' }}
                                >
                                    Developers
                                </span>
                            </span>
                        </motion.a>

                        {/* Center nav links */}
                        <nav className="hidden lg:flex items-center">
                            {navLinks.map(link => {
                                const hasSubmenu = !!link.submenu?.length;
                                const isOpen = hoveredMenu === link.label;
                                return (
                                    <div
                                        key={link.label}
                                        className="relative"
                                        onMouseEnter={() => hasSubmenu && setHoveredMenu(link.label)}
                                        onMouseLeave={() => setHoveredMenu(null)}
                                    >
                                        <a
                                            href={link.href}
                                            className={`relative flex items-center gap-1 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors duration-200 ${isOpen ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                                        >
                                            {link.label}
                                            {hasSubmenu && (
                                                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                                    <ChevronDown className="w-3 h-3 opacity-40" />
                                                </motion.span>
                                            )}
                                            <motion.span
                                                className="absolute bottom-0 left-3.5 right-3.5 h-px bg-lime-400/70"
                                                initial={false}
                                                animate={{ scaleX: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
                                                style={{ transformOrigin: 'left' }}
                                                transition={{ duration: 0.2 }}
                                            />
                                        </a>
                                    </div>
                                );
                            })}
                        </nav>

                        {/* Right CTA */}
                        <div className="hidden lg:flex items-center gap-2">
                            {isAuthenticated && user ? (
                                <UserMenu onLogout={handleLogout} />
                            ) : (
                                <>
                                    <motion.button
                                        onClick={() => setShowLogin(true)}
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.97 }}
                                        className={cx.btnLogin}
                                        aria-label="Iniciar sesión"
                                    >
                                        <LogIn className="w-3 h-3" />
                                        <span className="hidden xl:inline">Iniciar sesión</span>
                                    </motion.button>
                                    <motion.a
                                        href="/Contact"
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.97 }}
                                        className={cx.btnPrimary}
                                    >
                                        Cotiza tu proyecto
                                        <ArrowRight className="w-3 h-3" />
                                    </motion.a>
                                </>
                            )}
                        </div>

                        {/* Mobile toggle */}
                        <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            aria-label="Toggle menu"
                            className={cx.btnHamburger}
                        >
                            <AnimatePresence mode="wait">
                                {isMenuOpen ? (
                                    <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                        <X className="w-[18px] h-[18px] text-lime-400" />
                                    </motion.div>
                                ) : (
                                    <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                        <Menu className="w-[18px] h-[18px] text-slate-400" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    </div>
                </div>
            </motion.nav>

            {/* ════════════════════════════════
                DESKTOP MEGA MENU
            ════════════════════════════════ */}
            <AnimatePresence>
                {hoveredMenu && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed top-[68px] left-0 right-0 z-40"
                        onMouseEnter={() => setHoveredMenu(hoveredMenu)}
                        onMouseLeave={() => setHoveredMenu(null)}
                    >
                        {navLinks.filter(l => l.label === hoveredMenu && l.submenu?.length).map(link => (
                            <div key={link.label} className="max-w-7xl mx-auto px-5 md:px-8 pt-1">
                                <div className="bg-[#0d1117]/98 backdrop-blur-2xl border border-white/[0.07] shadow-2xl shadow-black/50">
                                    <div className="h-px bg-gradient-to-r from-transparent via-lime-400/40 to-transparent" />
                                    <div className="grid grid-cols-4 divide-x divide-white/[0.05]">

                                        {/* Left info panel */}
                                        <div className="p-7 flex flex-col justify-between gap-6">
                                            <div>
                                                <p className="text-[9px] uppercase tracking-[0.35em] text-lime-400/60 mb-3">
                                                    — {link.label}
                                                </p>
                                                <h3
                                                    className="text-[22px] font-light text-white leading-tight mb-3"
                                                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                                                >
                                                    {link.description ?? 'Nuestros servicios'}
                                                </h3>
                                                <p className="text-[12px] text-slate-500 leading-relaxed">
                                                    Resultados medibles, entregados a tiempo — sin sorpresas en el camino.
                                                </p>
                                            </div>
                                            <motion.a
                                                href={link.href}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="flex items-center justify-center gap-2 py-3 bg-white text-[#090d13] text-[11px] font-semibold uppercase tracking-[0.13em] hover:bg-lime-50 transition-colors"
                                            >
                                                Ver todos los servicios
                                                <ArrowRight className="w-3 h-3" />
                                            </motion.a>
                                        </div>

                                        {/* Submenu grid */}
                                        <div className="col-span-3 p-7">
                                            <div className="grid grid-cols-3 gap-px bg-white/[0.04]">
                                                {link.submenu?.map((item, idx) => {
                                                    const SubIcon = item.icon;
                                                    const [iconColor, borderColor, bgColor] = getAccent(item.label);
                                                    return (
                                                        <motion.a
                                                            key={item.label}
                                                            href={item.href}
                                                            initial={{ opacity: 0, y: 6 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: idx * 0.025 }}
                                                            className="group bg-[#0d1117] p-5 hover:bg-slate-900/70 transition-colors duration-150 flex items-start gap-3.5"
                                                        >
                                                            <span className={`mt-0.5 w-8 h-8 shrink-0 flex items-center justify-center border ${borderColor} ${bgColor}
                                                                group-hover:brightness-125 transition-all`}>
                                                                <SubIcon className={`w-3.5 h-3.5 ${iconColor}`} />
                                                            </span>
                                                            <div>
                                                                <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-slate-300 group-hover:text-white transition-colors mb-1">
                                                                    {item.label}
                                                                </p>
                                                                <p className="text-[11px] text-slate-600 group-hover:text-slate-500 transition-colors leading-relaxed line-clamp-2">
                                                                    {item.description}
                                                                </p>
                                                            </div>
                                                        </motion.a>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-px bg-gradient-to-r from-transparent via-lime-400/10 to-transparent" />
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ════════════════════════════════
                MOBILE DRAWER
            ════════════════════════════════ */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setIsMenuOpen(false)}
                            className="fixed inset-0 bg-[#010409]/75 backdrop-blur-md z-[60] lg:hidden"
                        />

                        {/* Drawer panel */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                            className="fixed top-0 right-0 h-[100dvh] w-full max-w-[340px] z-[70] lg:hidden flex flex-col bg-[#161b22] border-l border-lime-400/25 shadow-[-24px_0_60px_-12px_rgba(0,0,0,0.8)]"
                        >

                            {/* Línea de acento superior */}
                            <div className="h-0.5 shrink-0 bg-gradient-to-r from-transparent via-lime-400/70 to-transparent" />

                            {/* ── Header ── */}
                            <div className="flex-shrink-0 flex items-center justify-between px-5 h-16 border-b border-lime-400/15 bg-[#10151c]">
                                <NextImage src="/logo-mark.png" alt="Jacana Dev" width={44} height={44} className="w-11 h-11 object-contain" />
                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="w-9 h-9 flex items-center justify-center border border-white/10 hover:border-lime-400/30 text-slate-500 hover:text-white transition-all"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* ── Scrollable nav ── */}
                            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                                <nav className="px-4 py-3">
                                    {navLinks.map((link, linkIdx) => {
                                        const Icon = link.icon;
                                        const hasSubmenu = Array.isArray(link.submenu) && link.submenu.length > 0;
                                        const isOpen = openMobileSubmenu === link.label;

                                        return (
                                            <motion.div
                                                key={link.label}
                                                initial={{ opacity: 0, x: 16 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: linkIdx * 0.04, duration: 0.3 }}
                                            >
                                                {hasSubmenu ? (
                                                    <>
                                                        <button
                                                            onClick={() => setOpenMobileSubmenu(isOpen ? null : link.label)}
                                                            className={`w-full flex items-center justify-between px-3 py-3.5 rounded-sm transition-colors duration-150 ${isOpen ? 'bg-lime-400/10 text-white' : 'text-slate-300 hover:text-white hover:bg-lime-400/[0.07]'}`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <Icon className={`w-4 h-4 transition-colors ${isOpen ? 'text-lime-400' : 'text-slate-400'}`} />
                                                                <span className="text-[11px] font-medium uppercase tracking-[0.12em]">
                                                                    {link.label}
                                                                </span>
                                                            </div>
                                                            <motion.span
                                                                animate={{ rotate: isOpen ? 45 : 0 }}
                                                                transition={{ duration: 0.2 }}
                                                            >
                                                                <Plus className={`w-3.5 h-3.5 transition-colors ${isOpen ? 'text-lime-400' : 'text-slate-400'}`} />
                                                            </motion.span>
                                                        </button>

                                                        <AnimatePresence initial={false}>
                                                            {isOpen && (
                                                                <motion.div
                                                                    key="sub"
                                                                    initial={{ height: 0, opacity: 0 }}
                                                                    animate={{ height: 'auto', opacity: 1 }}
                                                                    exit={{ height: 0, opacity: 0 }}
                                                                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                                                                    className="overflow-hidden"
                                                                >
                                                                    <div className="ml-3 mt-1 mb-2 pl-4 pb-1 border-l border-lime-400/20">
                                                                        {link.submenu!.map((item, idx) => {
                                                                            const SubIcon = item.icon;
                                                                            const [iconColor] = getAccent(item.label);
                                                                            return (
                                                                                <motion.a
                                                                                    key={item.label}
                                                                                    href={item.href}
                                                                                    initial={{ opacity: 0, x: -6 }}
                                                                                    animate={{ opacity: 1, x: 0 }}
                                                                                    transition={{ delay: idx * 0.035 }}
                                                                                    onClick={() => setIsMenuOpen(false)}
                                                                                    className="group flex items-start gap-3 py-2.5 px-2 rounded-sm hover:bg-lime-400/[0.07] transition-colors"
                                                                                >
                                                                                    <SubIcon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${iconColor} opacity-50 group-hover:opacity-100 transition-opacity`} />
                                                                                    <div className="min-w-0">
                                                                                        <p className="text-[11px] font-medium text-slate-300 group-hover:text-slate-200 transition-colors leading-snug">
                                                                                            {item.label}
                                                                                        </p>
                                                                                        {item.description && (
                                                                                            <p className="text-[10px] text-slate-400 group-hover:text-slate-500 mt-0.5 leading-relaxed line-clamp-1 transition-colors">
                                                                                                {item.description}
                                                                                            </p>
                                                                                        )}
                                                                                    </div>
                                                                                </motion.a>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </>
                                                ) : (
                                                    <a
                                                        href={link.href}
                                                        onClick={() => setIsMenuOpen(false)}
                                                        className="flex items-center justify-between px-3 py-3.5 rounded-sm text-slate-300 hover:text-white hover:bg-lime-400/[0.07] transition-colors duration-150 group"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Icon className="w-4 h-4 text-slate-400 group-hover:text-lime-400/80 transition-colors" />
                                                            <span className="text-[11px] font-medium uppercase tracking-[0.12em]">
                                                                {link.label}
                                                            </span>
                                                        </div>
                                                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-lime-400/60 transition-colors" />
                                                    </a>
                                                )}
                                            </motion.div>
                                        );
                                    })}
                                </nav>
                            </div>

                            {/* ── Footer — auth ── */}
                            <div className="flex-shrink-0">
                                {/* Separator with gradient fade */}
                                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                                {!isAuthenticated ? (
                                    <div
                                        className="p-5 flex flex-col gap-3 bg-[#10151c] border-t border-lime-400/10"
                                        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))' }}
                                    >
                                        {/* Section label — enfocado en negocio, no en la cuenta */}
                                        <p className="text-[9px] uppercase tracking-[0.3em] text-slate-400 text-center">
                                            ¿Tienes un proyecto en mente?
                                        </p>

                                        {/* Cotiza tu proyecto — CTA principal, filled */}
                                        <motion.a
                                            href="/Contact"
                                            onClick={() => setIsMenuOpen(false)}
                                            whileTap={{ scale: 0.97 }}
                                            className="w-full flex items-center justify-center gap-2 py-3.5 bg-white hover:bg-lime-50 active:bg-lime-100 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#090d13] transition-colors duration-200"
                                        >
                                            Cotiza tu proyecto
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </motion.a>

                                        {/* Iniciar sesión — ghost outlined, para clientes existentes */}
                                        <motion.button
                                            onClick={() => { setIsMenuOpen(false); setShowLogin(true); }}
                                            whileTap={{ scale: 0.97 }}
                                            className="w-full flex items-center justify-center gap-2 py-3.5 border border-slate-700 hover:border-slate-500 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-300 hover:text-white transition-all duration-200 rounded-sm"
                                        >
                                            <LogIn className="w-3.5 h-3.5 opacity-60" />
                                            ¿Ya eres cliente? Inicia sesión
                                        </motion.button>
                                    </div>
                                ) : (
                                    <div
                                        className="p-5 bg-[#10151c] border-t border-lime-400/10"
                                        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))' }}
                                    >
                                        <UserMenu onLogout={handleLogout} />
                                    </div>
                                )}
                            </div>

                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* ── Auth dialogs ── */}
            <LoginDialog
                isOpen={showLogin}
                onClose={() => setShowLogin(false)}
                onSwitchToRegister={() => { setShowLogin(false); setShowRegister(true); }}
            />
            <RegisterDialog
                isOpen={showRegister}
                onClose={() => setShowRegister(false)}
                onSwitchToLogin={() => { setShowRegister(false); setShowLogin(true); }}
            />
        </>
    );
}