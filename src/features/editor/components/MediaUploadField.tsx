'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, Mic, RefreshCw, Trash2 } from 'lucide-react';
import { encryptBinaryFile } from '@/lib/crypto/e2ee';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/aac',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/webm',
]);

function normalizeAudioMimeType(mime: string): string {
  switch (mime.toLowerCase()) {
    case 'audio/mp3':
      return 'audio/mpeg';
    case 'audio/x-m4a':
    case 'audio/m4a':
      return 'audio/mp4';
    case 'audio/x-wav':
    case 'audio/wave':
      return 'audio/wav';
    default:
      return mime;
  }
}
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

const MAX_IMAGE_DIMENSION = 1600;
const WEBP_QUALITY = 0.82;

async function compressImageToWebP(file: File): Promise<File> {
  if (typeof document === 'undefined') return file;
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY),
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface UploadedMediaResult {
  path: string;
  signedUrl: string;
  mimeType: string;
  fileSizeBytes: number;
}

interface MediaUploadFieldProps {
  siteId?: string;
  bucket: 'memories' | 'audio';
  label: string;
  currentUrl?: string;
  currentPath?: string;
  dek?: CryptoKey | null;
  onUploaded: (result: UploadedMediaResult) => void;
  onRemoved: () => void;
}

export function MediaUploadField({
  siteId,
  bucket,
  label,
  currentUrl,
  currentPath,
  dek = null,
  onUploaded,
  onRemoved,
}: MediaUploadFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(currentUrl ?? '');
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPreviewUrl(currentUrl ?? '');
  }, [currentUrl]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);

    const allowed = bucket === 'memories' ? ALLOWED_IMAGE_TYPES : ALLOWED_AUDIO_TYPES;
    const maxBytes = bucket === 'memories' ? MAX_IMAGE_BYTES : MAX_AUDIO_BYTES;

    if (!allowed.has(file.type)) {
      setError(
        bucket === 'memories'
          ? 'الصيغة غير مدعومة. اختاري JPG أو PNG أو WebP.'
          : 'الصيغة غير مدعومة. اختاري MP3 أو M4A أو OGG أو WAV أو WebM.',
      );
      return;
    }

    if (file.size <= 0 || file.size > maxBytes) {
      setError(
        bucket === 'memories'
          ? 'حجم الصورة يتجاوز الحد الأقصى (10 MB).'
          : 'حجم الملف الصوتي يتجاوز الحد الأقصى (25 MB).',
      );
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsUploading(true);
    setProgress(0);

    const processedFile = bucket === 'memories' ? await compressImageToWebP(file) : file;
    const canonicalMimeType =
      bucket === 'audio' ? normalizeAudioMimeType(processedFile.type) : processedFile.type;
    const fileToEncrypt =
      bucket === 'audio' && canonicalMimeType !== processedFile.type
        ? new File([processedFile], processedFile.name, { type: canonicalMimeType })
        : processedFile;
    const payloadFile = dek ? await encryptBinaryFile(dek, fileToEncrypt) : fileToEncrypt;

    const formData = new FormData();
    if (siteId) {
      formData.append('siteId', siteId);
    }
    formData.append('bucket', bucket);
    formData.append('file', payloadFile);
    if (currentPath) {
      formData.append('oldPath', currentPath);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      setIsUploading(false);

      try {
        const res = JSON.parse(xhr.responseText) as Partial<UploadedMediaResult> & {
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && res.path && res.signedUrl) {
          const displayUrl = dek ? objectUrl : res.signedUrl;
          if (!dek) {
            URL.revokeObjectURL(objectUrl);
          }
          setPreviewUrl(displayUrl);
          setProgress(100);
          onUploaded({
            path: res.path,
            signedUrl: displayUrl,
            mimeType: canonicalMimeType,
            fileSizeBytes: processedFile.size,
          });
        } else {
          URL.revokeObjectURL(objectUrl);
          setPreviewUrl(currentUrl ?? '');
          setError(res.error || 'فشل رفع الملف.');
        }
      } catch {
        URL.revokeObjectURL(objectUrl);
        setPreviewUrl(currentUrl ?? '');
        setError('استجابة غير متوقعة من الخادم.');
      }
    };

    xhr.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setIsUploading(false);
      setPreviewUrl(currentUrl ?? '');
      setError('تعذر الاتصال بالخادم أثناء الرفع.');
    };

    xhr.send(formData);
  };

  const handleRemove = async () => {
    setError(null);
    if (currentPath) {
      setIsDeleting(true);
      try {
        await fetch('/api/admin/delete-media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId, bucket, path: currentPath }),
        });
      } catch {
        // Ignore cleanup failure; still clear reference in draft
      } finally {
        setIsDeleting(false);
      }
    }
    setPreviewUrl('');
    setProgress(0);
    onRemoved();
  };

  const hasMedia = Boolean(previewUrl);

  return (
    <div className="rounded-xl border border-aged-gold/30 bg-espresso-brown/70 p-3 text-right">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-arabic-modern text-xs font-medium text-cream-text">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isUploading || isDeleting}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-full border border-aged-gold/45 bg-muted-burgundy/60 px-2.5 py-1 font-arabic-modern text-[11px] text-cream-text transition hover:bg-muted-burgundy disabled:opacity-50"
          >
            {hasMedia ? <RefreshCw className="h-3 w-3" /> : bucket === 'memories' ? <ImagePlus className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
            <span>{hasMedia ? 'استبدال' : '+ إضافة'}</span>
          </button>

          {hasMedia && (
            <button
              type="button"
              disabled={isUploading || isDeleting}
              onClick={handleRemove}
              className="inline-flex items-center gap-1 rounded-full border border-aged-gold/30 bg-espresso-brown px-2 py-1 font-arabic-modern text-[11px] text-soft-cream/80 transition hover:text-cream-text disabled:opacity-50"
              aria-label={`حذف ${label}`}
            >
              {isDeleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={
          bucket === 'memories'
            ? 'image/jpeg,image/png,image/webp'
            : 'audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav,audio/x-wav,audio/webm,.mp3,.m4a,.wav,.ogg,.webm,.aac'
        }
        onChange={handleFileSelect}
        className="sr-only"
      />

      {bucket === 'memories' && previewUrl && (
        <div className="mt-2 overflow-hidden rounded-lg border border-aged-gold/20 bg-black/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={label}
            className="h-32 w-full object-cover"
          />
        </div>
      )}

      {bucket === 'audio' && previewUrl && (
        <audio controls src={previewUrl} className="mt-2 w-full" />
      )}

      {isUploading && (
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between font-arabic-modern text-[11px] text-aged-gold">
            <span>جاري الرفع...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-espresso-brown">
            <div
              className="h-full bg-aged-gold transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 font-arabic-modern text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
