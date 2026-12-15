import React, { useEffect, useState } from 'react';
import {
  Atom,
  Users,
  FileCheck2,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  ArrowDown,
  Gift,
  Monitor,
  CreditCard,
  ShieldCheck,
  Maximize2,
  X,
} from 'lucide-react';
import {
  SUMMER_BENEFITS,
  SUMMER_CAMP_META,
  SUMMER_FLYERS,
  SUMMER_INCLUDES,
} from '../data';
import { SummerAccent, SummerFlyer, SummerIncludeItem } from '../types';
import { SOCIAL_URLS, whatsappUrl } from '../site';
import { resolveAssetUrl } from './announcementStyles';
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  TikTokIcon,
} from './ContactSection';
import { SummerGroupsSection } from './SummerGroupsSection';

const INCLUDE_ICONS: Record<SummerIncludeItem['iconName'], React.FC<{ className?: string }>> = {
  Atom,
  Users,
  FileCheck2,
};

const BENTO_ACCENTS: Record<
  SummerAccent,
  {
    iconBox: string;
    badge: string;
    borderHover: string;
  }
> = {
  purple: {
    iconBox: 'bg-[#EDE6FB] text-[#3A04C4] dark:bg-violet-400/20 dark:text-violet-200',
    badge: 'bg-[#EDE6FB] text-[#3A04C4] dark:bg-violet-400/20 dark:text-violet-200',
    borderHover: 'hover:border-[#4705ED]/50 dark:hover:border-violet-300/60',
  },
  amber: {
    iconBox: 'bg-[#FFF0CE] text-[#7C5800] dark:bg-[#FFB600]/20 dark:text-[#FFD166]',
    badge: 'bg-[#FFF0CE] text-[#1C1C42] dark:bg-[#FFB600]/20 dark:text-[#FFD166]',
    borderHover: 'hover:border-[#D99B00]/60 dark:hover:border-[#FFB600]/60',
  },
  teal: {
    iconBox: 'bg-[#DBF7EC] text-[#085E42] dark:bg-[#00E19B]/15 dark:text-[#00E19B]',
    badge: 'bg-[#DBF7EC] text-[#085E42] dark:bg-[#00E19B]/15 dark:text-[#00E19B]',
    borderHover: 'hover:border-[#0C8C63]/60 dark:hover:border-[#00E19B]/60',
  },
  magenta: {
    iconBox: 'bg-[#FDE3F0] text-[#A80050] dark:bg-[#FE007A]/20 dark:text-[#FF7AB8]',
    badge: 'bg-[#FDE3F0] text-[#9E004B] dark:bg-[#FE007A]/20 dark:text-[#FF7AB8]',
    borderHover: 'hover:border-[#E0006C]/60 dark:hover:border-[#FF7AB8]/60',
  },
};

const FAMILY_TRUST_CARDS = [
  {
    id: 'clases-en-vivo',
    title: '100% en vivo, cero clases pasivas',
    description:
      'No son videos grabados: cada estudiante conversa, resuelve retos y crea proyectos junto a su mentor en tiempo real.',
    Icon: ShieldCheck,
    accent: 'purple' as SummerAccent,
  },
  {
    id: 'requisitos-simples',
    title: 'Requisitos técnicos simples',
    description:
      'Solo necesitas laptop o PC con internet estable, cámara y micrófono. Trabajamos en la nube sin licencias pagas.',
    Icon: Monitor,
    accent: 'teal' as SummerAccent,
  },
  {
    id: 'pagos-asesoria',
    title: 'Inscripción ágil y asesoría previa',
    description:
      'Aceptamos transferencia bancaria y Yape/Plin (Perú). Antes de matricular, resolvemos todas tus dudas por WhatsApp.',
    Icon: CreditCard,
    accent: 'amber' as SummerAccent,
  },
];

const SOCIAL_LINKS = [
  { label: 'Facebook', href: SOCIAL_URLS.facebook, Icon: FacebookIcon },
  { label: 'TikTok', href: SOCIAL_URLS.tiktok, Icon: TikTokIcon },
  { label: 'Instagram', href: SOCIAL_URLS.instagram, Icon: InstagramIcon },
  { label: 'LinkedIn', href: SOCIAL_URLS.linkedin, Icon: LinkedInIcon },
];

