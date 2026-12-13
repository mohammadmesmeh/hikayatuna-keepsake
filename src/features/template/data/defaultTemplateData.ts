import type { WebsiteMedia, WebsiteTemplateData } from '../types/template.types';

/**
 * Expected local/storage media slots.
 * Broken external Googleusercontent URLs were removed; `JournalImage` renders
 * themed placeholders until real photos are placed in `public/images/` or
 * loaded from the Supabase `memories` Storage bucket.
 */
const TEMPLATE_MEDIA = {
  sunsetWindowCurtain: {
    id: 'sunset-window-curtain',
    src: '',
    alt: 'ضوء الغروب من النافذة',
    fallbackLabel: 'ضوء الغروب الأول',
  },
  roseBookLetter: {
    id: 'rose-book-letter',
    src: '',
    alt: 'وردة طبيعية بجانب كتاب',
    fallbackLabel: 'وردة وكتاب',
  },
  candlelitLetterDesk: {
    id: 'candlelit-letter-desk',
    src: '',
    alt: 'رسالة على ضوء الشموع',
    fallbackLabel: 'ليلة على ضوء الشموع',
  },
  polaroidAlbumDesk: {
    id: 'polaroid-album-desk',
    src: '',
    alt: 'ألبوم صور قديم',
    fallbackLabel: 'صورنا القديمة',
  },
  handWritingLetter: {
    id: 'hand-writing-letter',
    src: '',
    alt: 'يد تكتب رسالة',
    fallbackLabel: 'كلمات على الورق',
  },
  engagementRingLinen: {
    id: 'engagement-ring-linen',
    src: '',
    alt: 'خاتم الخطوبة على قماش كريمي',
    fallbackLabel: 'وعدنا الأجمل',
  },
} satisfies Record<string, WebsiteMedia>;

