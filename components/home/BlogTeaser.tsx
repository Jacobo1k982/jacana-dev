// components/home/BlogTeaser.tsx
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllPosts } from '@/lib/blog';
import PostCard from '@/components/blog/PostCard';
import SectionBackdrop from '@/components/ui/SectionBackdrop';
import SectionHeader from '@/components/ui/SectionHeader';

export default function BlogTeaser() {
    const posts = getAllPosts().slice(0, 3);
    if (posts.length === 0) return null;

    return (
        <section aria-labelledby="blog-title" className="relative overflow-hidden bg-[#0d1117] py-20 sm:py-28">
            <SectionBackdrop variant="spotlight" />
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 md:px-8">
                <SectionHeader
                    id="blog-title"
                    index="06"
                    eyebrow="Blog"
                    title="Notas desde el taller"
                    description={
                        <Link href="/blog" className="group inline-flex items-center gap-3 text-sm font-medium text-lime-300 transition-colors hover:text-lime-200">
                            Ver todos los artículos
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                    }
                />

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {posts.map((p) => (
                        <PostCard key={p.slug} post={p} />
                    ))}
                </div>
            </div>
        </section>
    );
}