export const SummerDetails: React.FC = () => {
  const [activeFlyer, setActiveFlyer] = useState<SummerFlyer | null>(null);

  useEffect(() => {
    if (!activeFlyer) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveFlyer(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeFlyer]);

  return (
    <div className="pb-14 md:pb-0">
      {/* 1. Hero Bento de Summer Camp 2027 */}
      <section aria-labelledby="verano-hero-titulo" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Columna izquierda: Propuesta de valor */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-gray-200/90 dark:border-[#232252] bg-white dark:bg-[#151433] p-6 sm:p-9 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0CE] dark:bg-[#FFB600]/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1C1C42] dark:text-[#FFD166]">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                {SUMMER_CAMP_META.badge}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBF7EC] dark:bg-[#00E19B]/15 px-3 py-1 text-xs font-extrabold text-[#085E42] dark:text-[#00E19B]">
                <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                Inicio: {SUMMER_CAMP_META.startDate}
              </span>
            </div>

            <h1
              id="verano-hero-titulo"
              className="mt-5 font-heading font-extrabold text-3xl sm:text-5xl bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent leading-[1.08] tracking-tight"
            >
              Ciclo de Verano 2027
            </h1>

            <p className="mt-4 text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-300">
              Vacaciones productivas sin sentirse como colegio pesado: <strong className="text-[#1C1C42] dark:text-white">7 semanas</strong> de Matemática STEAM, proyectos creativos, refuerzo de Gramática y grupos reducidos en vivo para Primaria y Secundaria.
            </p>

            {/* Chips de datos clave verificados */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1C1C42] dark:text-gray-100">
                <Calendar aria-hidden="true" className="h-4 w-4 text-[#4705ED] dark:text-violet-300" />
                Duración: {SUMMER_CAMP_META.duration}
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1C1C42] dark:text-gray-100">
                <Users aria-hidden="true" className="h-4 w-4 text-[#B80058] dark:text-[#FF7AB8]" />
                Máx. {SUMMER_CAMP_META.maxStudents} estudiantes por clase
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1C1C42] dark:text-gray-100">
                <Clock aria-hidden="true" className="h-4 w-4 text-[#085E42] dark:text-[#00E19B]" />
                100% en vivo · {SUMMER_CAMP_META.timezoneNote}
              </span>
            </div>
          </div>

          {/* Botones de accion */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <a
              href="#grupos-verano"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#4705ED] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#3A04C4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151433]"
            >
              <span>Ver los 4 grupos y horarios</span>
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={whatsappUrl(
                `Hola AP Education, quisiera asesoría sin compromiso sobre el Ciclo de Verano 2027 (${SUMMER_CAMP_META.presalePrice} preventa).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-gray-300 dark:border-[#343272] bg-white dark:bg-[#0D0C22] px-6 py-3 text-sm font-bold text-[#1C1C42] dark:text-white transition-colors hover:border-[#E0006C] hover:text-[#B80058] dark:hover:border-[#00E19B] dark:hover:text-[#00E19B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED]"
            >
              <span>Hablar con un asesor</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Columna derecha: Tarjeta destacada de Preventa */}
        <aside
          aria-label="Tarifa de preventa del Ciclo de Verano 2027"
          className="lg:col-span-5 relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#1C1C42] p-6 sm:p-8 text-white shadow-xl border border-[#4705ED]/40"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#FE007A]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#00E19B]/20 blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-[#FFB600] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1C1C42]">
                {SUMMER_CAMP_META.presaleDeadline}
              </span>
              <span className="inline-flex items-center rounded-full bg-[#00E19B] px-3 py-1 text-xs font-extrabold text-[#1C1C42]">
                {SUMMER_CAMP_META.savingsLabel}
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
                Inversión paquete completo ({SUMMER_CAMP_META.duration})
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-heading font-extrabold text-5xl sm:text-6xl tracking-tight text-white">
                  {SUMMER_CAMP_META.presalePrice}
                </span>
                <span className="text-base font-bold text-gray-300 line-through">
                  {SUMMER_CAMP_META.regularPrice}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-300">
                Precio regular después del 20 de diciembre: {SUMMER_CAMP_META.regularPrice}
              </p>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-gray-100">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00E19B]" />
                <span>7 semanas de Matemática STEAM (3 veces por semana)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00E19B]" />
                <span>4 talleres STEAM extracurriculares incluidos</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00E19B]" />
                <span>1 sesión grupal semanal de Gramática</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#00E19B]" />
                <span>Descuentos exclusivos en InterActúa, Michigan y Vélora</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 mt-7">
            <a
              href={whatsappUrl(
                `Hola AP Education, quiero aprovechar la preventa de ${SUMMER_CAMP_META.presalePrice} (hasta el 20 dic.) para el Ciclo de Verano 2027.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#E0006C] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#C4005F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E19B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C42]"
            >
              <span>Separar vacante en preventa</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <p className="mt-2.5 text-center text-xs text-violet-200">
              Cupos limitados por sala (máx. {SUMMER_CAMP_META.maxStudents} estudiantes)
            </p>
          </div>
        </aside>
      </section>

      {/* 2. Los 4 Grupos interactivos (extraidos de Verano_Grupos.jpeg) */}
      <SummerGroupsSection />

      {/* 3. Bento: Que incluye el paquete (extraido de Verano_talleres.jpeg) */}
      <section aria-labelledby="verano-incluye-titulo" className="mt-20">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3A04C4] dark:text-[#00E19B]">
            Tu paquete de clases incluye mucho más
          </span>
          <h2
            id="verano-incluye-titulo"
            className="mt-2 font-heading font-extrabold text-3xl sm:text-4xl text-[#1C1C42] dark:text-white leading-tight"
          >
            Matemática STEAM + talleres + acompañamiento real
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-600 dark:text-gray-300">
            Cada matrícula combina aprendizaje práctico, atención cercana en salas pequeñas y refuerzo semanal en comunicación.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {SUMMER_INCLUDES.map((item) => {
            const Icon = INCLUDE_ICONS[item.iconName];
            const accent = BENTO_ACCENTS[item.accent];
            return (
              <article
                key={item.id}
                className={`flex flex-col rounded-3xl border border-gray-200/90 dark:border-[#232252] bg-white dark:bg-[#151433] p-6 sm:p-7 shadow-sm transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 motion-reduce:hover:translate-y-0 hover:shadow-xl ${accent.borderHover}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent.iconBox}`}>
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${accent.badge}`}>
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-heading font-extrabold text-xl text-[#1C1C42] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Bento: Beneficios de Comunidad (extraido de Verano_beneficios.jpeg) */}
      <section aria-labelledby="verano-beneficios-titulo" className="mt-20">
        <div className="rounded-3xl border border-gray-200/90 dark:border-[#232252] bg-gradient-to-br from-[#F6F3FE] via-white to-[#EFFCF7] dark:from-[#151433] dark:via-[#151433] dark:to-[#0F1B23] p-6 sm:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE3F0] dark:bg-[#FE007A]/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#9E004B] dark:text-[#FF7AB8]">
                <Gift aria-hidden="true" className="h-3.5 w-3.5" />
                Beneficios de comunidad
              </span>
              <h2
                id="verano-beneficios-titulo"
                className="mt-3 font-heading font-extrabold text-3xl sm:text-4xl text-[#1C1C42] dark:text-white leading-tight"
              >
                ¡Ser parte de nuestra comunidad tiene beneficios!
              </h2>
              <p className="mt-2 text-base leading-relaxed text-gray-600 dark:text-gray-300">
                Al matricularte en el Summer Camp 2027, alumnos y padres de familia acceden a convenios exclusivos con nuestros aliados.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {SUMMER_BENEFITS.map((benefit) => {
              const accent = BENTO_ACCENTS[benefit.accent];
              return (
                <article
                  key={benefit.id}
                  className={`flex flex-col rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#0D0C22]/90 p-6 shadow-sm transition-all duration-200 motion-reduce:transition-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:shadow-lg ${accent.borderHover}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading font-extrabold text-lg text-[#1C1C42] dark:text-white">
                      {benefit.partner}
                    </h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${accent.badge}`}>
                      {benefit.discountBadge}
                    </span>
                  </div>
                  <p className="mt-3 font-heading font-bold text-sm text-[#3A04C4] dark:text-violet-200">
                    {benefit.headline}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                    {benefit.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Bento de confianza y logistica para familias */}
      <section aria-labelledby="verano-confianza-titulo" className="mt-20">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3A04C4] dark:text-[#00E19B]">
            Tranquilidad para las familias
          </span>
          <h2
            id="verano-confianza-titulo"
            className="mt-2 font-heading font-extrabold text-2xl sm:text-3xl text-[#1C1C42] dark:text-white"
          >
            Todo claro antes de inscribirte
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {FAMILY_TRUST_CARDS.map(({ id, title, description, Icon, accent }) => {
            const styles = BENTO_ACCENTS[accent];
            return (
              <article
                key={id}
                className="rounded-2xl border border-gray-200/90 dark:border-[#232252] bg-white dark:bg-[#151433] p-6 shadow-sm"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.iconBox}`}>
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading font-bold text-base sm:text-lg text-[#1C1C42] dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Flyers oficiales ampliables */}
      <section aria-labelledby="verano-flyers-titulo" className="mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#3A04C4] dark:text-[#00E19B]">
              Material oficial
            </span>
            <h2
              id="verano-flyers-titulo"
              className="mt-1 font-heading font-extrabold text-2xl sm:text-3xl text-[#1C1C42] dark:text-white"
            >
              Flyers del Summer Camp 2027
            </h2>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Haz clic en cualquier flyer para verlo en pantalla completa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SUMMER_FLYERS.map((flyer) => (
            <article
              key={flyer.id}
              className="group overflow-hidden rounded-2xl border border-gray-200/90 dark:border-[#232252] bg-white dark:bg-[#151433] shadow-sm transition-shadow duration-200 hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => setActiveFlyer(flyer)}
                aria-label={`Ampliar flyer: ${flyer.title}`}
                className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4705ED]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#151433]">
                  <img
                    src={resolveAssetUrl(flyer.image)}
                    alt={flyer.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#1C1C42]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                    <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                    Ampliar
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-heading font-bold text-base text-[#1C1C42] dark:text-white">
                    {flyer.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                    {flyer.subtitle}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Cierre de conversion y redes */}
      <section aria-labelledby="verano-cierre-titulo" className="mt-20 max-w-3xl mx-auto text-center">
        <h2
          id="verano-cierre-titulo"
          className="font-heading font-extrabold text-2xl sm:text-3xl leading-tight text-[#1C1C42] dark:text-white"
        >
          ¿Dudas sobre qué grupo o turno le conviene más?
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600 dark:text-gray-300">
          Nuestro equipo pedagógico te orienta por WhatsApp en pocos minutos, sin compromiso, para elegir el horario ideal.
        </p>
        <a
          href={whatsappUrl(
            `Hola AP Education, necesito ayuda para elegir el grupo y turno ideal en el Ciclo de Verano 2027 (Preventa ${SUMMER_CAMP_META.presalePrice}).`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#E0006C] px-7 py-3.5 text-base font-bold text-white shadow-md transition-colors hover:bg-[#C4005F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0006C] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0D0C22]"
        >
          <span>Escríbenos por WhatsApp</span>
          <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
        </a>

        <div className="mt-8 flex items-center justify-center gap-3">
          {SOCIAL_LINKS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} de AP Education`}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-[#151433] border border-gray-200/80 dark:border-[#232252] text-[#1C1C42] dark:text-white shadow-sm transition-colors hover:border-[#E0006C] hover:text-[#B80058] dark:hover:border-[#00E19B] dark:hover:text-[#00E19B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED]"
            >
              <Icon className="h-5 w-5" />
            </a>
          ))}
        </div>
      </section>

      {/* Lightbox accesible para ampliar flyers */}
      {activeFlyer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFlyer.title}
          onClick={() => setActiveFlyer(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[92vh] max-w-3xl overflow-hidden rounded-3xl bg-white dark:bg-[#151433] border border-gray-200 dark:border-[#232252] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-gray-100 dark:border-[#232252] px-5 py-3.5">
              <div>
                <h3 className="font-heading font-bold text-base text-[#1C1C42] dark:text-white">
                  {activeFlyer.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{activeFlyer.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveFlyer(null)}
                aria-label="Cerrar vista ampliada"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-gray-100 dark:bg-[#0D0C22] text-[#1C1C42] dark:text-white transition-colors hover:bg-gray-200 dark:hover:bg-[#232252] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[calc(92vh-72px)] overflow-auto p-4 bg-[#0D0C22]/5 dark:bg-black/40">
              <img
                src={resolveAssetUrl(activeFlyer.image)}
                alt={activeFlyer.alt}
                className="mx-auto max-h-[80vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