export const DEFAULT_WEBSITE_DATA: WebsiteTemplateData = {
  templateId: 'hikayatuna-keepsake-v1',
  metadata: {
    title: 'حكايتنا | إلى أجمل حكاياتي',
    description:
      'ألبوم ذكريات ورسائل تفاعلية من قلب حكايتنا: صور مبعثرة على الطاولة، رسالة داخل ظرف، صفحات من دفتر حكايتنا، ورسالة من مستقبلنا.',
    locale: 'ar',
    direction: 'rtl',
  },
  couple: {
    groomNameAr: 'مؤمن',
    groomNameEn: 'Moamen',
    brideNameAr: 'حبيبتي',
    brideNameEn: 'My Forever',
    storyStartDate: '2024-11-21T00:00:00',
  },
  loveGate: {
    question: 'بتحبيني؟',
    acceptLabel: 'آه، بحبك ♥',
    declineLabel: 'لا',
    hints: [
      'اختاري بصراحة...',
      'الزر هاد خجول شوي، ما بينضغط بسهولة 😉',
      'لسه بتحاولي؟ خلص واضح الجواب ❤️',
      'مفيش مفر... اضغطي بحبك وافتحي الحكاية!',
    ],
  },
  passwordGate: {
    eyebrow: 'PRIVATE KEEPSAKE',
    title: 'كلمة السر بينا',
    subtitle: 'اكتبي كلمة السر الخاصة فينا حتى نفتح ألبوم حكايتنا.',
    placeholder: 'اكتبي كلمة السر... (جربي: My Love)',
    submitLabel: 'افتحي الحكاية',
    checkingLabel: 'جاري التحقق...',
    errorMessage: 'كلمة السر غير صحيحة، جربي مرة تانية ♥',
  },
  romanticIntro: {
    eyebrow: 'BEFORE WE BEGIN',
    title: 'حكاية بتستاهل تنحفظ',
    paragraphs: [
      'مش كل اللحظات الحلوة بتضل عالذاكرة لحالها... في لحظات بنحب نرجعلها ونعيش تفاصيلها من جديد.',
      'عملنا هالمكان ليجمع حكايتنا، صورنا، ضحكاتنا، ورسائلنا، حتى تضل ذكرياتنا قريبة منا مهما مرّ الوقت.',
      'كل صورة إلها حكاية، وكل تفصيلة إلها معنى، وكل لحظة هون هي جزء من حكايتنا.',
    ],
    ctaLabel: 'يلا نرجع لذكرياتنا ♥',
  },
  sections: {
    opening: {
      id: 'scene-opening',
      type: 'opening',
      enabled: true,
      data: {
        eyebrow: 'THE LOVE JOURNAL · EDITION I',
        title: 'إلى أجمل حكاياتي...',
        subtitle:
          'في لحظات بتمر علينا بسرعة، وفي لحظات بنحب نحتفظ فيها على الورق... جمّعتلك هون صور ورسائل وتفاصيل صغيرة من قلب حكايتنا.',
        scrollCue: 'اسحبي لتحت وادخلي جوّا الحكاية',
        leftFrame: TEMPLATE_MEDIA.sunsetWindowCurtain,
        rightFrame: TEMPLATE_MEDIA.roseBookLetter,
        centerFrame: TEMPLATE_MEDIA.candlelitLetterDesk,
      },
    },
    firstMonth: {
      id: 'scene-first-month',
      type: 'first-month',
      enabled: true,
      data: {
        stampTop: 'OUR',
        stampScript: 'first',
        stampBottom: 'MONTH',
        scriptOverlay: 'I love you.',
        dateLabel: 'Nov 21st',
        memoTag: 'MEMO · 01',
        note: 'أشكر الحياة على وجودك في أيامي كل يوم؛ بدونك ما إلها نفس المعنى، شكرًا لأنك بيتي وأجمل حكاياتي.',
        photo: TEMPLATE_MEDIA.sunsetWindowCurtain,
      },
    },
    memories: {
      id: 'scene-memories',
      type: 'memories',
      enabled: true,
      data: {
        eyebrow: 'CHAPTER 01 · OUR MEMORIES',
        title: 'ذكريات بتتجمع على الورق',
        subtitle: 'كل صورة إلها حكاية... اسحبي لتحت أو اضغطي على أي صورة لتكبيرها',
        footerHint: 'OUR TIMELESS MEMORIES',
        items: [
          {
            id: 'memory-01',
            number: '01',
            title: 'ضوء الغروب الأول',
            date: 'AUTUMN MEMORY',
            note: 'أول مرة حسّيت إن الوقت بيوقف لما نكون سوا.',
            media: TEMPLATE_MEDIA.sunsetWindowCurtain,
          },
          {
            id: 'memory-02',
            number: '02',
            title: 'وردة وكتاب',
            date: 'QUIET AFTERNOON',
            note: 'تفاصيل صغيرة بتشبهك وبتخلّي أيامي أهدى.',
            media: TEMPLATE_MEDIA.roseBookLetter,
          },
          {
            id: 'memory-03',
            number: '03',
            title: 'صورنا القديمة',
            date: 'OUR ALBUM',
            note: 'كل صورة إلها حكاية وضحكة ما بتتنسى.',
            media: TEMPLATE_MEDIA.polaroidAlbumDesk,
          },
          {
            id: 'memory-04',
            number: '04',
            title: 'كلمات على الورق',
            date: 'HANDWRITTEN',
            note: 'كلام ما بنقدر نحكيه دايمًا، بس بنكتبه من القلب.',
            media: TEMPLATE_MEDIA.handWritingLetter,
          },
          {
            id: 'memory-05',
            number: '05',
            title: 'وعدنا الأجمل',
            date: 'FOREVER PROMISE',
            note: 'اليوم اللي صارت فيه أحلامنا أقرب من أي وقت.',
            media: TEMPLATE_MEDIA.engagementRingLinen,
          },
          {
            id: 'memory-06',
            number: '06',
            title: 'ليلة على ضوء الشموع',
            date: 'MIDNIGHT GLOW',
            note: 'أهدى لحظة لما الدنيا تسكت ويفضل بس صوتنا.',
            media: TEMPLATE_MEDIA.candlelitLetterDesk,
          },
        ],
      },
    },
    tornNote: {
      id: 'scene-torn-note',
      type: 'torn-note',
      enabled: true,
      data: {
        quote: '«الحب هو أن تكون سعادة من تحب جزءًا أساسيًا من سعادتك أنت...»',
        author: 'من القلب · إلى الأبد',
        backdropPhoto: TEMPLATE_MEDIA.candlelitLetterDesk,
        tapedPhoto: TEMPLATE_MEDIA.roseBookLetter,
      },
    },
    envelope: {
      id: 'scene-letter',
      type: 'envelope',
      enabled: true,
      data: {
        eyebrow: 'A LETTER FOR YOU',
        title: 'رسالة مكتوبة إلك',
        subtitle: 'كلام من القلب، محفوظ جوا هالظرف.',
        sealFromLabel: 'بكل الحب',
        greeting: 'إلى حبيبتي...',
        paragraphs: [
          'يمكن مش كل يوم بعرف أعبّر عن كل اللي بقلبي بالكلام، بس بدي تعرفي إن وجودك بحياتي هو أجمل نعمة صارت معي.',
          'بحب تفاصيلك الصغيرة، ضحكتك اللي بتغيّر يومي، والسكينة اللي بلاقيها دايمًا بوجودك جنبي.',
          'أنا مش مستني حياة مثالية... أنا مستني نعيش كل أيامنا الجاية سوا، بكل تفاصيلها الحلوة والبسيطة.',
        ],
        closingPrefix: 'بحبك دايمًا،',
        closedHint: 'اضغطي على الختم في النص لفتح الرسالة',
        openedHint: 'كمّلي سكرول لمتابعة باقي حكايتنا',
        foldButtonLabel: 'طي الورقة',
        journalLabel: 'THE LOVE JOURNAL',
      },
    },
    photoStrip: {
      id: 'scene-photo-strip',
      type: 'photo-strip',
      enabled: true,
      data: {
        quote: 'وفي وسط كل الأيام العادية... لقينا عمرنا كله سوا.',
        frameTag: 'FRAME 01 · 02',
        footerTag: 'FOREVER',
        topFrame: TEMPLATE_MEDIA.polaroidAlbumDesk,
        bottomFrame: TEMPLATE_MEDIA.handWritingLetter,
      },
    },
    counter: {
      id: 'scene-counter',
      type: 'counter',
      enabled: true,
      data: {
        title: 'بدايتنا',
        sinceLabel: 'since 21 November 2024',
        subtitle: 'وكل ثانية بتعدي بنبسط أكتر إننا سوا',
      },
    },
    future: {
      id: 'scene-future',
      type: 'future',
      enabled: true,
      data: {
        eyebrow: 'A MESSAGE FROM OUR FUTURE',
        title: 'إلى عمرنا الجاي سوا',
        greeting: 'حبيبتي...',
        message:
          'بتخيل بيتنا الصغير، قهوة الصبح، وضحكتنا اللي رح تملي كل زاوية فيه. كل اللي فات كان مجرد بداية، واللي جاي رح نكتبه سوا يوم ورا يوم.',
        quote: '«إنتِ بيتي، وحكايتي اللي ما بتنتهي.»',
        audio: {
          url: '',
          title: 'رسالة صوتية خاصة إلك',
          description: 'سيتم إرفاق التسجيل الصوتي الشخصي قريبًا.',
          enabled: false,
          durationSeconds: 0,
        },
        replayLabel: 'ارجعي من بداية الحكاية',
      },
    },
  },
};
