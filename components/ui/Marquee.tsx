// Cinta de texto que se desplaza sola (solo CSS). Se duplica la lista para que el bucle sea continuo.
// Los elementos duplicados se ocultan a lectores de pantalla.

interface Props {
    items: readonly string[];
    className?: string;
}

export default function Marquee({ items, className = '' }: Props) {
    const row = (hidden: boolean) => (
        <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
            {items.map((item) => (
                <li key={`${hidden ? 'b' : 'a'}-${item}`} className="flex items-center whitespace-nowrap">
                    <span className="px-5 text-xs font-medium uppercase tracking-[0.22em] text-slate-300 sm:px-7">{item}</span>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-lime-400/60" />
                </li>
            ))}
        </ul>
    );

    return (
        <div
            className={`marquee-pause relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] ${className}`}
        >
            <div className="animate-marquee flex w-max">
                {row(false)}
                {row(true)}
            </div>
        </div>
    );
}
