'use client';

import { Eye, Loader2, Lock, Pencil, Save, Settings, ShieldCheck } from 'lucide-react';

interface OwnerEditBarProps {
  editMode: boolean;
  previewAsVisitor: boolean;
  isSaving: boolean;
  isLoggingOut: boolean;
  e2eeEnabled: boolean;
  ownerPasswordConfigured: boolean;
  saveStatus: { type: 'success' | 'error'; message: string } | null;
  onToggleEditMode: () => void;
  onTogglePreview: () => void;
  onOpenSettings: () => void;
  onOpenSecurity: () => void;
  onSave: () => void;
  onLogout: () => void;
}

export function OwnerEditBar({
  editMode,
  previewAsVisitor,
  isSaving,
  isLoggingOut,
  e2eeEnabled,
  ownerPasswordConfigured,
  saveStatus,
  onToggleEditMode,
  onTogglePreview,
  onOpenSettings,
  onOpenSecurity,
  onSave,
  onLogout,
}: OwnerEditBarProps) {
  return (
    <div
      className="fixed bottom-5 right-5 z-[110] flex flex-col items-end gap-2"
      data-testid="owner-edit-bar"
    >
      {(!ownerPasswordConfigured || !e2eeEnabled) && (
        <button
          type="button"
          onClick={onOpenSecurity}
          className="inline-flex items-center gap-2 rounded-xl border border-aged-gold/60 bg-muted-burgundy/95 px-3.5 py-2 font-arabic-modern text-xs text-cream-text shadow-xl backdrop-blur-md transition hover:bg-muted-burgundy"
        >
          <ShieldCheck className="h-4 w-4 text-aged-gold shrink-0" />
          <span>
            {!ownerPasswordConfigured
              ? 'أنت تستخدم كلمة المرور الأولية — اضغط لتعيين كلمتك الخاصة وتفعيل التشفير'
              : 'التشفير غير مفعّل بعد — اضغط لتفعيل التشفير'}
          </span>
        </button>
      )}

      {saveStatus && (
        <div
          role="status"
          className={`rounded-xl border px-3.5 py-2 font-arabic-modern text-xs shadow-lg backdrop-blur-md ${
            saveStatus.type === 'success'
              ? 'border-aged-gold/50 bg-espresso-brown/95 text-aged-gold'
              : 'border-rose-400/50 bg-espresso-brown/95 text-rose-200'
          }`}
        >
          {saveStatus.message}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-full border border-aged-gold/40 bg-espresso-brown/95 px-3 py-2 text-cream-text shadow-2xl backdrop-blur-md">
        <button
          type="button"
          onClick={onToggleEditMode}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-arabic-modern text-xs transition ${
            editMode && !previewAsVisitor
              ? 'bg-aged-gold font-semibold text-espresso-brown'
              : 'border border-aged-gold/35 text-cream-text hover:bg-muted-burgundy/60'
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{editMode ? 'وضع التحرير: مفعّل' : 'تفعيل وضع التحرير'}</span>
        </button>

        {editMode && (
          <>
            <button
              type="button"
              onClick={onTogglePreview}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-arabic-modern text-xs transition ${
                previewAsVisitor
                  ? 'border-aged-gold bg-muted-burgundy text-cream-text'
                  : 'border-aged-gold/30 text-soft-cream hover:text-cream-text'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{previewAsVisitor ? 'إنهاء المعاينة' : 'معاينة كزائر'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-full border border-aged-gold/30 px-3 py-1.5 font-arabic-modern text-xs text-soft-cream transition hover:text-cream-text"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>الإعدادات</span>
            </button>

            <button
              type="button"
              onClick={onOpenSecurity}
              className="inline-flex items-center gap-1.5 rounded-full border border-aged-gold/40 px-3 py-1.5 font-arabic-modern text-xs text-aged-gold transition hover:bg-muted-burgundy/50"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>الأمان والتشفير</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={onSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-muted-burgundy px-3.5 py-1.5 font-arabic-modern text-xs font-semibold text-cream-text transition hover:bg-aged-gold hover:text-espresso-brown disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{isSaving ? 'جاري الحفظ...' : 'حفظ في Supabase'}</span>
            </button>
          </>
        )}

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={onLogout}
          aria-label="قفل الموقع وتسجيل الخروج"
          className="inline-flex items-center gap-1 rounded-full border border-aged-gold/30 px-2.5 py-1.5 font-arabic-modern text-xs text-aged-gold/90 transition hover:text-cream-text disabled:opacity-50"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>قفل</span>
        </button>
      </div>
    </div>
  );
}
