import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, Loader2, MapPin } from 'lucide-react';
import { isAnnouncementActive } from '../data';
import { useAnnouncement } from '../hooks/useCmsContent';
import { Seo } from '../components/Seo';
import { ShareButtons } from '../components/ShareButtons';
import { badgeStyles, resolveAssetUrl, accentStyles, getSafeHref } from '../components/announcementStyles';
import { SITE_URL } from '../site';

const summarize = (text: string, max = 160): string => {
  const clean = text
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
};

const backLink =
  'inline-flex items-center gap-2 text-sm font-bold text-[#4705ED] dark:text-[#00E19B] hover:text-[#FE007A] transition-colors';

export const AnnouncementPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { announcement, loading } = useAnnouncement(slug);

  if (loading) {
    return (
      <div className="min-h-[60vh] pt-40 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#4705ED] dark:text-[#00E19B]">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Cargando anuncio...</span>
          </div>
          <div className="h-10 w-3/4 rounded-xl bg-gray-200/80 dark:bg-[#232252] animate-pulse" />
          <div className="h-72 w-full rounded-2xl bg-gray-200/70 dark:bg-[#151433] animate-pulse" />
          <div className="space-y-2.5">
            <div className="h-4 w-full rounded bg-gray-200/70 dark:bg-[#232252] animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-gray-200/70 dark:bg-[#232252] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!announcement || !isAnnouncementActive(announcement)) {
    return (
      <div className="min-h-[60vh] pt-40 pb-20">
        <Seo
          title="Anuncio no disponible | AP Education"
          description="Este anuncio ya no está disponible. Revisa los anuncios y convocatorias vigentes de AP Education."
          path="/anuncios"
        />
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#1C1C42] dark:text-white mb-4">
            Este anuncio ya no está disponible
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Puede haber expirado o cambiado de fecha. Te invitamos a revisar los anuncios vigentes.
          </p>
          <Link
            to="/anuncios"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#e0006c]"
          >
            Ver anuncios vigentes
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const path = `/anuncios/${announcement.slug}`;
  const url = `${SITE_URL}${path}`;
  const safeCtaHref = getSafeHref(announcement.cta?.href);

  return (
    <div className="min-h-[70vh] pt-32 lg:pt-40 pb-20">
      <Seo
        title={`${announcement.title} | AP Education`}
        description={summarize(announcement.description)}
        path={path}
        image={announcement.image}
        type="article"
      />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link to="/anuncios" className={backLink}>
            <ArrowLeft className="w-4 h-4" />
            Volver a anuncios
          </Link>
          <Link to="/" className={backLink}>
            Inicio
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span
            className={`inline-flex items-center text-[10px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full ${badgeStyles[announcement.type]}`}
          >
            {announcement.type}
          </span>
          <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
            <Calendar className="w-4 h-4 text-[#FE007A]" />
            {announcement.date}
          </span>
        </div>

        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent leading-[1.1] tracking-tight mb-6">
          {announcement.title}
        </h1>

        <ShareButtons url={url} title={announcement.title} />

        {(announcement.video || announcement.image) && (
          <div className="mt-8 flex justify-center">
            <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-[#232252] shadow-sm">
              {announcement.video ? (
                <video
                  src={resolveAssetUrl(announcement.video)}
                  controls
                  playsInline
                  aria-label={announcement.title}
                  className="max-h-[70vh] w-full bg-black object-contain"
                />
              ) : (
                <img
                  src={resolveAssetUrl(announcement.image!)}
                  alt={announcement.title}
                  className="max-h-[70vh] w-auto max-w-full object-contain"
                />
              )}
            </div>
          </div>
        )}

        <p className="mt-8 text-base leading-relaxed text-gray-700 dark:text-gray-200 whitespace-pre-line">
          {announcement.description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 dark:border-[#232252] pt-6">
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-bold ${accentStyles[announcement.type]}`}
          >
            <MapPin className="w-4 h-4 flex-shrink-0" />
            {announcement.meta}
          </span>
          {announcement.cta && safeCtaHref && (
            safeCtaHref.startsWith('/') ? (
              <Link
                to={safeCtaHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#e0006c]"
              >
                {announcement.cta.label}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <a
                href={safeCtaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#e0006c]"
              >
                {announcement.cta.label}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )
          )}
        </div>

        <div className="mt-8">
          <ShareButtons url={url} title={announcement.title} />
        </div>
      </article>
    </div>
  );
};
