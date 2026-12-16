'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import { Loader2, Mic, Pause, Play } from 'lucide-react';
import { useAudioPlayer } from '@/features/audio/hooks/useAudioPlayer';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/motion';
import { LoveGate } from '../sections/LoveGate';
import { PasswordGate } from '../sections/PasswordGate';
import { RomanticIntroScreen } from '../sections/RomanticIntroScreen';
import { OpeningTunnel } from '../sections/OpeningTunnel';
import { BeginningCounter } from '../sections/BeginningCounter';
import { FirstMonthScrapbook } from '../sections/FirstMonthScrapbook';
import { MemoriesGalleryVertical } from '../sections/MemoriesGalleryVertical';
import { TornNoteCollage } from '../sections/TornNoteCollage';
import { Envelope3D } from '../sections/Envelope3D';
import { BurgundyPhotoStrip } from '../sections/BurgundyPhotoStrip';
import { FutureOutro } from '../sections/FutureOutro';
import { OwnerEditBar } from '@/features/editor/components/OwnerEditBar';
import { SectionEditOverlay } from '@/features/editor/components/SectionEditOverlay';
import {
  SectionInlineEditor,
  type EditableTarget,
} from '@/features/editor/components/SectionInlineEditor';
import {
  OwnerSecurityModal,
  sanitizeTemplateDataForEncryption,
} from '@/features/editor/components/OwnerSecurityModal';
import {
  decryptBinaryToBlobUrl,
  decryptJsonPayload,
  encryptJsonPayload,
  unwrapDek,
} from '@/lib/crypto/e2ee';
import {
  DEFAULT_SECTION_ORDER,
  type E2EEEncryptedPackage,
  type PublicGateData,
  type SectionKey,
  type WebsiteMedia,
  type WebsiteTemplateData,
} from '../types/template.types';

const GoldenDustCanvas = dynamic(
  () => import('@/components/ui/GoldenDustCanvas').then((mod) => mod.GoldenDustCanvas),
  { ssr: false },
);

const ClickLoveBurst = dynamic(
  () => import('@/components/ui/ClickLoveBurst').then((mod) => mod.ClickLoveBurst),
  { ssr: false },
);

type VisitorStep = 'love-question' | 'password' | 'intro' | 'main';

interface WebsiteTemplateProps {
  publicGateData: PublicGateData;
  initialWebsiteData: WebsiteTemplateData | null;
  initialAuthenticated: boolean;
  initialIsOwner?: boolean;
}

