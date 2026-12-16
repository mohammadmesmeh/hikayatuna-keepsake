'use client';

import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import type {
  MemoryItem,
  SectionKey,
  WebsiteMedia,
  WebsiteTemplateData,
} from '@/features/template/types/template.types';
import { MediaUploadField, type UploadedMediaResult } from './MediaUploadField';

export type EditableTarget = SectionKey | 'settings';

export const SECTION_LABELS: Record<SectionKey, string> = {
  opening: 'الافتتاحية',
  counter: 'عداد البداية',
  firstMonth: 'أول شهر',
  memories: 'معرض الذكريات',
  tornNote: 'الورقة الممزقة',
  envelope: 'الرسالة والمغلف',
  photoStrip: 'شريط الصور',
  future: 'الرسالة الصوتية والختام',
};

interface SectionInlineEditorProps {
  siteId?: string;
  target: EditableTarget;
  data: WebsiteTemplateData;
  dek?: CryptoKey | null;
  newVisitorPassword: string;
  onNewVisitorPasswordChange: (value: string) => void;
  onChange: (next: WebsiteTemplateData) => void;
  onClose: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function DateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  return (
    <label className="block text-right">
      <span className="mb-1 block font-arabic-modern text-xs text-soft-cream/85">{label}</span>
      <input
        dir="ltr"
        type="datetime-local"
        value={toDatetimeLocalValue(value)}
        onChange={(e) => {
          if (!e.target.value) return;
          const parsed = new Date(e.target.value);
          if (!Number.isNaN(parsed.getTime())) {
            onChange(parsed.toISOString());
          }
        }}
        className="w-full rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  dir = 'rtl',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <label className="block text-right">
      <span className="mb-1 block font-arabic-modern text-xs text-soft-cream/85">{label}</span>
      {multiline ? (
        <textarea
          dir={dir}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
        />
      ) : (
        <input
          dir={dir}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
        />
      )}
    </label>
  );
}

function applyMediaUpload(media: WebsiteMedia, result: UploadedMediaResult): WebsiteMedia {
  return {
    ...media,
    src: result.signedUrl,
    storagePath: result.path,
  };
}

function clearMedia(media: WebsiteMedia): WebsiteMedia {
  return {
    ...media,
    src: '',
    storagePath: undefined,
  };
}

