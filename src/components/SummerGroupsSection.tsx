import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Rocket,
  BookOpen,
  Laptop,
  Atom,
  Calendar,
  Clock,
  Sun,
  Sunset,
  ChevronDown,
  CheckCircle2,
  ArrowUpRight,
  Share2,
  Check,
  Sparkles,
} from 'lucide-react';
import { SUMMER_CAMP_META, SUMMER_GROUPS } from '../data';
import { SummerAccent, SummerGroup } from '../types';
import { whatsappUrl } from '../site';

const GROUP_ICONS: Record<SummerGroup['iconName'], React.FC<{ className?: string }>> = {
  Rocket,
  BookOpen,
  Laptop,
  Atom,
};

/**
 * Tokens semanticos verificados para contraste WCAG 2.2 AA/AAA
 * tanto en modo claro (#FFFFFF / #FAFAFE) como en modo oscuro (#0D0C22 / #151433).
 */
const ACCENT_STYLES: Record<
  SummerAccent,
  {
    topBar: string;
    iconBox: string;
    stageBadge: string;
    activeRing: string;
    activePill: string;
    shiftActive: string;
    checkIcon: string;
    subtleBg: string;
  }
> = {
  amber: {
    topBar: 'bg-[#FFB600]',
    iconBox: 'bg-[#FFF0CE] text-[#7C5800] dark:bg-[#FFB600]/20 dark:text-[#FFD166]',
    stageBadge: 'bg-[#FFF0CE] text-[#1C1C42] dark:bg-[#FFB600]/20 dark:text-[#FFD166]',
    activeRing: 'ring-2 ring-[#D99B00] dark:ring-[#FFB600] border-[#D99B00] dark:border-[#FFB600]',
    activePill: 'bg-[#FFB600] text-[#1C1C42] border-[#D99B00]',
    shiftActive:
      'bg-[#FFF0CE] border-[#D99B00] text-[#1C1C42] dark:bg-[#FFB600]/20 dark:border-[#FFB600] dark:text-[#FFD166]',
    checkIcon: 'text-[#8A6200] dark:text-[#FFD166]',
    subtleBg: 'bg-[#FFF9EB] dark:bg-[#FFB600]/8',
  },
  magenta: {
    topBar: 'bg-[#FE007A]',
    iconBox: 'bg-[#FDE3F0] text-[#A80050] dark:bg-[#FE007A]/20 dark:text-[#FF7AB8]',
    stageBadge: 'bg-[#FDE3F0] text-[#9E004B] dark:bg-[#FE007A]/20 dark:text-[#FF7AB8]',
    activeRing: 'ring-2 ring-[#E0006C] dark:ring-[#FF4D9E] border-[#E0006C] dark:border-[#FF4D9E]',
    activePill: 'bg-[#E0006C] text-white border-[#E0006C]',
    shiftActive:
      'bg-[#FDE3F0] border-[#E0006C] text-[#9E004B] dark:bg-[#FE007A]/20 dark:border-[#FF7AB8] dark:text-[#FF7AB8]',
    checkIcon: 'text-[#B80058] dark:text-[#FF7AB8]',
    subtleBg: 'bg-[#FFF5FA] dark:bg-[#FE007A]/8',
  },
  purple: {
    topBar: 'bg-[#4705ED]',
    iconBox: 'bg-[#EDE6FB] text-[#3A04C4] dark:bg-violet-400/20 dark:text-violet-200',
    stageBadge: 'bg-[#EDE6FB] text-[#3A04C4] dark:bg-violet-400/20 dark:text-violet-200',
    activeRing: 'ring-2 ring-[#4705ED] dark:ring-violet-300 border-[#4705ED] dark:border-violet-300',
    activePill: 'bg-[#4705ED] text-white border-[#4705ED]',
    shiftActive:
      'bg-[#EDE6FB] border-[#4705ED] text-[#3A04C4] dark:bg-violet-400/20 dark:border-violet-300 dark:text-violet-200',
    checkIcon: 'text-[#4705ED] dark:text-violet-300',
    subtleBg: 'bg-[#F6F3FE] dark:bg-violet-400/8',
  },
  teal: {
    topBar: 'bg-[#00E19B]',
    iconBox: 'bg-[#DBF7EC] text-[#085E42] dark:bg-[#00E19B]/15 dark:text-[#00E19B]',
    stageBadge: 'bg-[#DBF7EC] text-[#085E42] dark:bg-[#00E19B]/15 dark:text-[#00E19B]',
    activeRing: 'ring-2 ring-[#0C8C63] dark:ring-[#00E19B] border-[#0C8C63] dark:border-[#00E19B]',
    activePill: 'bg-[#00E19B] text-[#1C1C42] border-[#0C8C63]',
    shiftActive:
      'bg-[#DBF7EC] border-[#0C8C63] text-[#085E42] dark:bg-[#00E19B]/15 dark:border-[#00E19B] dark:text-[#00E19B]',
    checkIcon: 'text-[#085E42] dark:text-[#00E19B]',
    subtleBg: 'bg-[#EFFCF7] dark:bg-[#00E19B]/8',
  },
};

