export interface WebsiteMetadata {
  title: string;
  description: string;
  locale: 'ar';
  direction: 'rtl';
}

export interface WebsiteMedia {
  id: string;
  src: string;
  storagePath?: string;
  alt: string;
  fallbackLabel?: string;
}

export interface WebsiteAudio {
  url: string;
  storagePath?: string;
  title: string;
  description?: string;
  enabled: boolean;
  durationSeconds?: number;
  mimeType?: string;
  fileSizeBytes?: number;
}

export interface MemoryItem {
  id: string;
  number?: string;
  title?: string;
  date?: string;
  note?: string;
  romanticMessage?: string;
  isPublished?: boolean;
  media: WebsiteMedia;
}

export type WebsiteSectionType =
  | 'opening'
  | 'first-month'
  | 'memories'
  | 'torn-note'
  | 'envelope'
  | 'photo-strip'
  | 'counter'
  | 'future';

export interface WebsiteSection<TType extends WebsiteSectionType = WebsiteSectionType, TData = unknown> {
  id: string;
  type: TType;
  enabled: boolean;
  data: TData;
}

export interface CoupleProfile {
  groomNameAr: string;
  groomNameEn: string;
  brideNameAr: string;
  brideNameEn: string;
  storyStartDate: string;
}

export interface LoveGateData {
  question: string;
  acceptLabel: string;
  declineLabel: string;
  hints: readonly string[];
}

export interface PasswordGateData {
  eyebrow: string;
  title: string;
  subtitle: string;
  placeholder: string;
  submitLabel: string;
  checkingLabel: string;
  errorMessage: string;
}

export interface RomanticIntroData {
  eyebrow: string;
  title: string;
  paragraphs: readonly string[];
  ctaLabel: string;
}

export interface OpeningSectionData {
  eyebrow: string;
  title: string;
  subtitle: string;
  scrollCue: string;
  leftFrame: WebsiteMedia;
  rightFrame: WebsiteMedia;
  centerFrame: WebsiteMedia;
}

export interface FirstMonthSectionData {
  stampTop: string;
  stampScript: string;
  stampBottom: string;
  scriptOverlay: string;
  dateLabel: string;
  memoTag: string;
  note: string;
  photo: WebsiteMedia;
}

export interface MemoriesSectionData {
  eyebrow: string;
  title: string;
  subtitle: string;
  footerHint: string;
  items: readonly MemoryItem[];
}

export interface TornNoteSectionData {
  quote: string;
  author: string;
  backdropPhoto: WebsiteMedia;
  tapedPhoto: WebsiteMedia;
}

export interface EnvelopeSectionData {
  eyebrow: string;
  title: string;
  subtitle: string;
  sealFromLabel: string;
  greeting: string;
  paragraphs: readonly string[];
  closingPrefix: string;
  closedHint: string;
  openedHint: string;
  foldButtonLabel: string;
  journalLabel: string;
}

export interface PhotoStripSectionData {
  quote: string;
  frameTag: string;
  footerTag: string;
  topFrame: WebsiteMedia;
  bottomFrame: WebsiteMedia;
}

export interface CounterSectionData {
  title: string;
  sinceLabel: string;
  subtitle: string;
}

export interface FutureSectionData {
  eyebrow: string;
  title: string;
  greeting: string;
  message: string;
  quote: string;
  audio: WebsiteAudio;
  replayLabel: string;
}

export interface PublicGateData {
  metadata: WebsiteMetadata;
  coupleNames: Pick<CoupleProfile, 'groomNameEn' | 'brideNameEn'>;
  loveGate: LoveGateData;
  passwordGate: PasswordGateData;
  e2eeEnabled: boolean;
  kdfSalt: string | null;
  ownerPasswordConfigured: boolean;
}

export interface E2EEEncryptedPackage {
  kdfSalt: string;
  wrappedDek: string;
  encryptedPayload: string;
  mediaSignedUrls: Record<string, string>;
  audioSignedUrl: string;
}

export type SectionKey =
  | 'opening'
  | 'counter'
  | 'firstMonth'
  | 'memories'
  | 'tornNote'
  | 'envelope'
  | 'photoStrip'
  | 'future';

export const DEFAULT_SECTION_ORDER: readonly SectionKey[] = [
  'opening',
  'counter',
  'firstMonth',
  'memories',
  'tornNote',
  'envelope',
  'photoStrip',
  'future',
];

export interface WebsiteTemplateData {
  templateId: string;
  metadata: WebsiteMetadata;
  couple: CoupleProfile;
  loveGate: LoveGateData;
  passwordGate: PasswordGateData;
  romanticIntro: RomanticIntroData;
  sectionOrder?: readonly SectionKey[];
  sections: {
    opening: WebsiteSection<'opening', OpeningSectionData>;
    firstMonth: WebsiteSection<'first-month', FirstMonthSectionData>;
    memories: WebsiteSection<'memories', MemoriesSectionData>;
    tornNote: WebsiteSection<'torn-note', TornNoteSectionData>;
    envelope: WebsiteSection<'envelope', EnvelopeSectionData>;
    photoStrip: WebsiteSection<'photo-strip', PhotoStripSectionData>;
    counter: WebsiteSection<'counter', CounterSectionData>;
    future: WebsiteSection<'future', FutureSectionData>;
  };
}