export function SectionInlineEditor({
  siteId,
  target,
  data,
  dek = null,
  newVisitorPassword,
  onNewVisitorPasswordChange,
  onChange,
  onClose,
}: SectionInlineEditorProps) {
  const title = target === 'settings' ? 'إعدادات الموقع والتاريخ' : `تعديل: ${SECTION_LABELS[target]}`;

  const updateOpening = (patch: Partial<WebsiteTemplateData['sections']['opening']['data']>) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        opening: { ...data.sections.opening, data: { ...data.sections.opening.data, ...patch } },
      },
    });

  const updateCounter = (patch: Partial<WebsiteTemplateData['sections']['counter']['data']>) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        counter: { ...data.sections.counter, data: { ...data.sections.counter.data, ...patch } },
      },
    });

  const updateFirstMonth = (
    patch: Partial<WebsiteTemplateData['sections']['firstMonth']['data']>,
  ) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        firstMonth: {
          ...data.sections.firstMonth,
          data: { ...data.sections.firstMonth.data, ...patch },
        },
      },
    });

  const updateMemoriesData = (
    patch: Partial<WebsiteTemplateData['sections']['memories']['data']>,
  ) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        memories: {
          ...data.sections.memories,
          data: { ...data.sections.memories.data, ...patch },
        },
      },
    });

  const updateTornNote = (patch: Partial<WebsiteTemplateData['sections']['tornNote']['data']>) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        tornNote: {
          ...data.sections.tornNote,
          data: { ...data.sections.tornNote.data, ...patch },
        },
      },
    });

  const updateEnvelope = (patch: Partial<WebsiteTemplateData['sections']['envelope']['data']>) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        envelope: {
          ...data.sections.envelope,
          data: { ...data.sections.envelope.data, ...patch },
        },
      },
    });

  const updatePhotoStrip = (
    patch: Partial<WebsiteTemplateData['sections']['photoStrip']['data']>,
  ) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        photoStrip: {
          ...data.sections.photoStrip,
          data: { ...data.sections.photoStrip.data, ...patch },
        },
      },
    });

  const updateFuture = (patch: Partial<WebsiteTemplateData['sections']['future']['data']>) =>
    onChange({
      ...data,
      sections: {
        ...data.sections,
        future: { ...data.sections.future, data: { ...data.sections.future.data, ...patch } },
      },
    });

  const memories = data.sections.memories.data.items;

  const moveMemory = (index: number, delta: -1 | 1) => {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= memories.length) return;
    const next = [...memories];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(nextIndex, 0, item);
    updateMemoriesData({ items: next });
  };

  const addMemory = () => {
    const nextNum = String(memories.length + 1).padStart(2, '0');
    const newItem: MemoryItem = {
      id: `draft-memory-${Date.now()}`,
      number: nextNum,
      title: 'ذكرى جديدة',
      date: '',
      note: '',
      romanticMessage: '',
      isPublished: true,
      media: {
        id: `memory-media-${Date.now()}`,
        src: '',
        alt: 'ذكرى جديدة',
        fallbackLabel: 'ذكرى جديدة',
      },
    };
    updateMemoriesData({ items: [...memories, newItem] });
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-aged-gold/40 bg-warm-cocoa text-cream-text shadow-2xl">
        <div className="flex items-center justify-between border-b border-aged-gold/25 px-5 py-3.5">
          <h3 className="font-arabic-modern text-base font-semibold text-cream-text">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-aged-gold/30 p-1.5 text-soft-cream transition hover:bg-muted-burgundy"
            aria-label="إغلاق نافذة التعديل"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {target === 'settings' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="اسم الزوج (عربي)"
                  value={data.couple.groomNameAr}
                  onChange={(v) => onChange({ ...data, couple: { ...data.couple, groomNameAr: v } })}
                />
                <TextField
                  label="اسم الزوجة (عربي)"
                  value={data.couple.brideNameAr}
                  onChange={(v) => onChange({ ...data, couple: { ...data.couple, brideNameAr: v } })}
                />
                <TextField
                  label="اسم الزوج (إنجليزي)"
                  dir="ltr"
                  value={data.couple.groomNameEn}
                  onChange={(v) => onChange({ ...data, couple: { ...data.couple, groomNameEn: v } })}
                />
                <TextField
                  label="اسم الزوجة (إنجليزي)"
                  dir="ltr"
                  value={data.couple.brideNameEn}
                  onChange={(v) => onChange({ ...data, couple: { ...data.couple, brideNameEn: v } })}
                />
              </div>
              <DateTimeField
                label="تاريخ ووقت بداية الحكاية"
                value={data.couple.storyStartDate}
                onChange={(v) =>
                  onChange({ ...data, couple: { ...data.couple, storyStartDate: v } })
                }
              />

              <label className="block text-right">
                <span className="mb-1 block font-arabic-modern text-xs text-soft-cream/85">
                  تغيير كلمة مرور الزوار (اتركه فارغاً للإبقاء على الحالية)
                </span>
                <input
                  dir="ltr"
                  type="password"
                  value={newVisitorPassword}
                  onChange={(e) => onNewVisitorPasswordChange(e.target.value)}
                  placeholder="كلمة مرور جديدة للزوار..."
                  className="w-full rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
                />
              </label>

              <TextField
                label="عنوان الموقع (Tab Title)"
                value={data.metadata.title}
                onChange={(v) =>
                  onChange({ ...data, metadata: { ...data.metadata, title: v } })
                }
              />

              <div className="space-y-3 rounded-xl border border-aged-gold/25 bg-espresso-brown/45 p-3.5">
                <span className="block font-arabic-modern text-xs font-semibold text-aged-gold">
                  الشاشة الأولى (بتحبيني؟)
                </span>
                <TextField
                  label="السؤال"
                  value={data.loveGate.question}
                  onChange={(v) =>
                    onChange({ ...data, loveGate: { ...data.loveGate, question: v } })
                  }
                />
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <TextField
                    label="نص زر الموافقة"
                    value={data.loveGate.acceptLabel}
                    onChange={(v) =>
                      onChange({ ...data, loveGate: { ...data.loveGate, acceptLabel: v } })
                    }
                  />
                  <TextField
                    label="نص زر الرفض"
                    value={data.loveGate.declineLabel}
                    onChange={(v) =>
                      onChange({ ...data, loveGate: { ...data.loveGate, declineLabel: v } })
                    }
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-aged-gold/25 bg-espresso-brown/45 p-3.5">
                <span className="block font-arabic-modern text-xs font-semibold text-aged-gold">
                  نصوص شاشة كلمة المرور
                </span>
                <TextField
                  label="العنوان فوق كلمة المرور"
                  value={data.passwordGate.title}
                  onChange={(v) =>
                    onChange({ ...data, passwordGate: { ...data.passwordGate, title: v } })
                  }
                />
                <TextField
                  label="النص التوضيحي تحت العنوان"
                  multiline
                  value={data.passwordGate.subtitle}
                  onChange={(v) =>
                    onChange({ ...data, passwordGate: { ...data.passwordGate, subtitle: v } })
                  }
                />
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <TextField
                    label="نص خانة الإدخال"
                    value={data.passwordGate.placeholder}
                    onChange={(v) =>
                      onChange({
                        ...data,
                        passwordGate: { ...data.passwordGate, placeholder: v },
                      })
                    }
                  />
                  <TextField
                    label="نص زر الدخول"
                    value={data.passwordGate.submitLabel}
                    onChange={(v) =>
                      onChange({
                        ...data,
                        passwordGate: { ...data.passwordGate, submitLabel: v },
                      })
                    }
                  />
                </div>
                <TextField
                  label="رسالة الخطأ عند كلمة مرور خاطئة"
                  value={data.passwordGate.errorMessage}
                  onChange={(v) =>
                    onChange({
                      ...data,
                      passwordGate: { ...data.passwordGate, errorMessage: v },
                    })
                  }
                />
              </div>

              <div className="space-y-3 rounded-xl border border-aged-gold/25 bg-espresso-brown/45 p-3.5">
                <span className="block font-arabic-modern text-xs font-semibold text-aged-gold">
                  شاشة المقدمة الترحيبية (بعد كلمة المرور)
                </span>
                <TextField
                  label="عنوان شاشة الترحيب"
                  value={data.romanticIntro.title}
                  onChange={(v) =>
                    onChange({ ...data, romanticIntro: { ...data.romanticIntro, title: v } })
                  }
                />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-arabic-modern text-xs text-soft-cream/85">
                      فقرات المقدمة
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          romanticIntro: {
                            ...data.romanticIntro,
                            paragraphs: [...data.romanticIntro.paragraphs, ''],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-aged-gold/40 px-2.5 py-1 font-arabic-modern text-[11px] text-aged-gold hover:bg-muted-burgundy/40"
                    >
                      <Plus className="h-3 w-3" />
                      <span>إضافة فقرة</span>
                    </button>
                  </div>
                  {data.romanticIntro.paragraphs.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <textarea
                        dir="rtl"
                        rows={2}
                        value={p}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            romanticIntro: {
                              ...data.romanticIntro,
                              paragraphs: data.romanticIntro.paragraphs.map((item, i) =>
                                i === idx ? e.target.value : item,
                              ),
                            },
                          })
                        }
                        className="flex-1 rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
                      />
                      {data.romanticIntro.paragraphs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              romanticIntro: {
                                ...data.romanticIntro,
                                paragraphs: data.romanticIntro.paragraphs.filter(
                                  (_, i) => i !== idx,
                                ),
                              },
                            })
                          }
                          className="mt-2 rounded-full border border-aged-gold/30 p-1.5 text-rose-300"
                          aria-label="حذف الفقرة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <TextField
                  label="نص زر الدخول للموقع"
                  value={data.romanticIntro.ctaLabel}
                  onChange={(v) =>
                    onChange({ ...data, romanticIntro: { ...data.romanticIntro, ctaLabel: v } })
                  }
                />
              </div>
            </>
          )}

          {target === 'opening' && (
            <>
              <TextField
                label="النص العلوي الصغير"
                dir="ltr"
                value={data.sections.opening.data.eyebrow}
                onChange={(v) => updateOpening({ eyebrow: v })}
              />
              <TextField
                label="العنوان الرئيسي"
                value={data.sections.opening.data.title}
                onChange={(v) => updateOpening({ title: v })}
              />
              <TextField
                label="النص التوضيحي"
                multiline
                value={data.sections.opening.data.subtitle}
                onChange={(v) => updateOpening({ subtitle: v })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="صورة اليسار"
                  currentUrl={data.sections.opening.data.leftFrame.src}
                  currentPath={data.sections.opening.data.leftFrame.storagePath}
                  onUploaded={(res) =>
                    updateOpening({
                      leftFrame: applyMediaUpload(data.sections.opening.data.leftFrame, res),
                    })
                  }
                  onRemoved={() =>
                    updateOpening({ leftFrame: clearMedia(data.sections.opening.data.leftFrame) })
                  }
                />
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="الصورة الوسطى"
                  currentUrl={data.sections.opening.data.centerFrame.src}
                  currentPath={data.sections.opening.data.centerFrame.storagePath}
                  onUploaded={(res) =>
                    updateOpening({
                      centerFrame: applyMediaUpload(data.sections.opening.data.centerFrame, res),
                    })
                  }
                  onRemoved={() =>
                    updateOpening({
                      centerFrame: clearMedia(data.sections.opening.data.centerFrame),
                    })
                  }
                />
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="صورة اليمين"
                  currentUrl={data.sections.opening.data.rightFrame.src}
                  currentPath={data.sections.opening.data.rightFrame.storagePath}
                  onUploaded={(res) =>
                    updateOpening({
                      rightFrame: applyMediaUpload(data.sections.opening.data.rightFrame, res),
                    })
                  }
                  onRemoved={() =>
                    updateOpening({ rightFrame: clearMedia(data.sections.opening.data.rightFrame) })
                  }
                />
              </div>
            </>
          )}

          {target === 'counter' && (
            <>
              <DateTimeField
                label="تاريخ ووقت بداية الحكاية"
                value={data.couple.storyStartDate}
                onChange={(v) =>
                  onChange({ ...data, couple: { ...data.couple, storyStartDate: v } })
                }
              />
              <TextField
                label="عنوان العداد"
                value={data.sections.counter.data.title}
                onChange={(v) => updateCounter({ title: v })}
              />
              <TextField
                label="تسمية منذ"
                dir="ltr"
                value={data.sections.counter.data.sinceLabel}
                onChange={(v) => updateCounter({ sinceLabel: v })}
              />
              <TextField
                label="العبارة تحت العداد"
                value={data.sections.counter.data.subtitle}
                onChange={(v) => updateCounter({ subtitle: v })}
              />
            </>
          )}

          {target === 'firstMonth' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="التاريخ"
                  dir="ltr"
                  value={data.sections.firstMonth.data.dateLabel}
                  onChange={(v) => updateFirstMonth({ dateLabel: v })}
                />
                <TextField
                  label="نص الخط اليدوي"
                  dir="ltr"
                  value={data.sections.firstMonth.data.scriptOverlay}
                  onChange={(v) => updateFirstMonth({ scriptOverlay: v })}
                />
              </div>
              <TextField
                label="الملاحظة"
                multiline
                value={data.sections.firstMonth.data.note}
                onChange={(v) => updateFirstMonth({ note: v })}
              />
              <MediaUploadField
                siteId={siteId}
                dek={dek}
                bucket="memories"
                label="صورة أول شهر"
                currentUrl={data.sections.firstMonth.data.photo.src}
                currentPath={data.sections.firstMonth.data.photo.storagePath}
                onUploaded={(res) =>
                  updateFirstMonth({
                    photo: applyMediaUpload(data.sections.firstMonth.data.photo, res),
                  })
                }
                onRemoved={() =>
                  updateFirstMonth({ photo: clearMedia(data.sections.firstMonth.data.photo) })
                }
              />
            </>
          )}

          {target === 'memories' && (
            <>
              <TextField
                label="عنوان المعرض"
                value={data.sections.memories.data.title}
                onChange={(v) => updateMemoriesData({ title: v })}
              />
              <TextField
                label="وصف المعرض"
                multiline
                value={data.sections.memories.data.subtitle}
                onChange={(v) => updateMemoriesData({ subtitle: v })}
              />

              <div className="flex items-center justify-between pt-2">
                <span className="font-arabic-modern text-sm font-semibold text-aged-gold">
                  الذكريات ({memories.length})
                </span>
                <button
                  type="button"
                  onClick={addMemory}
                  className="inline-flex items-center gap-1.5 rounded-full border border-aged-gold/50 bg-muted-burgundy px-3 py-1.5 font-arabic-modern text-xs text-cream-text transition hover:bg-aged-gold hover:text-espresso-brown"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>إضافة ذكرى جديدة</span>
                </button>
              </div>

              <div className="space-y-4">
                {memories.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded-xl border border-aged-gold/25 bg-espresso-brown/50 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-arabic-modern text-xs font-semibold text-aged-gold">
                        ذكرى #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveMemory(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-full border border-aged-gold/30 p-1 text-soft-cream disabled:opacity-30"
                          aria-label="تحريك للأعلى"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMemory(idx, 1)}
                          disabled={idx === memories.length - 1}
                          className="rounded-full border border-aged-gold/30 p-1 text-soft-cream disabled:opacity-30"
                          aria-label="تحريك للأسفل"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateMemoriesData({
                              items: memories.filter((m) => m.id !== item.id),
                            })
                          }
                          className="rounded-full border border-aged-gold/30 p-1 text-rose-300 hover:bg-muted-burgundy/40"
                          aria-label="حذف الذكرى"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <TextField
                        label="العنوان"
                        value={item.title ?? ''}
                        onChange={(v) =>
                          updateMemoriesData({
                            items: memories.map((m) => (m.id === item.id ? { ...m, title: v } : m)),
                          })
                        }
                      />
                      <TextField
                        label="التاريخ"
                        value={item.date ?? ''}
                        onChange={(v) =>
                          updateMemoriesData({
                            items: memories.map((m) => (m.id === item.id ? { ...m, date: v } : m)),
                          })
                        }
                      />
                    </div>

                    <TextField
                      label="الوصف / الملاحظة"
                      multiline
                      value={item.note ?? ''}
                      onChange={(v) =>
                        updateMemoriesData({
                          items: memories.map((m) => (m.id === item.id ? { ...m, note: v } : m)),
                        })
                      }
                    />

                    <TextField
                      label="رسالة قصيرة"
                      value={item.romanticMessage ?? ''}
                      onChange={(v) =>
                        updateMemoriesData({
                          items: memories.map((m) =>
                            m.id === item.id ? { ...m, romanticMessage: v } : m,
                          ),
                        })
                      }
                    />

                    <MediaUploadField
                      siteId={siteId}
                      dek={dek}
                      bucket="memories"
                      label="صورة الذكرى"
                      currentUrl={item.media.src}
                      currentPath={item.media.storagePath}
                      onUploaded={(res) =>
                        updateMemoriesData({
                          items: memories.map((m) =>
                            m.id === item.id
                              ? { ...m, media: applyMediaUpload(m.media, res) }
                              : m,
                          ),
                        })
                      }
                      onRemoved={() =>
                        updateMemoriesData({
                          items: memories.map((m) =>
                            m.id === item.id ? { ...m, media: clearMedia(m.media) } : m,
                          ),
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {target === 'tornNote' && (
            <>
              <TextField
                label="الاقتباس"
                multiline
                value={data.sections.tornNote.data.quote}
                onChange={(v) => updateTornNote({ quote: v })}
              />
              <TextField
                label="التوقيع"
                value={data.sections.tornNote.data.author}
                onChange={(v) => updateTornNote({ author: v })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="الصورة المثبتة"
                  currentUrl={data.sections.tornNote.data.tapedPhoto.src}
                  currentPath={data.sections.tornNote.data.tapedPhoto.storagePath}
                  onUploaded={(res) =>
                    updateTornNote({
                      tapedPhoto: applyMediaUpload(data.sections.tornNote.data.tapedPhoto, res),
                    })
                  }
                  onRemoved={() =>
                    updateTornNote({
                      tapedPhoto: clearMedia(data.sections.tornNote.data.tapedPhoto),
                    })
                  }
                />
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="صورة الخلفية"
                  currentUrl={data.sections.tornNote.data.backdropPhoto.src}
                  currentPath={data.sections.tornNote.data.backdropPhoto.storagePath}
                  onUploaded={(res) =>
                    updateTornNote({
                      backdropPhoto: applyMediaUpload(
                        data.sections.tornNote.data.backdropPhoto,
                        res,
                      ),
                    })
                  }
                  onRemoved={() =>
                    updateTornNote({
                      backdropPhoto: clearMedia(data.sections.tornNote.data.backdropPhoto),
                    })
                  }
                />
              </div>
            </>
          )}

          {target === 'envelope' && (
            <>
              <TextField
                label="عنوان القسم"
                value={data.sections.envelope.data.title}
                onChange={(v) => updateEnvelope({ title: v })}
              />
              <TextField
                label="النص التوضيحي أسفل العنوان"
                value={data.sections.envelope.data.subtitle}
                onChange={(v) => updateEnvelope({ subtitle: v })}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <TextField
                  label="بادئة الختم (من)"
                  value={data.sections.envelope.data.sealFromLabel}
                  onChange={(v) => updateEnvelope({ sealFromLabel: v })}
                />
                <TextField
                  label="التحية في أعلى الرسالة"
                  value={data.sections.envelope.data.greeting}
                  onChange={(v) => updateEnvelope({ greeting: v })}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-arabic-modern text-xs text-soft-cream/85">فقرات الرسالة</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateEnvelope({
                        paragraphs: [...data.sections.envelope.data.paragraphs, ''],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-aged-gold/40 px-2.5 py-1 font-arabic-modern text-[11px] text-aged-gold hover:bg-muted-burgundy/40"
                  >
                    <Plus className="h-3 w-3" />
                    <span>إضافة فقرة</span>
                  </button>
                </div>
                {data.sections.envelope.data.paragraphs.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <textarea
                      dir="rtl"
                      rows={2}
                      value={p}
                      onChange={(e) =>
                        updateEnvelope({
                          paragraphs: data.sections.envelope.data.paragraphs.map((item, i) =>
                            i === idx ? e.target.value : item,
                          ),
                        })
                      }
                      className="flex-1 rounded-xl border border-aged-gold/30 bg-espresso-brown px-3 py-2 font-arabic-modern text-sm text-cream-text focus:border-aged-gold focus:outline-none"
                    />
                    {data.sections.envelope.data.paragraphs.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateEnvelope({
                            paragraphs: data.sections.envelope.data.paragraphs.filter(
                              (_, i) => i !== idx,
                            ),
                          })
                        }
                        className="mt-2 rounded-full border border-aged-gold/30 p-1.5 text-rose-300"
                        aria-label="حذف الفقرة"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {target === 'photoStrip' && (
            <>
              <TextField
                label="العبارة"
                multiline
                value={data.sections.photoStrip.data.quote}
                onChange={(v) => updatePhotoStrip({ quote: v })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="الصورة العلوية"
                  currentUrl={data.sections.photoStrip.data.topFrame.src}
                  currentPath={data.sections.photoStrip.data.topFrame.storagePath}
                  onUploaded={(res) =>
                    updatePhotoStrip({
                      topFrame: applyMediaUpload(data.sections.photoStrip.data.topFrame, res),
                    })
                  }
                  onRemoved={() =>
                    updatePhotoStrip({
                      topFrame: clearMedia(data.sections.photoStrip.data.topFrame),
                    })
                  }
                />
                <MediaUploadField
                  siteId={siteId}
                  dek={dek}
                  bucket="memories"
                  label="الصورة السفلية"
                  currentUrl={data.sections.photoStrip.data.bottomFrame.src}
                  currentPath={data.sections.photoStrip.data.bottomFrame.storagePath}
                  onUploaded={(res) =>
                    updatePhotoStrip({
                      bottomFrame: applyMediaUpload(data.sections.photoStrip.data.bottomFrame, res),
                    })
                  }
                  onRemoved={() =>
                    updatePhotoStrip({
                      bottomFrame: clearMedia(data.sections.photoStrip.data.bottomFrame),
                    })
                  }
                />
              </div>
            </>
          )}

          {target === 'future' && (
            <>
              <TextField
                label="عنوان الختام"
                value={data.sections.future.data.title}
                onChange={(v) => updateFuture({ title: v })}
              />
              <TextField
                label="رسالة الختام"
                multiline
                value={data.sections.future.data.message}
                onChange={(v) => updateFuture({ message: v })}
              />
              <TextField
                label="عنوان الرسالة الصوتية"
                value={data.sections.future.data.audio.title}
                onChange={(v) =>
                  updateFuture({
                    audio: { ...data.sections.future.data.audio, title: v },
                  })
                }
              />
              <MediaUploadField
                siteId={siteId}
                dek={dek}
                bucket="audio"
                label="الرسالة الصوتية الشخصية"
                currentUrl={data.sections.future.data.audio.url}
                currentPath={data.sections.future.data.audio.storagePath}
                onUploaded={(res) =>
                  updateFuture({
                    audio: {
                      ...data.sections.future.data.audio,
                      url: res.signedUrl,
                      storagePath: res.path,
                      mimeType: res.mimeType,
                      fileSizeBytes: res.fileSizeBytes,
                      enabled: true,
                    },
                  })
                }
                onRemoved={() =>
                  updateFuture({
                    audio: {
                      ...data.sections.future.data.audio,
                      url: '',
                      storagePath: undefined,
                      mimeType: undefined,
                      fileSizeBytes: undefined,
                      enabled: false,
                    },
                  })
                }
              />
            </>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-aged-gold/25 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-aged-gold px-5 py-1.5 font-arabic-modern text-xs font-semibold text-espresso-brown transition hover:opacity-90"
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
