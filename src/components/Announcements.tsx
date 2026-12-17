import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isAnnouncementActive } from '../data';
import { useAnnouncements } from '../hooks/useCmsContent';
import type { Announcement } from '../types';
import { AnnouncementCard } from './AnnouncementCard';
import { AnnouncementModal } from './AnnouncementModal';

const FOCUS_INTERVAL_MS = 2500;
const TRANSITION_DURATION_MS = 1400;
const PAUSE_ON_INTERACTION_MS = 3800;

export const Announcements: React.FC = () => {
  const { announcements: rawAnnouncements, loading } = useAnnouncements();
  const announcements = useMemo(
    () => rawAnnouncements.filter((item) => isAnnouncementActive(item)),
    [rawAnnouncements],
  );

  const [active, setActive] = useState<Announcement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const pauseUntil = useRef(0);
  const transitionTimer = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const gestureLocked = useRef(false);
  const modalOpen = useRef(false);

  const count = announcements.length;
  const safeActiveIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  useEffect(() => {
    modalOpen.current = active !== null;
  }, [active]);

  const pauseAutoplay = useCallback(() => {
    if (Date.now() < pauseUntil.current) return;
    pauseUntil.current = Date.now() + PAUSE_ON_INTERACTION_MS;
  }, []);

  const moveCarousel = useCallback(
    (direction: number) => {
      if (count <= 1) return;
      pauseAutoplay();
      setActiveIndex((current) => (current + direction + count) % count);
    },
    [count, pauseAutoplay],
  );

  const selectCarouselItem = (index: number) => {
    if (count <= 1) return;
    pauseAutoplay();
    setActiveIndex(Math.max(0, Math.min(index, count - 1)));
  };

  const closeModal = () => setActive(null);

  useEffect(() => {
    if (count <= 1) return undefined;

    const interval = window.setInterval(() => {
      if (Date.now() < pauseUntil.current) return;
      if (modalOpen.current) return;
      if (transitionTimer.current) return;
      setActiveIndex((current) => (current + 1) % count);
      transitionTimer.current = window.setTimeout(() => {
        transitionTimer.current = null;
      }, TRANSITION_DURATION_MS);
    }, FOCUS_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (transitionTimer.current) {
        window.clearTimeout(transitionTimer.current);
        transitionTimer.current = null;
      }
    };
  }, [count]);

  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  useEffect(() => {
    const element = carouselRef.current;
    if (!element || count <= 1) return undefined;

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      touchStart.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
      gestureLocked.current = false;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const start = touchStart.current;
      if (!start) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (!gestureLocked.current && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        gestureLocked.current = true;
      }
      if (gestureLocked.current) {
        event.preventDefault();
      }
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const start = touchStart.current;
      touchStart.current = null;
      gestureLocked.current = false;
      if (!start) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const duration = Date.now() - start.time;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2 && duration < 600) {
        moveCarousel(dx < 0 ? 1 : -1);
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [count, moveCarousel]);

  return (
    <section
      id="anuncios"
      className="py-[1cm] bg-white dark:bg-[#151433] border-y border-gray-100 dark:border-[#232252] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-heading font-bold text-3xl sm:text-4xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent mt-2 mb-4">
            Anuncios y Convocatorias
          </h2>
          <Link
            to="/anuncios"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4705ED] dark:text-[#00E19B] hover:text-[#FE007A] transition-colors"
          >
            Ver todos los anuncios
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && count === 0 ? (
          <div className="mx-auto max-w-[320px] min-h-[490px] rounded-3xl border border-gray-100 dark:border-[#232252] bg-gray-50 dark:bg-[#0D0C22]/40 animate-pulse" />
        ) : count === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
            No hay anuncios vigentes por el momento. Vuelve pronto.
          </p>
        ) : (
          <div
            ref={carouselRef}
            className="relative -mx-4 sm:-mx-6 lg:-mx-10 px-10 sm:px-14"
          >
            {count > 1 && (
              <button
                type="button"
                onClick={() => moveCarousel(-1)}
                title="Anuncio anterior"
                aria-label="Ver anuncio anterior"
                className="absolute left-0 sm:left-4 top-1/2 z-30 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white dark:bg-[#151433] border border-gray-200 dark:border-[#232252] text-[#4705ED] dark:text-[#00E19B] shadow-lg hover:scale-105 hover:border-[#FE007A] transition-all cursor-pointer flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            <div className="relative min-h-[620px]">
              {announcements.map((announcement, index) => {
                const rawOffset = index - safeActiveIndex;
                const offset =
                  count <= 1
                    ? 0
                    : rawOffset > count / 2
                      ? rawOffset - count
                      : rawOffset < -count / 2
                        ? rawOffset + count
                        : rawOffset;
                const distance = Math.abs(offset);
                const isActive = offset === 0;
                const isHidden = distance > 1;
                const isLevelTwo = distance === 1;

                return (
                  <div
                    key={announcement.id}
                    inert={isHidden}
                    aria-hidden={isHidden}
                    className={`absolute left-1/2 top-1/2 w-[min(320px,72vw)] px-1 transition-all duration-[1400ms] ease-in-out ${
                      isHidden ? 'pointer-events-none' : ''
                    }`}
                    style={{
                      transform: `translate(calc(-50% + ${offset * 10}vw), -50%) scale(${isActive ? 1.2 : isLevelTwo ? 1 : 0.8})`,
                      filter: isActive ? 'none' : isLevelTwo ? 'blur(1.5px)' : 'blur(3px)',
                      opacity: isHidden ? 0 : isActive ? 1 : isLevelTwo ? 0.62 : 0.38,
                      zIndex: isActive ? 20 : isLevelTwo ? 18 : isHidden ? 0 : 15,
                    }}
                  >
                    <AnnouncementCard
                      announcement={announcement}
                      onOpenImage={setActive}
                      onSelect={isActive ? undefined : () => selectCarouselItem(index)}
                    />
                  </div>
                );
              })}
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => moveCarousel(1)}
                  title="Siguiente anuncio"
                  aria-label="Ver siguiente anuncio"
                  className="absolute right-0 sm:right-4 top-1/2 z-30 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white dark:bg-[#151433] border border-gray-200 dark:border-[#232252] text-[#4705ED] dark:text-[#00E19B] shadow-lg hover:scale-105 hover:border-[#FE007A] transition-all cursor-pointer flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                <div
                  className="flex justify-center gap-2 mt-6"
                  aria-label="Indicadores de anuncios"
                >
                  {announcements.map((announcement, index) => (
                    <button
                      key={announcement.id}
                      type="button"
                      onClick={() => selectCarouselItem(index)}
                      aria-label={`Ver anuncio ${index + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        safeActiveIndex === index
                          ? 'w-8 bg-[#FE007A]'
                          : 'w-2 bg-gray-300 dark:bg-[#232252] hover:bg-[#4705ED]'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {active && <AnnouncementModal announcement={active} onClose={closeModal} />}
    </section>
  );
};