const validGroupIds = new Set(SUMMER_GROUPS.map((group) => group.id));

const buildGroupWhatsappMessage = (group: SummerGroup, shiftId: 'manana' | 'tarde'): string => {
  const shift = group.shifts.find((s) => s.id === shiftId) ?? group.shifts[0];
  return `Hola AP Education, deseo matricularme en el Ciclo de Verano 2027 (${SUMMER_CAMP_META.presalePrice} preventa) en el grupo "${group.title}" (${group.days} · ${shift.label}: ${shift.time}).`;
};

export const SummerGroupsSection: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlGroupParam = searchParams.get('grupo');
  const activeGroupId = urlGroupParam && validGroupIds.has(urlGroupParam) ? urlGroupParam : null;

  const [selectedShifts, setSelectedShifts] = useState<Record<string, 'manana' | 'tarde'>>(() =>
    Object.fromEntries(SUMMER_GROUPS.map((group) => [group.id, group.shifts[0].id])),
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (activeGroupId) {
      setExpandedIds((prev) => ({ ...prev, [activeGroupId]: true }));
    }
  }, [activeGroupId]);

  const handleSelectGroup = (groupId: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (groupId) {
      next.set('grupo', groupId);
    } else {
      next.delete('grupo');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleExpand = (groupId: string) => {
    setExpandedIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleCopyGroupLink = async (groupId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('grupo', groupId);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedId(groupId);
      window.setTimeout(() => setCopiedId((current) => (current === groupId ? null : current)), 2200);
    } catch {
      handleSelectGroup(groupId);
    }
  };

  const activeGroup = SUMMER_GROUPS.find((group) => group.id === activeGroupId) ?? null;
  const stickyHref = activeGroup
    ? whatsappUrl(buildGroupWhatsappMessage(activeGroup, selectedShifts[activeGroup.id] ?? 'manana'))
    : whatsappUrl(
        `Hola AP Education, deseo información sobre los 4 grupos del Ciclo de Verano 2027 (Preventa ${SUMMER_CAMP_META.presalePrice}).`,
      );

  return (
    <section id="grupos-verano" aria-labelledby="grupos-verano-titulo" className="mt-16 scroll-mt-32">
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE6FB] dark:bg-violet-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#3A04C4] dark:text-violet-200">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />4 Grupos por grado
        </span>
        <h2
          id="grupos-verano-titulo"
          className="mt-3 font-heading font-extrabold text-3xl sm:text-4xl leading-tight text-[#1C1C42] dark:text-white"
        >
          Encuentra tu grupo y horario ideal
        </h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600 dark:text-gray-300">
          Todos los grupos inician el <strong className="text-[#1C1C42] dark:text-white">{SUMMER_CAMP_META.startDate}</strong>, duran{' '}
          <strong className="text-[#1C1C42] dark:text-white">{SUMMER_CAMP_META.duration}</strong> y tienen horarios en{' '}
          <strong className="text-[#1C1C42] dark:text-white">{SUMMER_CAMP_META.timezoneNote}</strong>.
        </p>
      </div>

      {/* Selector rapido por grado sincronizado con ?grupo= */}
      <div
        role="group"
        aria-label="Filtrar o destacar grupo por grado"
        className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
      >
        <button
          type="button"
          onClick={() => handleSelectGroup(null)}
          aria-pressed={activeGroupId === null}
          className={`min-h-[44px] cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-all motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED] dark:focus-visible:ring-[#00E19B] ${
            activeGroupId === null
              ? 'border-[#1C1C42] bg-[#1C1C42] text-white shadow-sm dark:border-white dark:bg-white dark:text-[#1C1C42]'
              : 'border-gray-200 bg-white text-[#1C1C42] hover:border-gray-400 dark:border-[#232252] dark:bg-[#151433] dark:text-gray-200 dark:hover:border-violet-300'
          }`}
        >
          Ver los 4 grupos
        </button>

        {SUMMER_GROUPS.map((group) => {
          const styles = ACCENT_STYLES[group.accent];
          const isSelected = activeGroupId === group.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => handleSelectGroup(isSelected ? null : group.id)}
              aria-pressed={isSelected}
              className={`min-h-[44px] cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-all motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED] dark:focus-visible:ring-[#00E19B] ${
                isSelected
                  ? `${styles.activePill} shadow-sm`
                  : 'border-gray-200 bg-white text-[#1C1C42] hover:border-gray-400 dark:border-[#232252] dark:bg-[#151433] dark:text-gray-200 dark:hover:border-violet-300'
              }`}
            >
              {group.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Grid 2x2 de los 4 Grupos */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {SUMMER_GROUPS.map((group) => {
          const Icon = GROUP_ICONS[group.iconName];
          const styles = ACCENT_STYLES[group.accent];
          const isSelected = activeGroupId === group.id;
          const isDimmed = activeGroupId !== null && !isSelected;
          const currentShiftId = selectedShifts[group.id] ?? group.shifts[0].id;
          const isExpanded = !!expandedIds[group.id];
          const isCopied = copiedId === group.id;

          return (
            <article
              key={group.id}
              id={`grupo-${group.id}`}
              className={`relative flex flex-col overflow-hidden rounded-3xl border bg-white dark:bg-[#151433] shadow-sm transition-all duration-200 motion-reduce:transition-none hover:-translate-y-1 motion-reduce:hover:translate-y-0 hover:shadow-xl ${
                isSelected
                  ? styles.activeRing
                  : 'border-gray-200/90 dark:border-[#232252]'
              } ${isDimmed ? 'opacity-75 hover:opacity-100' : 'opacity-100'}`}
            >
              {/* Barra superior de acento */}
              <div aria-hidden="true" className={`h-1.5 w-full ${styles.topBar}`} />

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                {/* Cabecera: icono + etapa + badge de turnos */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl ${styles.iconBox}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${styles.stageBadge}`}
                        >
                          {group.stage}
                        </span>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                          {group.shifts.length === 2 ? '2 turnos disponibles' : 'Turno único'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-heading font-extrabold text-xl sm:text-2xl text-[#1C1C42] dark:text-white leading-tight">
                        {group.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyGroupLink(group.id)}
                    aria-label={`Copiar enlace del grupo ${group.title}`}
                    title="Copiar enlace directo de este grupo"
                    className="inline-flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22] text-gray-600 dark:text-gray-300 transition-colors hover:border-[#4705ED] hover:text-[#4705ED] dark:hover:border-[#00E19B] dark:hover:text-[#00E19B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED]"
                  >
                    {isCopied ? <Check className="h-4 w-4 text-[#0C8C63] dark:text-[#00E19B]" /> : <Share2 className="h-4 w-4" />}
                  </button>
                </div>

                {isCopied && (
                  <p role="status" className="mt-2 text-xs font-bold text-[#085E42] dark:text-[#00E19B]">
                    Enlace del grupo copiado para compartir por WhatsApp.
                  </p>
                )}

                <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {group.summary}
                </p>

                {/* Bloque de dias y turnos */}
                <div className={`mt-5 rounded-2xl p-4 border border-gray-200/70 dark:border-[#232252] ${styles.subtleBg}`}>
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1C1C42] dark:text-white">
                    <Calendar aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-[#4705ED] dark:text-violet-300" />
                    <span>{group.days}</span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                        {group.shifts.length > 1 ? 'Elige tu turno preferido' : 'Horario de clases'}
                      </span>
                      <span>Hora Perú</span>
                    </div>

                    <div className={`grid gap-2 ${group.shifts.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                      {group.shifts.map((shift) => {
                        const isShiftActive = currentShiftId === shift.id;
                        const ShiftIcon = shift.id === 'manana' ? Sun : Sunset;

                        if (group.shifts.length === 1) {
                          return (
                            <div
                              key={shift.id}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${styles.shiftActive}`}
                            >
                              <span className="inline-flex items-center gap-1.5 font-bold">
                                <ShiftIcon aria-hidden="true" className="h-4 w-4 flex-shrink-0" />
                                {shift.label}
                              </span>
                              <span className="font-heading font-bold tabular-nums">{shift.time}</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={shift.id}
                            type="button"
                            onClick={() => {
                              setSelectedShifts((prev) => ({ ...prev, [group.id]: shift.id }));
                              handleSelectGroup(group.id);
                            }}
                            aria-pressed={isShiftActive}
                            className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-left transition-all motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED] dark:focus-visible:ring-[#00E19B] ${
                              isShiftActive
                                ? styles.shiftActive
                                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-[#232252] dark:bg-[#151433] dark:text-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide">
                              <ShiftIcon aria-hidden="true" className="h-3.5 w-3.5 flex-shrink-0" />
                              {shift.label}
                            </div>
                            <div className="mt-0.5 text-sm font-bold tabular-nums">{shift.time}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Divulgacion progresiva: detalle completo bajo demanda */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => toggleExpand(group.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`detalle-${group.id}`}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-bold text-[#3A04C4] dark:text-violet-300 hover:text-[#B80058] dark:hover:text-[#00E19B] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4705ED] rounded-lg px-1"
                  >
                    <span>{isExpanded ? 'Ocultar qué incluye' : 'Ver qué incluye este grupo'}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <ul id={`detalle-${group.id}`} className="mt-2 space-y-2 pb-1">
                      {group.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm leading-relaxed text-gray-700 dark:text-gray-200"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className={`mt-0.5 h-4 w-4 flex-shrink-0 ${styles.checkIcon}`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* CTA contextual de WhatsApp */}
                <div className="mt-auto pt-5">
                  <a
                    href={whatsappUrl(buildGroupWhatsappMessage(group, currentShiftId))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#E0006C] px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#C4005F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0006C] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#151433]"
                  >
                    <span>Matricularme en {group.shortLabel}</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 flex-shrink-0" />
                  </a>
                  <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
                    Preventa {SUMMER_CAMP_META.presalePrice} hasta el 20 dic. · Consulta sin compromiso
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Barra sticky contextual solo en movil, alineada a la izquierda del FloatingWhatsApp */}
      <div className="fixed bottom-6 left-4 right-20 z-40 md:hidden">
        <a
          href={stickyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] items-center justify-between gap-3 rounded-2xl bg-[#1C1C42] dark:bg-white px-4 py-2.5 text-white dark:text-[#1C1C42] shadow-xl border border-white/15 dark:border-gray-200"
        >
          <div className="min-w-0">
            <div className="truncate text-xs font-extrabold uppercase tracking-wide text-[#00E19B] dark:text-[#3A04C4]">
              {activeGroup ? activeGroup.shortLabel : 'Verano 2027 · Preventa'}
            </div>
            <div className="truncate text-sm font-bold">
              {SUMMER_CAMP_META.presalePrice} · Separar vacante
            </div>
          </div>
          <span className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-[#E0006C] text-white">
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </span>
        </a>
      </div>
    </section>
  );
};
