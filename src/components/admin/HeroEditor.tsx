import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Images,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDeleteHeroSlide,
  adminListHeroSlides,
  adminReorderHeroSlides,
  adminSaveHeroSlide,
} from '../../lib/contentApi';
import { HeroSlideInputSchema } from '../../schemas/cmsSchemas';
import type { HeroSlideInput, HeroSlideRecord } from '../../types/cms';
import { resolveAssetUrl } from '../announcementStyles';
import { MediaUploader } from './MediaUploader';

interface HeroEditorProps {
  onCountChange?: (count: number) => void;
}

interface HeroFormState {
  id?: string;
  title: string;
  subtitle: string;
  description: string;
  slug: string;
  imageHeroDesktop: string;
  imageHeroMobile: string;
  imageHeroMobileTall: string;
  ctaLabel: string;
  ctaHref: string;
  sortOrder: number;
  published: boolean;
}

const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const createEmptyForm = (nextOrder: number): HeroFormState => ({
  title: '',
  subtitle: '',
  description: '',
  slug: '',
  imageHeroDesktop: '',
  imageHeroMobile: '',
  imageHeroMobileTall: '',
  ctaLabel: '',
  ctaHref: '',
  sortOrder: nextOrder,
  published: true,
});

const toFormState = (slide: HeroSlideRecord): HeroFormState => ({
  id: slide.id,
  title: slide.title,
  subtitle: slide.subtitle ?? '',
  description: slide.description,
  slug: slide.slug,
  imageHeroDesktop: slide.imageHeroDesktop,
  imageHeroMobile: slide.imageHeroMobile ?? '',
  imageHeroMobileTall: slide.imageHeroMobileTall ?? '',
  ctaLabel: slide.ctaLabel ?? '',
  ctaHref: slide.ctaHref ?? '',
  sortOrder: slide.sortOrder,
  published: slide.published,
});

