import React, { useEffect } from 'react';
import { Calendar, MapPin, ArrowUpRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Announcement } from '../types';
import { badgeStyles, getSafeHref } from './announcementStyles';

interface AnnouncementModalProps {
  announcement: Announcement;
  onClose: () => void;
}

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({ announcement, onClose }) => {
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const safeCtaHref = getSafeHref(announcement.cta?.href);

  return (
    <div
      id="announcement-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-hidden"
      onClick={onClose}
    >
      <div
        id="announcement-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-modal-title"
        className="relative flex max-h-[calc(100dvh-0.75rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl dark:border-[#232252] dark:bg-[#151433] sm:max-h-[calc(100dvh-1rem)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          id="close-announcement-modal-btn"
          onClick={onClose}
          autoFocus
          className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#1C1C42]/10 text-[#1C1C42] transition-colors hover:bg-[#1C1C42]/20 dark:text-white cursor-pointer"
          aria-label="Cerrar anuncio"
        >
          <X className="h-4 w-4" />
        </button>
        {/* Modal Content — show full description/info, scrollable */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${badgeStyles[announcement.type]}`}>
                {announcement.type}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                <Calendar className="w-3.5 h-3.5 text-[#FE007A]" />
                {announcement.date}
              </span>
            </div>
            <h2 id="announcement-modal-title" className="font-heading font-extrabold text-xl sm:text-2xl text-[#1C1C42] dark:text-white">
              {announcement.title}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed text-justify whitespace-pre-line">
              {announcement.description}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-[#232252]">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                <MapPin className="w-4 h-4 text-[#00E19B] flex-shrink-0" />
                {announcement.meta}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {announcement.cta && safeCtaHref && (
                  safeCtaHref.startsWith('/') ? (
                    <Link
                      to={safeCtaHref}
                      onClick={onClose}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#e0006c] transition-all"
                    >
                      {announcement.cta.label}
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <a
                      href={safeCtaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#e0006c] transition-all"
                    >
                      {announcement.cta.label}
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )
                )}
                <Link
                  to={`/anuncios/${announcement.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#4705ED]/30 px-5 py-2.5 text-sm font-bold text-[#4705ED] transition-colors hover:bg-[#4705ED] hover:text-white dark:border-[#00E19B]/40 dark:text-[#00E19B] dark:hover:bg-[#00E19B] dark:hover:text-[#0D0C22]"
                >
                  Ver página completa
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};