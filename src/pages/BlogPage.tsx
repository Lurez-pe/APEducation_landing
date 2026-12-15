import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, User } from 'lucide-react';
import { getAllPosts } from '../lib/blog';
import { formatDate } from '../lib/format';
import { Seo } from '../components/Seo';
import { resolveAssetUrl } from '../components/announcementStyles';

export const BlogPage: React.FC = () => {
  const posts = getAllPosts();

  return (
    <div className="min-h-[70vh] pt-32 lg:pt-40 pb-20">
      <Seo
        title="Blog | AP Education"
        description="Notas, ideas y recursos sobre aprendizaje, metodología STEAM y acompañamiento educativo de AP Education."
        path="/blog"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4705ED] dark:text-[#00E19B] hover:text-[#FE007A] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#151433] border border-gray-200 dark:border-[#232252] text-xs font-bold uppercase tracking-wider text-[#FE007A] mb-4 shadow-sm">
          Blog
        </span>
        <h1 className="font-heading font-extrabold text-3xl sm:text-5xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent leading-[1.1] tracking-tight mb-4">
          Notas y recursos
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">
          Ideas, métodos y experiencias para acompañar el aprendizaje. Comparte cada nota con tu comunidad en LinkedIn.
        </p>

        {posts.length === 0 ? (
          <p className="mt-12 text-center text-gray-500 dark:text-gray-400">Pronto publicaremos nuevas notas.</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#4705ED] via-[#FE007A] to-[#00E19B]">
                  {post.cover ? (
                    <img
                      src={resolveAssetUrl(post.cover)}
                      alt={post.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-white/80" />
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#4705ED]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#4705ED] dark:bg-[#00E19B]/10 dark:text-[#00E19B]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <h2 className="mt-3 font-heading font-bold text-lg text-[#1C1C42] dark:text-white leading-tight">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="mt-4 flex flex-1 flex-col justify-end gap-2 pt-2 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#FE007A]" />
                      {formatDate(post.date)}
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#00E19B]" />
                        {post.author}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FE007A] group-hover:underline">
                        Leer nota
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
