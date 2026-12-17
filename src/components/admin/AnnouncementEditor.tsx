import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Loader2,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  adminDeleteAnnouncement,
  adminListAnnouncements,
  adminSaveAnnouncement,
} from '../../lib/contentApi';
import { AnnouncementInputSchema } from '../../schemas/cmsSchemas';
import type { AnnouncementType } from '../../types';
import type { AnnouncementInput, AnnouncementRecord } from '../../types/cms';
import { badgeStyles, resolveAssetUrl } from '../announcementStyles';
import { MediaUploader } from './MediaUploader';

interface AnnouncementEditorProps {
  onCountChange?: (count: number) => void;
}

type StatusFilter = 'all' | 'published' | 'draft' | 'expired';
type AnnouncementStatus = 'Publicado' | 'Borrador' | 'Vencido';

interface AnnouncementFormState {
  id?: string;
  title: string;
  slug: string;
  type: AnnouncementType;
  date: string;
  meta: string;
  description: string;
  image: string;
  video: string;
  ctaLabel: string;
  ctaHref: string;
  expiresAt: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

const ANNOUNCEMENT_TYPES: AnnouncementType[] = ['Gratuito', 'Evento', 'Convocatoria', 'Anuncio'];

const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);

const isExpiredDate = (expiresAt?: string): boolean => {
  if (!expiresAt) return false;
  const limit = new Date(`${expiresAt}T23:59:59`).getTime();
  return !Number.isNaN(limit) && limit < Date.now();
};

const getAnnouncementStatus = (item: AnnouncementRecord): AnnouncementStatus => {
  if (item.published === false) return 'Borrador';
  if (isExpiredDate(item.expiresAt)) return 'Vencido';
  return 'Publicado';
};

const statusBadgeStyles: Record<AnnouncementStatus, string> = {
  Publicado: 'bg-[#DBF7EC] dark:bg-[#00E19B]/20 text-[#0C8C63] dark:text-[#00E19B]',
  Borrador: 'bg-[#FFF0CE] dark:bg-[#FFB600]/20 text-[#A87A00] dark:text-[#FFB600]',
  Vencido: 'bg-[#FDE3F0] dark:bg-[#FE007A]/20 text-[#C6005F] dark:text-[#FF85BE]',
};

const createEmptyForm = (nextOrder: number): AnnouncementFormState => ({
  title: '',
  slug: '',
  type: 'Anuncio',
  date: '',
  meta: '',
  description: '',
  image: '',
  video: '',
  ctaLabel: '',
  ctaHref: '',
  expiresAt: '',
  featured: false,
  published: true,
  sortOrder: nextOrder,
});

const toFormState = (item: AnnouncementRecord): AnnouncementFormState => ({
  id: item.id,
  title: item.title,
  slug: item.slug,
  type: item.type,
  date: item.date,
  meta: item.meta ?? '',
  description: item.description,
  image: item.image ?? '',
  video: item.video ?? '',
  ctaLabel: item.cta?.label ?? '',
  ctaHref: item.cta?.href ?? '',
  expiresAt: item.expiresAt ?? '',
  featured: Boolean(item.featured),
  published: item.published !== false,
  sortOrder: item.sortOrder,
});

