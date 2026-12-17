import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { isAnnouncementActive } from '../data';
import { useAnnouncements } from '../hooks/useCmsContent';
import { Seo } from '../components/Seo';
import { badgeStyles, resolveAssetUrl, accentStyles } from '../components/announcementStyles';

export const AnnouncementsPage: React.FC = () => {
  const { announcements: rawAnnouncements, loading } = useAnnouncements();
  const announcements = useMemo(
    () => rawAnnouncements.filter((item) => isAnnouncementActive(item)),
    [rawAnnouncements],
  );

  return (
    <div className="min-h-[70vh] pt-32 lg:pt-40 pb-20">
      <Seo
        title="Anuncios y convocatorias | AP Education"
        description="Capacitaciones, convocatorias y novedades de AP Education. Entérate de nuestras próximas actividades y cómo participar."
        path="/anuncios"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4705ED] dark:text-[#00E19B] hover:text-[#FE007A] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <h1 className="font-heading font-extrabold text-3xl sm:text-5xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent leading-[1.1] tracking-tight mb-4">
          Anuncios y convocatorias
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">
          Capacitaciones, convocatorias y novedades de AP Education. Explora cada anuncio para ver
          todos los detalles y compartirlo con tu comunidad.
        </p>

        {loading && announcements.length === 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-96 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] animate-pulse"
              />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <p className="mt-12 text-center text-gray-500 dark:text-gray-400">
            No hay anuncios vigentes por el momento. Vuelve pronto.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.map((announcement) => (
              <Link
                key={announcement.id}
                to={`/anuncios/${announcement.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#EDE6FB] via-[#FDE3F0] to-[#DBF7EC] dark:from-[#14142E] dark:via-[#1A1228] dark:to-[#0F1B23]">
                  {announcement.video ? (
                    <video
                      src={resolveAssetUrl(announcement.video)}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={announcement.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : announcement.image ? (
                    <img
                      src={resolveAssetUrl(announcement.image)}
                      alt={announcement.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-full ${badgeStyles[announcement.type]}`}
                    >
                      {announcement.type}
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500 dark:text-gray-400">
                      <Calendar className="w-3.5 h-3.5 text-[#FE007A]" />
                      {announcement.date}
                    </span>
                  </div>

                  <h2 className="mt-3 font-heading font-bold text-lg text-[#1C1C42] dark:text-white leading-tight">
                    {announcement.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-3">
                    {announcement.description}
                  </p>

                  <div className="mt-4 flex flex-1 items-end justify-between gap-3 pt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${accentStyles[announcement.type]}`}
                    >
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      {announcement.meta}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FE007A] group-hover:underline">
                      Leer más
                      <ArrowUpRight className="w-3.5 h-3.5" />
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
