import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, User } from 'lucide-react';
import { getPostBySlug } from '../lib/blog';
import { formatDate } from '../lib/format';
import { Seo } from '../components/Seo';
import { ShareButtons } from '../components/ShareButtons';
import { Markdown } from '../components/Markdown';
import { resolveAssetUrl } from '../components/announcementStyles';
import { SITE_URL } from '../site';

const backLink =
  'inline-flex items-center gap-2 text-sm font-bold text-[#4705ED] dark:text-[#00E19B] hover:text-[#FE007A] transition-colors';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  if (!post) {
    return (
      <div className="min-h-[60vh] pt-40 pb-20">
        <Seo
          title="Nota no encontrada | AP Education"
          description="La nota que buscas no está disponible. Revisa las publicaciones del blog de AP Education."
          path="/blog"
        />
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#1C1C42] dark:text-white mb-4">
            Nota no encontrada
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Puede que el enlace haya cambiado o que la publicación ya no esté disponible.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#e0006c]"
          >
            Ver todas las notas
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const path = `/blog/${post.slug}`;
  const url = `${SITE_URL}${path}`;

  return (
    <div className="min-h-[70vh] pt-32 lg:pt-40 pb-20">
      <Seo
        title={`${post.title} | AP Education`}
        description={post.excerpt}
        path={path}
        image={post.cover}
        type="article"
      />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link to="/blog" className={backLink}>
            <ArrowLeft className="w-4 h-4" />
            Volver al blog
          </Link>
          <Link to="/" className={backLink}>
            Inicio
          </Link>
        </div>

        {post.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#4705ED]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#4705ED] dark:bg-[#00E19B]/10 dark:text-[#00E19B]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent leading-[1.1] tracking-tight mb-4">
          {post.title}
        </h1>

        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#FE007A]" />
            {formatDate(post.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#00E19B]" />
            {post.author}
          </span>
        </div>

        <ShareButtons url={url} title={post.title} />

        {post.cover && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 dark:border-[#232252]">
            <img
              src={resolveAssetUrl(post.cover)}
              alt={post.title}
              className="h-auto w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8">
          <Markdown content={post.content} />
        </div>

        <div className="mt-10 border-t border-gray-100 dark:border-[#232252] pt-6">
          <ShareButtons url={url} title={post.title} />
        </div>
      </article>
    </div>
  );
};
