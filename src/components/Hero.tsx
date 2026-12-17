import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHeroSlides } from '../hooks/useCmsContent';
import type { HeroSlideRecord } from '../types/cms';
import { getSafeHref, resolveAssetUrl } from './announcementStyles';

const FOCUS_INTERVAL_MS = 3000;
const TRANSITION_DURATION_MS = 900;
const PAUSE_ON_INTERACTION_MS = 2000;

const HERO_BACKDROP =
  'absolute inset-0 bg-gradient-to-r from-[#0D0C22] via-[#0D0C22]/95 to-[#0D0C22]/85';
const HERO_OVERLAY =
  'absolute inset-0 z-[5] pointer-events-none bg-gradient-to-b from-[#0D0C22]/92 via-[#0D0C22]/65 to-[#0D0C22]/15 lg:bg-gradient-to-r lg:from-[#0D0C22] lg:via-[#0D0C22]/75 lg:to-transparent';

const HeroContent: React.FC<{ slide: HeroSlideRecord }> = ({ slide }) => {
  const ctaLabel = slide.ctaLabel?.trim();
  const safeCtaHref = getSafeHref(slide.ctaHref);
  const showCta = Boolean(ctaLabel && safeCtaHref);
  const isInternal = Boolean(safeCtaHref && safeCtaHref.startsWith('/'));

  return (
    <>
      <h1 className="font-heading font-extrabold text-2xl sm:text-4xl xl:text-5xl text-white leading-[1.12] tracking-tight mb-1.5 sm:mb-5">
        {slide.title}
      </h1>

      {slide.subtitle && (
        <p className="font-heading font-bold text-base sm:text-xl xl:text-2xl text-white/95 leading-snug tracking-tight mb-1.5 sm:mb-4">
          {slide.subtitle}
        </p>
      )}

      <p className="text-sm sm:text-base lg:text-[15px] xl:text-base text-white/85 max-w-xl leading-relaxed">
        {slide.description}
      </p>

      {showCta && safeCtaHref && (
        <div className="mt-4 sm:mt-6">
          {isInternal ? (
            <Link
              to={safeCtaHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FE007A]/30 hover:bg-[#e0006c] hover:-translate-y-0.5 transition-all"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          ) : (
            <a
              href={safeCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FE007A]/30 hover:bg-[#e0006c] hover:-translate-y-0.5 transition-all"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </>
  );
};

export const Hero: React.FC = () => {
  const { slides, loading } = useHeroSlides();
  const [activeIndex, setActiveIndex] = useState(0);
  const pauseUntil = useRef(0);
  const transitionTimer = useRef<number | null>(null);

  const slideCount = slides.length;
  const safeActiveIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  useEffect(() => {
    if (slideCount === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= slideCount) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

  const pauseAutoplay = () => {
    if (Date.now() < pauseUntil.current) return;
    pauseUntil.current = Date.now() + PAUSE_ON_INTERACTION_MS;
  };

  const moveCarousel = (direction: number) => {
    if (slideCount <= 1) return;
    pauseAutoplay();
    setActiveIndex((current) => (current + direction + slideCount) % slideCount);
  };

  const selectSlide = (index: number) => {
    if (slideCount <= 1) return;
    pauseAutoplay();
    setActiveIndex(Math.max(0, Math.min(index, slideCount - 1)));
  };

  useEffect(() => {
    if (slideCount <= 1) return undefined;

    const interval = window.setInterval(() => {
      if (Date.now() < pauseUntil.current) return;
      if (transitionTimer.current) return;
      setActiveIndex((current) => (current + 1) % slideCount);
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
  }, [slideCount]);

  if (loading && slideCount === 0) {
    return (
      <section id="hero-section" className="relative pt-0 pb-0 overflow-hidden">
        <div className="relative bg-[#151433] h-[100svh] sm:h-[calc(100svh+120px)] sm:min-h-[660px] lg:h-auto lg:min-h-0 lg:aspect-[2.15/1] animate-pulse" />
      </section>
    );
  }

  if (slideCount === 0) {
    return null;
  }

  return (
    <section
      id="hero-section"
      className="relative pt-0 pb-0 overflow-hidden"
      onMouseEnter={pauseAutoplay}
    >
      <div className="relative bg-[#151433] dark:bg-[#151433] shadow-2xl select-none">
        {/* Slides */}
        <div className="relative h-[100svh] sm:h-[calc(100svh+120px)] sm:min-h-[660px] lg:h-auto lg:min-h-0 lg:aspect-[2.15/1]">
          {slides.map((slide, index) => {
            const isActive = index === safeActiveIndex;
            const desktopImg = slide.imageHeroDesktop;
            const mobileImg = slide.imageHeroMobile || desktopImg;
            const mobileTallImg = slide.imageHeroMobileTall || mobileImg;

            return (
              <div
                key={slide.id}
                inert={!isActive}
                className={`absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${
                  isActive ? 'opacity-100 z-20' : 'opacity-0 z-0 pointer-events-none'
                }`}
                aria-hidden={!isActive}
              >
                {/* Base dark background */}
                <div className={HERO_BACKDROP} />

                {/* Content: top 40% of the card on mobile, 40% left column on desktop */}
                <div className="relative z-10 flex flex-col items-start justify-start h-[40%] max-w-2xl p-6 sm:p-12 lg:p-16 pt-[170px] sm:pt-40 lg:pt-36 lg:ml-10 lg:w-[46%] xl:w-[40%] lg:max-w-none lg:h-full lg:justify-center">
                  <HeroContent slide={slide} />
                </div>

                {/* Imagen de fondo de toda la tarjeta */}
                <picture className="absolute inset-0 h-full w-full">
                  <source
                    media="(min-width: 1024px)"
                    srcSet={resolveAssetUrl(desktopImg)}
                  />
                  <source
                    media="(max-aspect-ratio: 0.5)"
                    srcSet={resolveAssetUrl(mobileTallImg)}
                  />
                  <img
                    src={resolveAssetUrl(mobileImg)}
                    alt=""
                    aria-hidden
                    loading={isActive ? 'eager' : 'lazy'}
                    decoding="async"
                    className="h-full w-full object-cover object-bottom-right"
                  />
                </picture>

                {/* Reading overlay: vertical on mobile, horizontal on desktop */}
                <div className={HERO_OVERLAY} />
              </div>
            );
          })}
        </div>

        {/* Arrows & Indicators only when there is more than one slide */}
        {slideCount > 1 && (
          <>
            <button
              type="button"
              onClick={() => moveCarousel(-1)}
              title="Slide anterior"
              aria-label="Ver slide anterior"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 backdrop-blur border border-white/25 text-white shadow-lg hover:bg-white/30 hover:scale-105 transition-all cursor-pointer flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button
              type="button"
              onClick={() => moveCarousel(1)}
              title="Siguiente slide"
              aria-label="Ver slide siguiente"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 backdrop-blur border border-white/25 text-white shadow-lg hover:bg-white/30 hover:scale-105 transition-all cursor-pointer flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <div
              className="absolute bottom-5 left-0 right-0 z-30 flex justify-center gap-2"
              aria-label="Indicadores de slides"
            >
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => selectSlide(index)}
                  aria-label={`Ver slide ${index + 1}`}
                  aria-current={safeActiveIndex === index}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    safeActiveIndex === index
                      ? 'w-8 bg-[#FE007A]'
                      : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