export const AnnouncementEditor: React.FC<AnnouncementEditorProps> = ({ onCountChange }) => {
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'remote' | 'fallback'>('remote');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [form, setForm] = useState<AnnouncementFormState>(() => createEmptyForm(0));
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<AnnouncementRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    const result = await adminListAnnouncements();
    const list = result.data ?? [];
    setItems(list);
    setSource(result.source ?? 'remote');
    onCountChange?.(list.length);
    if (result.error) {
      setFeedback({ type: 'error', text: result.error });
    }
    setLoading(false);
  }, [onCountChange]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    let expired = 0;
    for (const item of items) {
      const status = getAnnouncementStatus(item);
      if (status === 'Publicado') published += 1;
      else if (status === 'Borrador') draft += 1;
      else expired += 1;
    }
    return { all: items.length, published, draft, expired };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => {
      const status = getAnnouncementStatus(item);
      if (filter === 'published') return status === 'Publicado';
      if (filter === 'draft') return status === 'Borrador';
      return status === 'Vencido';
    });
  }, [items, filter]);

  const openNewForm = () => {
    setForm(createEmptyForm(items.length));
    setSlugTouched(false);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditForm = (item: AnnouncementRecord) => {
    setForm(toFormState(item));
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
      setFormError('Para incluir un botón CTA, completa tanto la etiqueta como el enlace.');
      return;
    }

    const payload: AnnouncementInput = {
      ...(form.id ? { id: form.id } : {}),
      slug: form.slug.trim() || slugify(form.title),
      type: form.type,
      date: form.date.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      meta: form.meta.trim(),
      image: form.image.trim() || undefined,
      video: form.video.trim() || undefined,
      cta: ctaLabel && ctaHref ? { label: ctaLabel, href: ctaHref } : null,
      featured: form.featured,
      published: form.published,
      expiresAt: form.expiresAt.trim() || undefined,
      sortOrder: Number.isFinite(form.sortOrder) ? Math.trunc(form.sortOrder) : items.length,
    };

    const parsed = AnnouncementInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message || 'Revisa los campos obligatorios del anuncio.',
      );
      return;
    }

    setIsSaving(true);
    try {
      const result = await adminSaveAnnouncement(payload);
      if (result.error || !result.data) {
        setFormError(result.error || 'No se pudo guardar el anuncio.');
        return;
      }

      setIsEditorOpen(false);
      setFeedback({
        type: 'success',
        text: form.id
          ? `Anuncio "${result.data.title}" actualizado correctamente.`
          : `Anuncio "${result.data.title}" creado correctamente.`,
      });
      await loadAnnouncements();
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setFeedback(null);
    try {
      const result = await adminDeleteAnnouncement(pendingDelete.id);
      if (result.error) {
        setFeedback({ type: 'error', text: result.error });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Anuncio "${pendingDelete.title}" eliminado permanentemente.`,
      });
      setPendingDelete(null);
      await loadAnnouncements();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section aria-label="Gestión de anuncios y convocatorias" className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#1C1C42] dark:text-white tracking-tight">
            Anuncios y convocatorias
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Publica eventos, capacitaciones y convocatorias. Los anuncios vencidos dejan de
            mostrarse automáticamente al público.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAnnouncements()}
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
            <span>Nuevo anuncio</span>
          </button>
        </div>
      </div>

      {/* Filtros de estado */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'Todos', counts.all],
            ['published', 'Publicados', counts.published],
            ['draft', 'Borradores', counts.draft],
            ['expired', 'Vencidos', counts.expired],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              filter === key
                ? 'bg-[#1C1C42] dark:bg-[#00E19B] text-white dark:text-[#0D0C22]'
                : 'bg-white dark:bg-[#151433] border border-gray-200 dark:border-[#232252] text-gray-600 dark:text-gray-300 hover:border-[#4705ED] dark:hover:border-[#00E19B]'
            }`}
          >
            <span>{label}</span>
            <span className="opacity-75">({count})</span>
          </button>
        ))}
      </div>

      {source === 'fallback' && !loading && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#FFB600]/40 bg-[#FFF0CE]/60 dark:bg-[#FFB600]/10 px-4 py-3 text-sm text-[#7A5600] dark:text-[#FFE399]"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Mostrando anuncios locales de respaldo. Verifica tu conexión a Supabase para guardar
            cambios en línea.
          </span>
        </div>
      )}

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

      {/* Listado */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((skeleton) => (
            <div
              key={skeleton}
              className="h-44 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] animate-pulse"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 dark:border-[#232252] bg-white dark:bg-[#151433] p-12 text-center">
          <Megaphone className="w-10 h-10 mx-auto text-[#FE007A] mb-3" />
          <h2 className="font-heading font-bold text-lg text-[#1C1C42] dark:text-white">
            No hay anuncios en esta vista
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
            {filter === 'all'
              ? 'Crea tu primer anuncio para publicarlo en la portada y en /anuncios.'
              : 'Cambia el filtro o crea un nuevo anuncio.'}
          </p>
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4705ED] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#3a04c4] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Crear anuncio</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const status = getAnnouncementStatus(item);
            return (
              <article
                key={item.id}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-white dark:bg-[#151433] p-4 shadow-sm hover:border-[#4705ED]/40 dark:hover:border-[#00E19B]/40 transition-colors"
              >
                {/* Miniatura */}
                <div className="relative w-full sm:w-32 h-40 sm:h-auto sm:min-h-[144px] rounded-xl overflow-hidden bg-gradient-to-br from-[#EDE6FB] via-[#FDE3F0] to-[#DBF7EC] dark:from-[#14142E] dark:via-[#1A1228] dark:to-[#0F1B23] flex-shrink-0 border border-gray-200/60 dark:border-[#232252]">
                  {item.video ? (
                    <div className="h-full w-full flex flex-col items-center justify-center gap-1 bg-[#0D0C22] text-white">
                      <Film className="w-6 h-6 text-[#00E19B]" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Video</span>
                    </div>
                  ) : item.image ? (
                    <img
                      src={resolveAssetUrl(item.image)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-gray-400 text-xs">
                      Sin media
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-lg bg-[#0D0C22]/80 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    #{item.sortOrder + 1}
                  </span>
                </div>

                {/* Contenido */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusBadgeStyles[status]}`}
                      >
                        {status}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${badgeStyles[item.type]}`}
                      >
                        {item.type}
                      </span>
                      {item.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFB600]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#A87A00] dark:text-[#FFB600]">
                          <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                          Destacado
                        </span>
                      )}
                    </div>

                    <h2 className="font-heading font-bold text-base sm:text-lg text-[#1C1C42] dark:text-white leading-snug line-clamp-2">
                      {item.title}
                    </h2>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#FE007A]" aria-hidden="true" />
                        {item.date}
                      </span>
                      {item.meta && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#4705ED] dark:text-[#00E19B]" aria-hidden="true" />
                          {item.meta}
                        </span>
                      )}
                      {item.expiresAt && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#FFB600]" aria-hidden="true" />
                          Vence: {item.expiresAt}
                        </span>
                      )}
                      {item.cta && (
                        <span className="inline-flex items-center gap-1 text-[#4705ED] dark:text-[#C4B5FD] font-semibold">
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          {item.cta.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-[#232252]">
                    <span className="text-[11px] font-mono text-gray-400 truncate">
                      /{item.slug}
                    </span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#EDE6FB] dark:bg-[#4705ED]/25 px-3 py-1.5 text-xs font-bold text-[#4705ED] dark:text-[#C4B5FD] hover:bg-[#4705ED] hover:text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Editar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPendingDelete(item)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#FDE3F0] dark:bg-[#FE007A]/20 px-3 py-1.5 text-xs font-bold text-[#C6005F] dark:text-[#FF85BE] hover:bg-[#FE007A] hover:text-white transition-colors cursor-pointer"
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
            aria-labelledby="announcement-editor-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden rounded-3xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#151433] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-gray-100 dark:border-[#232252]">
              <div>
                <h2
                  id="announcement-editor-modal-title"
                  className="font-heading font-extrabold text-xl text-[#1C1C42] dark:text-white"
                >
                  {form.id ? 'Editar anuncio' : 'Crear nuevo anuncio'}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Configura los detalles, multimedia, vigencia y botón de acción.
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
                    Título del anuncio <span className="text-[#FE007A]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(event) => handleTitleChange(event.target.value)}
                    placeholder="Ej. Capacitación ABP: Del problema al prototipo"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Slug URL <span className="text-[#FE007A]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }));
                    }}
                    placeholder="capacitacion-abp-prototipo"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm font-mono text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Categoría <span className="text-[#FE007A]">*</span>
                  </span>
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        type: event.target.value as AnnouncementType,
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm font-semibold text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  >
                    {ANNOUNCEMENT_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Fecha o estado visible <span className="text-[#FE007A]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.date}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, date: event.target.value }))
                    }
                    placeholder="Ej. 16 de noviembre · 7:00 p. m."
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Modalidad / Público (meta)
                  </span>
                  <input
                    type="text"
                    value={form.meta}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, meta: event.target.value }))
                    }
                    placeholder="Ej. Modalidad virtual · Ingreso libre"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Descripción completa <span className="text-[#FE007A]">*</span>
                  </span>
                  <textarea
                    required
                    rows={5}
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Detalle del anuncio (admite saltos de línea)..."
                    className="w-full rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2.5 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>
              </div>

              {/* Multimedia */}
              <div className="space-y-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] bg-[#FAFAFE] dark:bg-[#0D0C22]/60 p-4">
                <h3 className="font-heading font-bold text-sm text-[#1C1C42] dark:text-white">
                  Multimedia del anuncio
                </h3>

                <MediaUploader
                  label="Imagen principal (opcional)"
                  value={form.image}
                  onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
                  folder="anuncios"
                  accept="image"
                  placeholder="https://... o assets/anuncios/flyer.png"
                  helperText="Se muestra en el carrusel, listado de anuncios y metadatos de compartir."
                />

                <div className="pt-2 border-t border-gray-200/70 dark:border-[#232252]">
                  <MediaUploader
                    label="Video MP4 (opcional)"
                    value={form.video}
                    onChange={(url) => setForm((prev) => ({ ...prev, video: url }))}
                    folder="anuncios"
                    accept="video"
                    placeholder="https://... o assets/anuncios/clip.mp4"
                    helperText="Si incluyes video, tendrá prioridad visual sobre la imagen en la tarjeta."
                  />
                </div>
              </div>

              {/* CTA opcional */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] p-4">
                <div className="sm:col-span-2">
                  <h3 className="font-heading font-bold text-sm text-[#1C1C42] dark:text-white">
                    Botón CTA (opcional)
                  </h3>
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
                    placeholder="Ej. Inscribirme"
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    URL del botón
                  </span>
                  <input
                    type="text"
                    value={form.ctaHref}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, ctaHref: event.target.value }))
                    }
                    placeholder="https://forms.gle/... o /programas/..."
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>
              </div>

              {/* Vigencia, orden y banderas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-gray-200/80 dark:border-[#232252] p-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Fecha de vencimiento (opcional)
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={form.expiresAt}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, expiresAt: event.target.value }))
                      }
                      className="flex-1 min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                    />
                    {form.expiresAt && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, expiresAt: '' }))}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] px-3 text-xs font-bold text-gray-500 hover:text-[#FE007A] cursor-pointer"
                      >
                        Sin límite
                      </button>
                    )}
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-gray-200">
                    Orden de aparición
                  </span>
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
                    className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-sm font-bold text-[#1C1C42] dark:text-white focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none"
                  />
                </label>

                <label className="inline-flex items-center gap-3 cursor-pointer pt-1">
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
                      Publicado
                    </span>
                    <span className="block text-xs text-gray-500 dark:text-gray-400">
                      Visible al público mientras no venza.
                    </span>
                  </div>
                </label>

                <label className="inline-flex items-center gap-3 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, featured: event.target.checked }))
                    }
                    className="h-5 w-5 rounded border-gray-300 accent-[#FFB600]"
                  />
                  <div>
                    <span className="block text-sm font-bold text-[#1C1C42] dark:text-white">
                      Destacado
                    </span>
                    <span className="block text-xs text-gray-500 dark:text-gray-400">
                      Marca este anuncio como prioritario.
                    </span>
                  </div>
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
                      <span>Guardar anuncio</span>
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
            aria-labelledby="delete-announcement-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#151433] p-6 shadow-2xl space-y-4"
          >
            <h2
              id="delete-announcement-title"
              className="font-heading font-extrabold text-xl text-[#1C1C42] dark:text-white"
            >
              ¿Eliminar este anuncio?
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Se eliminará permanentemente <strong>{pendingDelete.title}</strong>. Esta acción no se
              puede deshacer.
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
