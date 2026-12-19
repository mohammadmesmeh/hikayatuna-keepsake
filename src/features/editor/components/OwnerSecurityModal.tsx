'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2, ShieldCheck, X } from 'lucide-react';
import {
  deriveKeysFromPassword,
  encryptJsonPayload,
  generateDek,
  generateSaltBase64,
  wrapDek,
} from '@/lib/crypto/e2ee';
import type { WebsiteMedia, WebsiteTemplateData } from '@/features/template/types/template.types';

function PasswordField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        dir="ltr"
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-aged-gold/30 bg-espresso-brown py-2 pl-3 pr-10 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-2.5 flex items-center text-aged-gold/75 hover:text-aged-gold cursor-pointer"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

function stripMediaUrls(media: WebsiteMedia): WebsiteMedia {
  return {
    ...media,
    src: media.storagePath ?? (media.src.startsWith('/') ? media.src : ''),
  };
}

export function sanitizeTemplateDataForEncryption(data: WebsiteTemplateData): WebsiteTemplateData {
  return {
    ...data,
    sections: {
      ...data.sections,
      opening: {
        ...data.sections.opening,
        data: {
          ...data.sections.opening.data,
          leftFrame: stripMediaUrls(data.sections.opening.data.leftFrame),
          rightFrame: stripMediaUrls(data.sections.opening.data.rightFrame),
          centerFrame: stripMediaUrls(data.sections.opening.data.centerFrame),
        },
      },
      firstMonth: {
        ...data.sections.firstMonth,
        data: {
          ...data.sections.firstMonth.data,
          photo: stripMediaUrls(data.sections.firstMonth.data.photo),
        },
      },
      memories: {
        ...data.sections.memories,
        data: {
          ...data.sections.memories.data,
          items: data.sections.memories.data.items.map((item) => ({
            ...item,
            media: stripMediaUrls(item.media),
          })),
        },
      },
      tornNote: {
        ...data.sections.tornNote,
        data: {
          ...data.sections.tornNote.data,
          backdropPhoto: stripMediaUrls(data.sections.tornNote.data.backdropPhoto),
          tapedPhoto: stripMediaUrls(data.sections.tornNote.data.tapedPhoto),
        },
      },
      photoStrip: {
        ...data.sections.photoStrip,
        data: {
          ...data.sections.photoStrip.data,
          topFrame: stripMediaUrls(data.sections.photoStrip.data.topFrame),
          bottomFrame: stripMediaUrls(data.sections.photoStrip.data.bottomFrame),
        },
      },
      future: {
        ...data.sections.future,
        data: {
          ...data.sections.future.data,
          audio: {
            ...data.sections.future.data.audio,
            url: data.sections.future.data.audio.storagePath ?? '',
          },
        },
      },
    },
  };
}

interface OwnerSecurityModalProps {
  siteId?: string;
  e2eeEnabled: boolean;
  ownerPasswordConfigured: boolean;
  existingSalt: string | null;
  existingDek: CryptoKey | null;
  existingWrappedOwner: string | null;
  existingWrappedVisitor: string | null;
  websiteData: WebsiteTemplateData;
  onSuccess: (result: {
    dek: CryptoKey;
    kdfSalt: string;
    wrappedDekOwner: string;
    wrappedDekVisitor: string;
    e2eeEnabled: boolean;
    ownerPasswordConfigured: boolean;
  }) => void;
  onClose: () => void;
}

