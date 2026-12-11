// Tecnologías: solo se destacan las que tienen evidencia en proyectos publicados.
// Componente de servidor: sin pestañas ni barras subjetivas.
import { Monitor, Server, Cloud, GitBranch, Database, Brain } from 'lucide-react';
import SectionBackdrop from '@/components/ui/SectionBackdrop';
import SectionHeader from '@/components/ui/SectionHeader';
import technologiesData from '@/data/technologies.json';
import { getTechEvidence } from '@/lib/tech-evidence';

const MONO = { fontFamily: 'var(--font-mono), ui-monospace, monospace' } as const;

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Monitor, Server, Cloud, GitBranch, Database, Brain,
};

interface TechCategory {
    title: string;
    icon: string;
    technologies: Array<{ id: string; name: string }>;
}

export default function TechSection() {
    const categories = Object.entries(technologiesData) as [string, TechCategory][];

    const rows = categories.map(([key, cat]) => {
        const items = cat.technologies.map((t) => ({ name: t.name, ...getTechEvidence(t.name) }));
        return {
            key,
            title: cat.title,
            Icon: iconMap[cat.icon] ?? Monitor,
            used: items.filter((i) => i.count > 0).sort((a, b) => b.count - a.count),
            known: items.filter((i) => i.count === 0),
        };
    });

    const totalUsed = rows.reduce((n, r) => n + r.used.length, 0);

    return (
        <section id="tech" aria-labelledby="tech-title" className="relative overflow-hidden border-t border-slate-800/40 bg-[#0d1117] py-20 sm:py-28 md:py-32">
            <SectionBackdrop variant="grid" />
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 md:px-8">
                <SectionHeader
                    id="tech-title"
                    index="05"
                    eyebrow="Tecnología"
                    title="Herramientas que ya están en producción"
                    description={`${totalUsed} tecnologías que usamos en nuestros proyectos publicados. El número indica en cuántos proyectos aparece.`}
                />

                <div className="grid gap-px border border-slate-800/80 bg-slate-800/80 sm:grid-cols-2 lg:grid-cols-3">
                    {rows.map(({ key, title, Icon, used, known }) => (
                        <div key={key} className="bg-[#0d1117] p-6 sm:p-7">
                            <h3 className="flex items-center gap-3 text-sm font-medium uppercase tracking-[0.2em] text-white">
                                <Icon className="h-4 w-4 text-lime-400/80" />
                                {title}
                            </h3>

                            {used.length > 0 ? (
                                <ul className="mt-5 flex flex-wrap gap-2">
                                    {used.map((t) => (
                                        <li
                                            key={t.name}
                                            title={`Usada en: ${t.titles.join(', ')}`}
                                            className="flex items-center gap-2.5 border border-lime-400/25 bg-lime-400/[0.05] px-3 py-1.5 text-sm text-slate-100"
                                        >
                                            {t.name}
                                            <span className="text-[11px] tabular-nums text-lime-300" style={MONO}>
                                                ×{t.count}
                                                <span className="sr-only"> proyectos</span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-5 text-sm text-slate-500">Aún sin proyectos publicados en esta categoría.</p>
                            )}

                            {known.length > 0 && (
                                <p className="mt-5 text-xs leading-relaxed text-slate-500">
                                    <span className="uppercase tracking-[0.18em]">También conocemos:</span> {known.map((k) => k.name).join(', ')}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
