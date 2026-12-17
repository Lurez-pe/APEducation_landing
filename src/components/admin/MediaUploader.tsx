import React, { useId, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminUploadMedia } from '../../lib/contentApi';
import { resolveAssetUrl } from '../announcementStyles';

interface MediaUploaderProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder: 'hero' | 'anuncios';
  accept: 'image' | 'video';
  required?: boolean;
  helperText?: string;
  placeholder?: string;
  disabled?: boolean;
}

const IMAGE_TYPES = ['image/webp', 'image/png', 'image/jpeg'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 20 * 1024 * 1024;

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  label,
  value,
  onChange,
  folder,
  accept,
  required = false,
  helperText,
  placeholder,
  disabled = false,
}) => {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);

  const acceptAttr =
    accept === 'image' ? 'image/webp,image/png,image/jpeg' : 'video/mp4';

  const limitsLabel =
    accept === 'image' ? 'WebP, PNG o JPG · Máx. 5 MB' : 'MP4 · Máx. 20 MB';

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploadSuccess(null);

    if (accept === 'image') {
      if (!IMAGE_TYPES.includes(file.type)) {
        setUploadError('Formato no permitido. Usa una imagen WebP, PNG o JPG.');
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setUploadError('La imagen supera el límite de 5 MB.');
        return;
      }
    } else {
      if (file.type !== 'video/mp4') {
        setUploadError('Formato no permitido. Usa un video en formato MP4.');
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setUploadError('El video supera el límite de 20 MB.');
        return;
      }
    }

    setIsUploading(true);
    try {
      const result = await adminUploadMedia(file, folder);
      if (result.error || !result.data) {
        setUploadError(result.error || 'No se pudo subir el archivo.');
        return;
      }
      setPreviewBroken(false);
      onChange(result.data.url);
      setUploadSuccess(`Archivo "${file.name}" subido correctamente.`);
    } finally {
      setIsUploading(false);
    }
  };

  const trimmedValue = value.trim();
  const resolvedPreviewUrl = trimmedValue ? resolveAssetUrl(trimmedValue) : '';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-bold text-[#1C1C42] dark:text-gray-200 flex items-center gap-1.5"
        >
          {accept === 'image' ? (
            <ImageIcon className="w-3.5 h-3.5 text-[#4705ED] dark:text-[#00E19B]" aria-hidden="true" />
          ) : (
            <Film className="w-3.5 h-3.5 text-[#FE007A]" aria-hidden="true" />
          )}
          <span>{label}</span>
          {required && <span className="text-[#FE007A]">*</span>}
        </label>
        <span className="text-[11px] text-gray-500 dark:text-gray-400">{limitsLabel}</span>
      </div>

      {/* Campo URL o ruta local + botón subir */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2
            className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id={inputId}
            type="text"
            value={value}
            onChange={(event) => {
              setUploadError(null);
              setUploadSuccess(null);
              setPreviewBroken(false);
              onChange(event.target.value);
            }}
            disabled={disabled || isUploading}
            required={required}
            placeholder={
              placeholder ||
              (accept === 'image'
                ? 'https://... o assets/hero/imagen.webp'
                : 'https://... o assets/anuncios/video.mp4')
            }
            className="w-full min-h-[44px] rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] pl-9 pr-3 py-2 text-sm text-[#1C1C42] dark:text-white placeholder:text-gray-400 focus:border-[#4705ED] dark:focus:border-[#00E19B] focus:outline-none focus:ring-2 focus:ring-[#4705ED]/20 dark:focus:ring-[#00E19B]/20 disabled:opacity-60"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={acceptAttr}
          onChange={handleFileChange}
          disabled={disabled || isUploading}
          className="hidden"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isUploading}
            className="flex-1 sm:flex-initial inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4705ED] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#3a04c4] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Subiendo...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Subir {accept === 'image' ? 'imagen' : 'video'}</span>
              </>
            )}
          </button>

          {trimmedValue && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                setUploadSuccess(null);
                setPreviewBroken(false);
                onChange('');
              }}
              disabled={disabled || isUploading}
              aria-label={`Quitar ${label.toLowerCase()}`}
              title="Quitar archivo"
              className="inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] text-gray-500 hover:border-[#FE007A] hover:text-[#FE007A] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {helperText && (
        <p className="text-[11px] text-gray-500 dark:text-gray-400">{helperText}</p>
      )}

      {isUploading && (
        <div className="space-y-1.5" role="status">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE6FB] dark:bg-[#232252]">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B]" />
          </div>
          <p className="text-xs font-semibold text-[#4705ED] dark:text-[#00E19B]">
            Subiendo archivo a Supabase Storage...
          </p>
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#FE007A]/35 bg-[#FE007A]/10 px-3 py-2 text-xs font-medium text-[#B80058] dark:text-[#FF9AC9]"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadSuccess && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-[#00E19B]/35 bg-[#00E19B]/10 px-3 py-2 text-xs font-medium text-[#0C8C63] dark:text-[#00E19B]"
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {/* Vista previa */}
      {resolvedPreviewUrl && (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-[#232252] bg-[#F5F4FB] dark:bg-[#0D0C22]">
          {accept === 'image' ? (
            previewBroken ? (
              <div className="flex items-center justify-center gap-2 py-6 px-4 text-xs text-gray-500 dark:text-gray-400">
                <ImageIcon className="w-4 h-4" aria-hidden="true" />
                <span>No se pudo cargar la vista previa de esta ruta.</span>
              </div>
            ) : (
              <img
                src={resolvedPreviewUrl}
                alt={`Vista previa de ${label}`}
                onError={() => setPreviewBroken(true)}
                className="max-h-44 w-full object-contain bg-[#151433]/5 dark:bg-black/30"
              />
            )
          ) : (
            <video
              src={resolvedPreviewUrl}
              controls
              muted
              playsInline
              preload="metadata"
              className="max-h-48 w-full bg-black object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
};