export function OwnerSecurityModal({
  siteId,
  e2eeEnabled,
  ownerPasswordConfigured,
  existingSalt,
  existingDek,
  existingWrappedOwner,
  existingWrappedVisitor,
  websiteData,
  onSuccess,
  onClose,
}: OwnerSecurityModalProps) {
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerConfirm, setOwnerConfirm] = useState('');
  const [visitorPassword, setVisitorPassword] = useState('');
  const [visitorConfirm, setVisitorConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isInitialSetup = !e2eeEnabled || !existingDek || !existingSalt;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    const trimmedOwner = ownerPassword.trim();
    const trimmedVisitor = visitorPassword.trim();

    if (isInitialSetup && (!trimmedOwner || !trimmedVisitor)) {
      setError('يرجى إدخال كلمة مرور التحرير وكلمة مرور الزوار معاً لتفعيل التشفير.');
      return;
    }

    if (!isInitialSetup && !trimmedOwner && !trimmedVisitor) {
      setError('أدخل كلمة مرور جديدة واحدة على الأقل للتحديث.');
      return;
    }

    if (trimmedOwner) {
      if (trimmedOwner.length < 6) {
        setError('كلمة مرور التحرير يجب أن تكون 6 أحرف على الأقل.');
        return;
      }
      if (trimmedOwner !== ownerConfirm.trim()) {
        setError('تأكيد كلمة مرور التحرير غير متطابق.');
        return;
      }
    }

    if (trimmedVisitor) {
      if (trimmedVisitor.length < 4) {
        setError('كلمة مرور الزوار يجب أن تكون 4 أحرف على الأقل.');
        return;
      }
      if (trimmedVisitor !== visitorConfirm.trim()) {
        setError('تأكيد كلمة مرور الزوار غير متطابق.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const kdfSalt = isInitialSetup ? generateSaltBase64() : existingSalt;
      const dek = isInitialSetup ? await generateDek() : existingDek;

      let wrappedDekOwner = existingWrappedOwner ?? '';
      let wrappedDekVisitor = existingWrappedVisitor ?? '';
      let ownerAuthKey: string | undefined;
      let visitorAuthKey: string | undefined;

      if (trimmedOwner) {
        const derivedOwner = await deriveKeysFromPassword(trimmedOwner, kdfSalt);
        ownerAuthKey = derivedOwner.authKey;
        wrappedDekOwner = await wrapDek(dek, derivedOwner.wrappingKey);
      }

      if (trimmedVisitor) {
        const derivedVisitor = await deriveKeysFromPassword(trimmedVisitor, kdfSalt);
        visitorAuthKey = derivedVisitor.authKey;
        wrappedDekVisitor = await wrapDek(dek, derivedVisitor.wrappingKey);
      }

      const encryptedPayload = isInitialSetup
        ? await encryptJsonPayload(dek, sanitizeTemplateDataForEncryption(websiteData))
        : undefined;

      const response = await fetch('/api/admin/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId,
          kdfSalt,
          wrappedDekOwner,
          wrappedDekVisitor,
          ownerAuthKey,
          visitorAuthKey,
          encryptedPayload,
        }),
      });

      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        setError(result.error || 'تعذر حفظ إعدادات الأمان والتشفير.');
        return;
      }

      onSuccess({
        dek,
        kdfSalt,
        wrappedDekOwner,
        wrappedDekVisitor,
        e2eeEnabled: true,
        ownerPasswordConfigured: true,
      });
    } catch {
      setError('حدث خطأ أثناء تشفير المفاتيح.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الأمان والتشفير"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-aged-gold/45 bg-warm-cocoa text-cream-text shadow-2xl">
        <div className="flex items-center justify-between border-b border-aged-gold/25 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-aged-gold" />
            <h3 className="font-arabic-modern text-base font-semibold">
              الأمان، التشفير، وكلمات المرور
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-aged-gold/30 p-1.5 text-soft-cream hover:bg-muted-burgundy"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-5 text-right">
          <div className="rounded-xl border border-aged-gold/30 bg-espresso-brown/70 p-3 text-xs leading-relaxed text-soft-cream/90">
            <p className="font-semibold text-aged-gold">
              {e2eeEnabled
                ? 'التشفير التام (AES-256-GCM) مفعّل'
                : 'تفعيل التشفير وتغيير كلمة المرور الأولية'}
            </p>
            <p className="mt-1">
              {ownerPasswordConfigured
                ? 'كلمة مرور التحرير مخصّصة ومشفّرة في قاعدة البيانات، ولا تعمل كلمة المرور الأولية بعد الآن.'
                : 'أنت تستخدم كلمة المرور الأولية الآن. عيّن كلمة مرور تحرير خاصة بك ليتم إغلاق الوصول الأولي تماماً.'}
            </p>
            <p className="mt-1 text-rose-200/90">
              تنبيه مهم: عند تفعيل التشفير، إذا نُسيت كلمتا المرور معاً لا يمكن استرجاع المحتوى.
            </p>
          </div>

          <div className="space-y-2.5 rounded-xl border border-aged-gold/25 bg-espresso-brown/45 p-3.5">
            <span className="block font-arabic-modern text-xs font-semibold text-aged-gold">
              1. كلمة مرور التحرير الخاصة بك (المالك)
            </span>
            <PasswordField
              value={ownerPassword}
              onChange={setOwnerPassword}
              placeholder={
                isInitialSetup
                  ? 'كلمة مرور التحرير الجديدة (6 أحرف+)'
                  : 'اتركه فارغاً للإبقاء على الحالية'
              }
            />
            <PasswordField
              value={ownerConfirm}
              onChange={setOwnerConfirm}
              placeholder="تأكيد كلمة مرور التحرير"
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-aged-gold/25 bg-espresso-brown/45 p-3.5">
            <span className="block font-arabic-modern text-xs font-semibold text-aged-gold">
              2. كلمة مرور الزوار (للمهدى إليه — عرض فقط بدون تعديل)
            </span>
            <PasswordField
              value={visitorPassword}
              onChange={setVisitorPassword}
              placeholder={
                isInitialSetup
                  ? 'كلمة مرور الزوار (4 أحرف+)'
                  : 'اتركه فارغاً للإبقاء على الحالية'
              }
            />
            <PasswordField
              value={visitorConfirm}
              onChange={setVisitorConfirm}
              placeholder="تأكيد كلمة مرور الزوار"
            />
          </div>

          {error && (
            <p className="font-arabic-modern text-xs text-rose-300" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-aged-gold/35 px-4 py-1.5 font-arabic-modern text-xs text-soft-cream"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-aged-gold px-5 py-1.5 font-arabic-modern text-xs font-semibold text-espresso-brown transition hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {isInitialSetup ? 'تفعيل التشفير وحفظ كلمات المرور' : 'تحديث كلمات المرور'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