export function WebsiteTemplate({
  publicGateData,
  initialWebsiteData,
  initialAuthenticated,
  initialIsOwner = false,
}: WebsiteTemplateProps) {
  const [websiteData, setWebsiteData] = useState<WebsiteTemplateData | null>(initialWebsiteData);
  const [isOwner, setIsOwner] = useState(initialIsOwner);
  const [e2eeEnabled, setE2eeEnabled] = useState(publicGateData.e2eeEnabled);
  const [kdfSalt, setKdfSalt] = useState<string | null>(publicGateData.kdfSalt);
  const [ownerPasswordConfigured, setOwnerPasswordConfigured] = useState(
    publicGateData.ownerPasswordConfigured,
  );
  const [wrappedDekOwner, setWrappedDekOwner] = useState<string | null>(null);
  const [wrappedDekVisitor, setWrappedDekVisitor] = useState<string | null>(null);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [previewAsVisitor, setPreviewAsVisitor] = useState(false);
  const [editingTarget, setEditingTarget] = useState<EditableTarget | null>(null);
  const [newVisitorPassword, setNewVisitorPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [step, setStep] = useState<VisitorStep>(
    initialAuthenticated && initialWebsiteData ? 'main' : 'love-question',
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const dekRef = useRef<CryptoKey | null>(null);

  const audioConfig = websiteData?.sections.future.data.audio;
  const audioPlayer = useAudioPlayer({
    audioUrl: audioConfig?.url ?? '',
    enabled: audioConfig?.enabled ?? false,
    defaultDurationSeconds: audioConfig?.durationSeconds ?? 0,
  });

  const isMainVisible = step === 'main' && websiteData !== null;

  useEffect(() => {
    if (!isMainVisible) return;
    if (prefersReducedMotion()) return;

    let mounted = true;
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    }

    const refreshTimer = window.setTimeout(() => {
      if (mounted) ScrollTrigger.refresh();
    }, 250);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (mounted) ScrollTrigger.refresh();
      });
    }

    return () => {
      mounted = false;
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMainVisible]);

  const handlePasswordUnlock = useCallback(async (wrappingKey: CryptoKey | null) => {
    const response = await fetch('/api/website-content', {
      method: 'GET',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to load protected keepsake content');
    }

    const payload = (await response.json()) as {
      e2eeEnabled?: boolean;
      e2eePackage?: E2EEEncryptedPackage;
      websiteData?: WebsiteTemplateData;
      isOwner?: boolean;
    };

    if (payload.e2eeEnabled && payload.e2eePackage) {
      if (!wrappingKey) {
        throw new Error('Missing decryption key');
      }

      const pkg = payload.e2eePackage;
      const dek = await unwrapDek(pkg.wrappedDek, wrappingKey);
      dekRef.current = dek;

      const decryptedData = await decryptJsonPayload<WebsiteTemplateData>(
        dek,
        pkg.encryptedPayload,
      );

      const decryptFrame = async (media: WebsiteMedia): Promise<WebsiteMedia> => {
        const path = media.storagePath;
        if (!path) return media;
        const signedUrl = pkg.mediaSignedUrls[path];
        if (!signedUrl) return media;
        try {
          const blobUrl = await decryptBinaryToBlobUrl(dek, signedUrl, 'image/webp');
          return { ...media, src: blobUrl };
        } catch {
          return media;
        }
      };

      const [
        openingLeft,
        openingRight,
        openingCenter,
        firstMonthPhoto,
        tornBackdrop,
        tornTaped,
        stripTop,
        stripBottom,
        memoriesItems,
        decryptedAudioUrl,
      ] = await Promise.all([
        decryptFrame(decryptedData.sections.opening.data.leftFrame),
        decryptFrame(decryptedData.sections.opening.data.rightFrame),
        decryptFrame(decryptedData.sections.opening.data.centerFrame),
        decryptFrame(decryptedData.sections.firstMonth.data.photo),
        decryptFrame(decryptedData.sections.tornNote.data.backdropPhoto),
        decryptFrame(decryptedData.sections.tornNote.data.tapedPhoto),
        decryptFrame(decryptedData.sections.photoStrip.data.topFrame),
        decryptFrame(decryptedData.sections.photoStrip.data.bottomFrame),
        Promise.all(
          decryptedData.sections.memories.data.items.map(async (item) => ({
            ...item,
            media: await decryptFrame(item.media),
          })),
        ),
        (async () => {
          const audioPath = decryptedData.sections.future.data.audio.storagePath;
          const signedAudio = audioPath ? pkg.mediaSignedUrls[audioPath] : pkg.audioSignedUrl;
          if (!signedAudio) return decryptedData.sections.future.data.audio.url;
          try {
            return await decryptBinaryToBlobUrl(
              dek,
              signedAudio,
              decryptedData.sections.future.data.audio.mimeType || 'audio/mpeg',
            );
          } catch {
            return decryptedData.sections.future.data.audio.url;
          }
        })(),
      ]);

      const hydrated: WebsiteTemplateData = {
        ...decryptedData,
        sections: {
          ...decryptedData.sections,
          opening: {
            ...decryptedData.sections.opening,
            data: {
              ...decryptedData.sections.opening.data,
              leftFrame: openingLeft,
              rightFrame: openingRight,
              centerFrame: openingCenter,
            },
          },
          firstMonth: {
            ...decryptedData.sections.firstMonth,
            data: { ...decryptedData.sections.firstMonth.data, photo: firstMonthPhoto },
          },
          memories: {
            ...decryptedData.sections.memories,
            data: { ...decryptedData.sections.memories.data, items: memoriesItems },
          },
          tornNote: {
            ...decryptedData.sections.tornNote,
            data: {
              ...decryptedData.sections.tornNote.data,
              backdropPhoto: tornBackdrop,
              tapedPhoto: tornTaped,
            },
          },
          photoStrip: {
            ...decryptedData.sections.photoStrip,
            data: {
              ...decryptedData.sections.photoStrip.data,
              topFrame: stripTop,
              bottomFrame: stripBottom,
            },
          },
          future: {
            ...decryptedData.sections.future,
            data: {
              ...decryptedData.sections.future.data,
              audio: {
                ...decryptedData.sections.future.data.audio,
                url: decryptedAudioUrl,
              },
            },
          },
        },
      };

      setE2eeEnabled(true);
      setKdfSalt(pkg.kdfSalt);
      if (payload.isOwner) {
        setWrappedDekOwner(pkg.wrappedDek);
      }
      setWebsiteData(hydrated);
      setIsOwner(Boolean(payload.isOwner));
      setStep('intro');
      return;
    }

    if (!payload.websiteData) {
      throw new Error('Missing protected keepsake payload');
    }

    setWebsiteData(payload.websiteData);
    setIsOwner(Boolean(payload.isOwner));
    setStep('intro');
  }, []);

  const handleLogout = useCallback(
    async (nextStep: VisitorStep = 'password') => {
      if (isLoggingOut) return;
      setIsLoggingOut(true);
      try {
        audioPlayer.stop();
        await fetch('/api/logout', { method: 'POST' });
      } finally {
        dekRef.current = null;
        setWebsiteData(null);
        setIsOwner(false);
        setEditMode(false);
        setPreviewAsVisitor(false);
        setEditingTarget(null);
        setSecurityModalOpen(false);
        setSaveStatus(null);
        setStep(nextStep);
        setIsLoggingOut(false);
      }
    },
    [audioPlayer, isLoggingOut],
  );

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (!isMainVisible) return;

    window.history.pushState({ keepsakeMain: true }, '');

    const onPopState = () => {
      if (window.scrollY > 120) {
        handleBackToTop();
        window.history.pushState({ keepsakeMain: true }, '');
        return;
      }
      void handleLogout('password');
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [handleBackToTop, handleLogout, isMainVisible]);

  const handleMoveSection = useCallback(
    (index: number, delta: -1 | 1) => {
      if (!websiteData) return;
      const currentOrder = [...(websiteData.sectionOrder ?? DEFAULT_SECTION_ORDER)];
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= currentOrder.length) return;
      const [moved] = currentOrder.splice(index, 1);
      if (!moved) return;
      currentOrder.splice(nextIndex, 0, moved);
      setWebsiteData({ ...websiteData, sectionOrder: currentOrder });
    },
    [websiteData],
  );

  const handleToggleSectionEnabled = useCallback(
    (key: SectionKey) => {
      if (!websiteData) return;
      setWebsiteData({
        ...websiteData,
        sections: {
          ...websiteData.sections,
          [key]: {
            ...websiteData.sections[key],
            enabled: !websiteData.sections[key].enabled,
          },
        },
      });
    },
    [websiteData],
  );

  const handleSaveToSupabase = useCallback(async () => {
    if (!websiteData || isSaving) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      let bodyPayload: Record<string, unknown>;
      if (e2eeEnabled && dekRef.current) {
        const encryptedPayload = await encryptJsonPayload(
          dekRef.current,
          sanitizeTemplateDataForEncryption(websiteData),
        );
        bodyPayload = { encryptedPayload };
      } else {
        bodyPayload = { data: websiteData, newVisitorPassword };
      }

      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        e2eeSaved?: boolean;
        websiteData?: WebsiteTemplateData;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        setSaveStatus({
          type: 'error',
          message: result.error || 'تعذر حفظ التغييرات في Supabase.',
        });
        return;
      }
      if (result.websiteData && !result.e2eeSaved) {
        setWebsiteData(result.websiteData);
      }
      setNewVisitorPassword('');
      setSaveStatus({
        type: 'success',
        message: result.e2eeSaved
          ? 'تم تشفير وحفظ التغييرات في Supabase بنجاح.'
          : 'تم حفظ التغييرات في Supabase بنجاح.',
      });
    } catch {
      setSaveStatus({
        type: 'error',
        message: 'تعذر الاتصال بالخادم أثناء الحفظ.',
      });
    } finally {
      setIsSaving(false);
    }
  }, [e2eeEnabled, isSaving, newVisitorPassword, websiteData]);

  return (
    <div className="relative min-h-screen w-full bg-espresso-brown text-antique-cream overflow-x-clip">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)', transformOrigin: 'right center' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-l from-aged-gold via-gold-shimmer to-muted-burgundy z-50 pointer-events-none"
      />

      {/* Single shared <audio> element for personal voice message (loaded only after auth) */}
      {audioPlayer.hasAudio && (
        <audio
          ref={audioPlayer.audioElRef}
          src={audioPlayer.audioUrl}
          preload="metadata"
          onLoadStart={audioPlayer.onLoadStart}
          onLoadedMetadata={audioPlayer.onLoadedMetadata}
          onCanPlay={audioPlayer.onCanPlay}
          onTimeUpdate={audioPlayer.onTimeUpdate}
          onEnded={audioPlayer.onEnded}
          onError={audioPlayer.onError}
        />
      )}

      <GoldenDustCanvas />
      <div aria-hidden="true" className="art-grain fixed inset-0 pointer-events-none z-[2]" />
      <ClickLoveBurst />

      <AnimatePresence mode="wait">
        {step === 'love-question' && (
          <LoveGate
            key="step-love-question"
            couple={publicGateData.coupleNames}
            data={publicGateData.loveGate}
            onAccept={() => setStep('password')}
          />
        )}

        {step === 'password' && (
          <PasswordGate
            key="step-password"
            couple={publicGateData.coupleNames}
            data={publicGateData.passwordGate}
            e2eeEnabled={e2eeEnabled}
            kdfSalt={kdfSalt}
            onUnlock={handlePasswordUnlock}
          />
        )}

        {step === 'intro' && websiteData && (
          <RomanticIntroScreen
            key="step-intro"
            couple={websiteData.couple}
            data={websiteData.romanticIntro}
            onContinue={() => {
              audioPlayer.startFromInteraction();
              setStep('main');
              window.setTimeout(() => ScrollTrigger.refresh(), 120);
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle floating voice-note control */}
      {isMainVisible && audioPlayer.hasAudio && (
        <button
          type="button"
          onClick={audioPlayer.togglePlay}
          aria-label={audioPlayer.playing ? 'إيقاف الرسالة الصوتية' : 'تشغيل الرسالة الصوتية'}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-aged-gold/45 bg-espresso-brown/85 backdrop-blur-md text-antique-cream shadow-lg cursor-pointer hover:border-aged-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold"
        >
          {audioPlayer.loading ? (
            <Loader2 className="w-4 h-4 text-aged-gold animate-spin" aria-hidden="true" />
          ) : audioPlayer.playing ? (
            <Pause className="w-4 h-4 text-aged-gold" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 text-aged-gold" aria-hidden="true" />
          )}
          <Mic className="w-3.5 h-3.5 text-aged-gold/80" aria-hidden="true" />
        </button>
      )}

      {/* Owner-only simple Edit Mode toolbar */}
      {isMainVisible && isOwner && (
        <OwnerEditBar
          editMode={editMode}
          previewAsVisitor={previewAsVisitor}
          isSaving={isSaving}
          isLoggingOut={isLoggingOut}
          e2eeEnabled={e2eeEnabled}
          ownerPasswordConfigured={ownerPasswordConfigured}
          saveStatus={saveStatus}
          onToggleEditMode={() => {
            setEditMode((prev) => !prev);
            setPreviewAsVisitor(false);
          }}
          onTogglePreview={() => setPreviewAsVisitor((prev) => !prev)}
          onOpenSettings={() => setEditingTarget('settings')}
          onOpenSecurity={() => setSecurityModalOpen(true)}
          onSave={handleSaveToSupabase}
          onLogout={() => void handleLogout('password')}
        />
      )}

      {isMainVisible && isOwner && editingTarget && websiteData && (
        <SectionInlineEditor
          target={editingTarget}
          data={websiteData}
          dek={dekRef.current}
          newVisitorPassword={newVisitorPassword}
          onNewVisitorPasswordChange={setNewVisitorPassword}
          onChange={setWebsiteData}
          onClose={() => setEditingTarget(null)}
        />
      )}

      {isMainVisible && isOwner && securityModalOpen && websiteData && (
        <OwnerSecurityModal
          e2eeEnabled={e2eeEnabled}
          ownerPasswordConfigured={ownerPasswordConfigured}
          existingSalt={kdfSalt}
          existingDek={dekRef.current}
          existingWrappedOwner={wrappedDekOwner}
          existingWrappedVisitor={wrappedDekVisitor}
          websiteData={websiteData}
          onSuccess={(res) => {
            dekRef.current = res.dek;
            setKdfSalt(res.kdfSalt);
            setWrappedDekOwner(res.wrappedDekOwner);
            setWrappedDekVisitor(res.wrappedDekVisitor);
            setE2eeEnabled(res.e2eeEnabled);
            setOwnerPasswordConfigured(res.ownerPasswordConfigured);
            setSecurityModalOpen(false);
            setSaveStatus({
              type: 'success',
              message: 'تم تفعيل التشفير وحفظ كلمات المرور بنجاح.',
            });
          }}
          onClose={() => setSecurityModalOpen(false)}
        />
      )}

      {isMainVisible && websiteData && (
        <main className="relative z-10 w-full">
          {(websiteData.sectionOrder ?? DEFAULT_SECTION_ORDER).map((sectionKey, index, arr) => {
            const showEditorOverlay = isOwner && editMode && !previewAsVisitor;
            const section = websiteData.sections[sectionKey];
            if (!section.enabled && !showEditorOverlay) {
              return null;
            }

            const renderSection = () => {
              switch (sectionKey) {
                case 'opening':
                  return (
                    <OpeningTunnel
                      id={websiteData.sections.opening.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.opening.data}
                    />
                  );
                case 'counter':
                  return (
                    <BeginningCounter
                      id={websiteData.sections.counter.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.counter.data}
                    />
                  );
                case 'firstMonth':
                  return (
                    <FirstMonthScrapbook
                      id={websiteData.sections.firstMonth.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.firstMonth.data}
                    />
                  );
                case 'memories':
                  return (
                    <MemoriesGalleryVertical
                      id={websiteData.sections.memories.id}
                      data={{
                        ...websiteData.sections.memories.data,
                        items: showEditorOverlay
                          ? websiteData.sections.memories.data.items
                          : websiteData.sections.memories.data.items.filter(
                              (item) => item.isPublished !== false,
                            ),
                      }}
                    />
                  );
                case 'tornNote':
                  return (
                    <TornNoteCollage
                      id={websiteData.sections.tornNote.id}
                      data={websiteData.sections.tornNote.data}
                    />
                  );
                case 'envelope':
                  return (
                    <Envelope3D
                      id={websiteData.sections.envelope.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.envelope.data}
                    />
                  );
                case 'photoStrip':
                  return (
                    <BurgundyPhotoStrip
                      id={websiteData.sections.photoStrip.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.photoStrip.data}
                    />
                  );
                case 'future':
                  return (
                    <FutureOutro
                      id={websiteData.sections.future.id}
                      couple={websiteData.couple}
                      data={websiteData.sections.future.data}
                      audioPlayer={audioPlayer}
                      onBackToTop={handleBackToTop}
                    />
                  );
              }
            };

            return (
              <div key={sectionKey} className={section.enabled ? undefined : 'opacity-50'}>
                {showEditorOverlay && (
                  <SectionEditOverlay
                    sectionKey={sectionKey}
                    enabled={section.enabled}
                    isFirst={index === 0}
                    isLast={index === arr.length - 1}
                    onMoveUp={() => handleMoveSection(index, -1)}
                    onMoveDown={() => handleMoveSection(index, 1)}
                    onToggleEnabled={() => handleToggleSectionEnabled(sectionKey)}
                    onOpenEditor={() => setEditingTarget(sectionKey)}
                  />
                )}
                <div>{renderSection()}</div>
              </div>
            );
          })}
        </main>
      )}
    </div>
  );
}