export const HeroEditor: React.FC<HeroEditorProps> = ({ onCountChange }) => {
  const [slides, setSlides] = useState<HeroSlideRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'remote' | 'fallback'>('remote');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [form, setForm] = useState<HeroFormState>(() => createEmptyForm(0));
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busySlideId, setBusySlideId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<HeroSlideRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSlides = useCallback(async () => {
    setLoading(true);
    const result = await adminListHeroSlides();
    const list = result.data ?? [];
    setSlides(list);
    setSource(result.source ?? 'remote');
    onCountChange?.(list.length);
    if (result.error) {
      setFeedback({ type: 'error', text: result.error });
    }
    setLoading(false);
  }, [onCountChange]);

  useEffect(() => {
    void loadSlides();
  }, [loadSlides]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const openNewForm = () => {
    setForm(createEmptyForm(slides.length));
    setSlugTouched(false);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditForm = (slide: HeroSlideRecord) => {
    setForm(toFormState(slide));
    setSlugTouched(true);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    if (isSaving) return;
    setIsEditorOpen(false);
    setFormError(null);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: !slugTouched && !prev.id ? slugify(title) : prev.slug,
    }));
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const ctaLabel = form.ctaLabel.trim();
    const ctaHref = form.ctaHref.trim();
    if ((ctaLabel && !ctaHref) || (!ctaLabel && ctaHref)) {
      setFormError('Para mostrar un botón CTA, completa tanto el texto como el enlace.');
      return;
    }

    const payload: HeroSlideInput = {
      ...(form.id ? { id: form.id } : {}),
      slug: form.slug.trim() || slugify(form.title),
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || undefined,
      description: form.description.trim(),
      imageHeroDesktop: form.imageHeroDesktop.trim(),
      imageHeroMobile: form.imageHeroMobile.trim() || undefined,
      imageHeroMobileTall: form.imageHeroMobileTall.trim() || undefined,
      ctaLabel: ctaLabel || undefined,
      ctaHref: ctaHref || undefined,
      sortOrder: Number.isFinite(form.sortOrder) ? Math.trunc(form.sortOrder) : slides.length,
      published: form.published,
    };

    const parsed = HeroSlideInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Revisa los campos obligatorios del slide.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await adminSaveHeroSlide(payload);
      if (result.error || !result.data) {
        setFormError(result.error || 'No se pudo guardar el slide.');
        return;
      }

      setIsEditorOpen(false);
      setFeedback({
        type: 'success',
        text: form.id
          ? `Slide "${result.data.title}" actualizado correctamente.`
          : `Slide "${result.data.title}" creado correctamente.`,
      });
      await loadSlides();
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (slide: HeroSlideRecord) => {
    setBusySlideId(slide.id);
    setFeedback(null);
    try {
      const result = await adminSaveHeroSlide({
        id: slide.id,
        slug: slide.slug,
        title: slide.title,
        subtitle: slide.subtitle,
        description: slide.description,
        imageHeroDesktop: slide.imageHeroDesktop,
        imageHeroMobile: slide.imageHeroMobile || undefined,
        imageHeroMobileTall: slide.imageHeroMobileTall || undefined,
        ctaLabel: slide.ctaLabel,
        ctaHref: slide.ctaHref,
        sortOrder: slide.sortOrder,
        published: !slide.published,
      });

      if (result.error) {
        setFeedback({ type: 'error', text: result.error });
        return;
      }

      setFeedback({
        type: 'success',
        text: !slide.published
          ? `Slide "${slide.title}" ahora está visible en la portada.`
          : `Slide "${slide.title}" quedó oculto de la portada.`,
      });
      await loadSlides();
    } finally {
      setBusySlideId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= slides.length || isReordering) return;

    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const previous = slides;
    setSlides(reordered.map((item, idx) => ({ ...item, sortOrder: idx })));
    setIsReordering(true);
    setFeedback(null);

    try {
      const result = await adminReorderHeroSlides(reordered.map((item) => item.id));
      if (result.error) {
        setSlides(previous);
        setFeedback({ type: 'error', text: result.error });
        return;
      }
      setFeedback({ type: 'success', text: 'Orden de los slides actualizado.' });
      await loadSlides();
    } finally {
      setIsReordering(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setFeedback(null);
    try {
      const result = await adminDeleteHeroSlide(pendingDelete.id);
      if (result.error) {
        setFeedback({ type: 'error', text: result.error });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Slide "${pendingDelete.title}" eliminado permanentemente.`,
      });
      setPendingDelete(null);
      await loadSlides();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section aria-label="Gestión del Hero de portada" className="space-y-6">
      {/* Encabezado de sección */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#1C1C42] dark:text-white tracking-tight">
            Hero de portada
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Administra los banners principales del carrusel, su orden de aparición, visibilidad y
            botones de acción.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadSlides()}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#151433] px-4 py-2 text-sm font-bold text-[#1C1C42] dark:text-white hover:border-[#4705ED] dark:hover:border-[#00E19B] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#4705ED] to-[#FE007A] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nuevo slide</span>
          </button>
        </div>
      </div>

      {/* Aviso si está en fallback */}
      {source === 'fallback' && !loading && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#FFB600]/40 bg-[#FFF0CE]/60 dark:bg-[#FFB600]/10 px-4 py-3 text-sm text-[#7A5600] dark:text-[#FFE399]"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Mostrando datos de respaldo locales. Verifica tu conexión a Supabase para guardar
            cambios en línea.
          </span>
        </div>
      )}

      {/* Feedback global */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-[#00E19B]/40 bg-[#DBF7EC]/80 dark:bg-[#00E19B]/15 text-[#0C8C63] dark:text-[#00E19B]'
              : 'border-[#FE007A]/40 bg-[#FDE3F0]/80 dark:bg-[#FE007A]/15 text-[#B80058] dark:text-[#FF9AC9]'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar aviso"
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Listado de slides */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-32 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] animate-pulse"
            />
          ))}
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 dark:border-[#232252] bg-white dark:bg-[#151433] p-12 text-center">
          <Images className="w-10 h-10 mx-auto text-[#4705ED] dark:text-[#00E19B] mb-3" />
          <h2 className="font-heading font-bold text-lg text-[#1C1C42] dark:text-white">
            No hay slides registrados
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
            Crea el primer banner para mostrarlo en el carrusel de portada.
          </p>
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4705ED] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#3a04c4] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Crear primer slide</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {slides.map((slide, index) => {
            const isBusy = busySlideId === slide.id;
            return (
              <article
                key={slide.id}
                className="flex flex-col lg:flex-row gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] p-4 shadow-sm hover:border-[#4705ED]/40 dark:hover:border-[#00E19B]/40 transition-colors"
              >
                {/* Miniatura */}
                <div className="relative w-full lg:w-64 aspect-[2/1] rounded-xl overflow-hidden bg-[#151433] flex-shrink-0 border border-gray-200/60 dark:border-[#232252]">
                  {slide.imageHeroDesktop ? (
                    <img
                      src={resolveAssetUrl(slide.imageHeroDesktop)}
                      alt={slide.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-gray-400 text-xs">
                      Sin imagen
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-lg bg-[#0D0C22]/85 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-sm">
                    #{index + 1}
                  </span>
                </div>

                {/* Detalles */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
                          slide.published
                            ? 'bg-[#DBF7EC] dark:bg-[#00E19B]/20 text-[#0C8C63] dark:text-[#00E19B]'
                            : 'bg-gray-200 dark:bg-[#232252] text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {slide.published ? 'Publicado' : 'Oculto'}
                      </span>

                      <span className="text-xs font-mono text-gray-500 dark:text-gray-400 truncate max-w-full">
                        /{slide.slug}
                      </span>

                      {slide.ctaLabel && slide.ctaHref && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE6FB] dark:bg-[#4705ED]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#4705ED] dark:text-[#C4B5FD]">
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          CTA: {slide.ctaLabel}
                        </span>
                      )}
                    </div>

                    <h2 className="font-heading font-bold text-lg text-[#1C1C42] dark:text-white leading-snug">
                      {slide.title}
                    </h2>
                    {slide.subtitle && (
                      <p className="text-sm font-semibold text-[#4705ED] dark:text-[#00E19B] mt-0.5">
                        {slide.subtitle}
                      </p>
                    )}
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1.5 line-clamp-2">
                      {slide.description}
                    </p>
                  </div>

                  {/* Controles */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-[#232252]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleMove(index, -1)}
                        disabled={index === 0 || isReordering}
                        aria-label={`Subir orden de ${slide.title}`}
                        title="Subir posición"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] text-[#1C1C42] dark:text-white hover:border-[#4705ED] dark:hover:border-[#00E19B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMove(index, 1)}
                        disabled={index === slides.length - 1 || isReordering}
                        aria-label={`Bajar orden de ${slide.title}`}
                        title="Bajar posición"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] text-[#1C1C42] dark:text-white hover:border-[#4705ED] dark:hover:border-[#00E19B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleTogglePublished(slide)}
                        disabled={isBusy}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-gray-200 dark:border-[#232252] px-3 py-1.5 text-xs font-bold text-[#1C1C42] dark:text-gray-200 hover:border-[#4705ED] dark:hover:border-[#00E19B] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : slide.published ? (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{slide.published ? 'Ocultar' : 'Publicar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(slide)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#EDE6FB] dark:bg-[#4705ED]/25 px-3.5 py-1.5 text-xs font-bold text-[#4705ED] dark:text-[#C4B5FD] hover:bg-[#4705ED] hover:text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Editar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPendingDelete(slide)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FDE3F0] dark:bg-[#FE007A]/20 px-3.5 py-1.5 text-xs font-bold text-[#C6005F] dark:text-[#FF85BE] hover:bg-[#FE007A] hover:text-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de creación / edición */}
      {isEditorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
          onClick={closeEditor}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-editor-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden rounded-3xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#151433] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-gray-100 dark:border-[#232252]">
              <div>
                <h2
                  id="hero-editor-modal-title"
                  className="font-heading font-extrabold text-xl text-[#1C1C42] dark:text-white"
                >
                  {form.id ? 'Editar slide del Hero' : 'Crear nuevo slide'}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Completa los textos y las imágenes del banner de portada.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={isSaving}
                aria-label="Cerrar editor"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-[#232252] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-5"
            >
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#FE007A]/40 bg-[#FDE3F0]/80 dark:bg-[#FE007A]/15 px-3.5 py-2.5 text-sm font-medium text-[#B80058] dark:text-[#FF9AC9]"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Título principal <span className="text-[#FE007A]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(event) => handleTitleChange(event.target.value)}
                    placeholder="Ej. SUMMER CAMP 2027"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Subtítulo (opcional)
                  </span>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, subtitle: event.target.value }))
                    }
                    placeholder="Ej. Campamento Virtual · Matemática STEAM"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Slug identificador <span className="text-[#FE007A]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }));
                    }}
                    placeholder="summer-camp-2027"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm font-mono text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20"
                  />
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Descripción <span className="text-[#FE007A]">*</span>
                  </span>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Resume la propuesta principal de este banner..."
                    className="w-full rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2.5 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20"
                  />
                </label>
              </div>

              <div className="space-y-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22]/60 p-4">
                <h3 className="font-heading font-bold text-sm text-[#1C1C42] dark:text-white">
                  Imágenes del banner
                </h3>

                <MediaUploader
                  label="Imagen escritorio (1920 × 960 recomendada)"
                  value={form.imageHeroDesktop}
                  onChange={(url) => setForm((prev) => ({ ...prev, imageHeroDesktop: url }))}
                  folder="hero"
                  accept="image"
                  required
                  helperText="Obligatoria. Si no subes versiones móviles, se usará esta imagen como respaldo."
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-200/70 dark:border-[#232252]">
                  <MediaUploader
                    label="Imagen móvil estándar (opcional)"
                    value={form.imageHeroMobile}
                    onChange={(url) => setForm((prev) => ({ ...prev, imageHeroMobile: url }))}
                    folder="hero"
                    accept="image"
                    placeholder="assets/hero/hero_m.webp"
                    helperText="Formato vertical sugerido: 1080 × 1920."
                  />

                  <MediaUploader
                    label="Imagen móvil alto (opcional)"
                    value={form.imageHeroMobileTall}
                    onChange={(url) => setForm((prev) => ({ ...prev, imageHeroMobileTall: url }))}
                    folder="hero"
                    accept="image"
                    placeholder="assets/hero/hero_mt.webp"
                    helperText="Pantallas alargadas (874 × 1920)."
                  />
                </div>
              </div>

              {/* Botón CTA opcional */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] p-4">
                <div className="sm:col-span-2">
                  <h3 className="font-heading font-bold text-sm text-[#1C1C42] dark:text-white">
                    Botón de acción / CTA (opcional)
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Si completas ambos campos, se mostrará un botón destacado sobre el banner.
                  </p>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Texto del botón
                  </span>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, ctaLabel: event.target.value }))
                    }
                    placeholder="Ej. Ver Ciclo de Verano"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Enlace de destino
                  </span>
                  <input
                    type="text"
                    value={form.ctaHref}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, ctaHref: event.target.value }))
                    }
                    placeholder="/programas/ciclo-de-verano-2027 o https://..."
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>
              </div>

              {/* Visibilidad y orden */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] p-4">
                <label className="inline-flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, published: event.target.checked }))
                    }
                    className="h-5 w-5 rounded border-gray-300 accent-[#4705ED]"
                  />
                  <div>
                    <span className="block text-sm font-bold text-[#1C1C42] dark:text-white">
                      Publicado en portada
                    </span>
                    <span className="block text-xs text-gray-500 dark:text-gray-400">
                      Desactívalo si deseas guardarlo como borrador oculto.
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-600 dark:text-gray-300">Orden:</span>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number.parseInt(event.target.value || '0', 10),
                      }))
                    }
                    className="w-20 min-h-[40px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3 py-1.5 text-sm font-bold text-[#1C1C42] dark:text-white"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-gray-100 dark:border-[#232252]">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] px-5 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#232252] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4705ED] to-[#FE007A] px-6 py-2 text-sm font-bold text-white shadow-md hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>Guardar slide</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmación de eliminación */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setPendingDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-hero-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#151433] p-6 shadow-2xl space-y-4"
          >
            <h2
              id="delete-hero-title"
              className="font-heading font-extrabold text-xl text-[#1C1C42] dark:text-white"
            >
              ¿Eliminar este slide?
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Se eliminará permanentemente <strong>{pendingDelete.title}</strong> del carrusel de
              portada. Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeleting}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#232252] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2 text-sm font-bold text-white hover:bg-[#dc0069] cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Sí, eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
