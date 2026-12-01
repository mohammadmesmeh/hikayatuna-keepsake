export interface MemoryItem {
  id: string;
  number: string;
  title: string;
  date: string;
  note: string;
  alt: string;
  src: string;
}

export interface StoryChapter {
  id: string;
  tabLabel: string;
  title: string;
  date: string;
  img: string;
  alt: string;
  caption: string;
}

export interface CuteKeepsake {
  id: string;
  tag: string;
  frontTitle: string;
  frontHint: string;
  backTitle: string;
  backText: string;
  accent: 'gold' | 'burgundy' | 'terracotta';
}

export const COUPLE_CONFIG = {
  groomNameAr: 'مؤمن',
  groomNameEn: 'Moamen',
  brideNameAr: 'حبيبتي',
  brideNameEn: 'My Forever',
  storyStartDate: '2024-11-21T00:00:00',
  storyStartLabel: 'since 21 November 2024',
  counterTitle: 'بدايتنا',
  counterSubtitle: 'وكل ثانية بتعدي بنبسط أكتر إننا سوا',
  openingEyebrow: 'THE LOVE JOURNAL · EDITION I',
  openingTitle: 'إلى أجمل حكاياتي...',
  openingSubtitle:
    'في لحظات بتمر علينا بسرعة، وفي لحظات بنحب نحتفظ فيها على الورق... جمّعتلك هون صور ورسائل وتفاصيل صغيرة من قلب حكايتنا.',
  firstMonthStampTop: 'OUR',
  firstMonthStampScript: 'first',
  firstMonthStampBottom: 'MONTH',
  firstMonthScriptOverlay: 'I love you.',
  firstMonthDate: 'Nov 21st',
  firstMonthNote:
    'أشكر الحياة على وجودك في أيامي كل يوم؛ بدونك ما إلها نفس المعنى، شكرًا لأنك بيتي وأجمل حكاياتي.',
  tornQuoteText:
    '«الحب هو أن تكون سعادة من تحب جزءًا أساسيًا من سعادتك أنت...»',
  tornQuoteAuthor: 'من القلب · إلى الأبد',
  photoStripQuote:
    'وفي وسط كل الأيام العادية... لقينا عمرنا كله سوا.',
  letterEyebrow: 'A LETTER FOR YOU',
  letterTitle: 'رسالة مكتوبة إلك',
  letterSubtitle: 'كلام من القلب، محفوظ جوا هالظرف.',
  letterGreeting: 'إلى حبيبتي...',
  letterParagraphs: [
    'يمكن مش كل يوم بعرف أعبّر عن كل اللي بقلبي بالكلام، بس بدي تعرفي إن وجودك بحياتي هو أجمل نعمة صارت معي.',
    'بحب تفاصيلك الصغيرة، ضحكتك اللي بتغيّر يومي، والسكينة اللي بلاقيها دايمًا بوجودك جنبي.',
    'أنا مش مستني حياة مثالية... أنا مستني نعيش كل أيامنا الجاية سوا، بكل تفاصيلها الحلوة والبسيطة.',
  ],
  futureEyebrow: 'A MESSAGE FROM OUR FUTURE',
  futureTitle: 'إلى عمرنا الجاي سوا',
  futureGreeting: 'حبيبتي...',
  futureMessage:
    'بتخيل بيتنا الصغير، قهوة الصبح، وضحكتنا اللي رح تملي كل زاوية فيه. كل اللي فات كان مجرد بداية، واللي جاي رح نكتبه سوا يوم ورا يوم.',
  futureQuote: '«إنتِ بيتي، وحكايتي اللي ما بتنتهي.»',
  // Set this to a real audio file (e.g. '/audio/voice-note.mp3') when ready.
  // When empty, the player plays a gentle music-box melody instead.
  voiceMessageUrl: '',
  voiceMessageLabel: 'مقطوعة هادئة لذكرى اليوم',
  voiceMessageDurationSeconds: 38,
} as const;

export const IMAGES = {
  sunsetWindowCurtain:
    'https://lh3.googleusercontent.com/aida/ALJJyrCJ7wM4qy24uJAl_svh5c9ww4W42CmEILOoOoDQ2ealWSI42aKAAA4aDjjLhWXxzqVeLGjyKTzULmf4vv-wcBdRkK-lVIhqZabT9W1PMyQfu8nNANqH40GT0NCtN96vM2lQ2jB82zI3z6TV7v9SiNis6TAUpcECwArQMb3amaTbehZ2P9cSvHtbX-0ySUsaxZg9LMaept97QYFfSZw3ER2eKC8gprtZ4h9YotaxLqpJJvviuvI56BaLrXkqG_bId0I',
  roseBookLetter:
    'https://lh3.googleusercontent.com/aida/ALJJyrBgayGCooKn2wdM5kax4iHnULNTsoYvF7Tyl6MJJf7cGhSS68bnPJESxH634mC3_YWpfFTDVMYjP6zoMoNovwZOcLxTD4-shJe48OVWhIOMtmu0KucDxLtqXXkvqSiq4A0zb0KdEap3OW3671sDPJjvHDKLD38cH_OGVAAjlXitVsG_hDI-2rLSoz-GI4SXq4XAPvtrhl2t64bBkyAX7TJqu4dOlH9MNZyIeldMzLglDnzjazn_3UBog-sL',
  candlelitLetterDesk:
    'https://lh3.googleusercontent.com/aida/ALJJyrDv9CaLtWRru_NfpvdE3qCZAyg8XPAiZCZuuCEBq-7uXMc1G9LleC-HziLCFhaIoutvrc_2g_ndij5SUBHWnfcqjlRxmjQChMBCIXC_m_glo5agcAdKpHeubKyXaOa_3R-5ws3vBWUZc4qOY3BQrJdI3XJhcK3KvYOtJh6xPu9Xlr82ibi-Jlf4CDsCVvz9jP869xRD8XPdTTHF_7cbKRoXKkpSpfnCtymL5uwBhSuSxEsnkuCWYmMIJcOxvNvcHA',
  polaroidAlbumDesk:
    'https://lh3.googleusercontent.com/aida/ALJJyrDF4KUzv9aT6f3XLxd9bpJa610J5QmpqM-MvoZ7VI2s-P_A6sn2Svu8ia8LOxSn0qima9jEWbJ-9h--F-r5zTxAXI8Hi1pKBzthFg8PWbVBjc7v7Up9QPjMGD5Ic6dSu2bSgaHybUWcSF61C0HLDtQKh_7QyBSNQumLxc-xptG2JcE-1ZI1bt7ylUoPz5cYO0hr4MICJj6LR2DGUq0P-yV81GXbgA-FqxBFpyPGO5RSLEjm_ZSK8TtiTZLERiCm',
  handWritingLetter:
    'https://lh3.googleusercontent.com/aida/ALJJyrC042wk1B2zxsiZUtwtOjPS6PhOfo5C0srW84_yEvaPqdenHbSTUzJe2HFX0P5uqq28IXsA9YkNlkRuyEIjHf4a17GFUlb8ZvuKG0Th-JzFPNqQLIBEG4Jw4Ydr8RhnxVGg5Z9ijPFRRyd1YsRFtHyCLA8CqQQ-RYuu0-778GmjaUcRLCfBtqoM55J44VUJdw2Qf9RNE6jvtnS_B8Qa1Bx8vgiMS8HP3xzQjPssDBGA2KtHdAFkTSWNh75TOymM',
  engagementRingLinen:
    'https://lh3.googleusercontent.com/aida/ALJJyrDhEijPtkcWiNrWMHu8VsOU4YOkAd6iwlV0t2mvLOngs9Uk6AgNGEHNXccnyJaelbuaQ5Glibjc2UlIyxEUo4VaUJtZxAhSusl-aI3RlFaUAQvXKW8Xjg1wHZqJJwGyj-l4HG8TIkaSZKCqa1M3ruI9U-AVDak-3ND83ehUtqIEn1DjVAg4yK58tixkHkfcdDpn50xbaDcsQ_RlDqkM5R_1nWi43gY7E7YAuWdrERm7GqGg-5hGYtqzE_JmdbJWuA8',
  goldenSunsetSky:
    'https://lh3.googleusercontent.com/aida/ALJJyrDJ7I3hlCpeYMEoArugl7jcbjLskfbHmOySt2RXrIPIitaBtZmyllKRPgZEB4in08aZHlTCTgo8gv8GIgaN1MZYxTeHSc0GUp6isZ-THxxp58zaLfFK0S3D2z8MQ4NvKWxQRMT6M2thzNN2x8or6qkkmOqz5-5MfuOpSdCAj_3plHRKqQcAQulc56ULRwm7bpTjfz4JP-BqD-8oAZSi2cNU9gXRcqMQRFjxmOLTO2wszjYGOpCV-3_bCMTj',
} as const;

export const MEMORIES: MemoryItem[] = [
  {
    id: 'memory-01',
    number: '01',
    title: 'ضوء الغروب الأول',
    date: 'AUTUMN MEMORY',
    note: 'أول مرة حسّيت إن الوقت بيوقف لما نكون سوا.',
    alt: 'ضوء الغروب من النافذة',
    src: IMAGES.sunsetWindowCurtain,
  },
  {
    id: 'memory-02',
    number: '02',
    title: 'وردة وكتاب',
    date: 'QUIET AFTERNOON',
    note: 'تفاصيل صغيرة بتشبهك وبتخلّي أيامي أهدى.',
    alt: 'وردة طبيعية بجانب كتاب',
    src: IMAGES.roseBookLetter,
  },
  {
    id: 'memory-03',
    number: '03',
    title: 'صورنا القديمة',
    date: 'OUR ALBUM',
    note: 'كل صورة إلها حكاية وضحكة ما بتتنسى.',
    alt: 'ألبوم صور قديم',
    src: IMAGES.polaroidAlbumDesk,
  },
  {
    id: 'memory-04',
    number: '04',
    title: 'كلمات على الورق',
    date: 'HANDWRITTEN',
    note: 'كلام ما بنقدر نحكيه دايمًا، بس بنكتبه من القلب.',
    alt: 'يد تكتب رسالة',
    src: IMAGES.handWritingLetter,
  },
  {
    id: 'memory-05',
    number: '05',
    title: 'وعدنا الأجمل',
    date: 'FOREVER PROMISE',
    note: 'اليوم اللي صارت فيه أحلامنا أقرب من أي وقت.',
    alt: 'خاتم الخطوبة على قماش كريمي',
    src: IMAGES.engagementRingLinen,
  },
  {
    id: 'memory-06',
    number: '06',
    title: 'ليلة على ضوء الشموع',
    date: 'MIDNIGHT GLOW',
    note: 'أهدى لحظة لما الدنيا تسكت ويفضل بس صوتنا.',
    alt: 'رسالة على ضوء الشموع',
    src: IMAGES.candlelitLetterDesk,
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-01',
    tabLabel: '01',
    title: 'البداية... أول صدفة',
    date: 'CHAPTER 01',
    img: IMAGES.polaroidAlbumDesk,
    alt: 'ألبوم ذكريات',
    caption:
      'يمكن ما كنا نعرف وقتها شو مخبّي إلنا المستقبل، بس من أول حديث حسّينا إن الحكاية هاي غير عن أي شيء.',
  },
  {
    id: 'chapter-02',
    tabLabel: '02',
    title: 'تفاصيلنا اللي كبرت',
    date: 'CHAPTER 02',
    img: IMAGES.roseBookLetter,
    alt: 'وردة وكتاب ورسالة',
    caption: 'من مكالمة لمكالمة، ومن رسالة لرسالة، صرتِ إنتِ الجزء الأحلى في كل يوم.',
  },
  {
    id: 'chapter-03',
    tabLabel: '03',
    title: 'يوم الوعد',
    date: 'CHAPTER 03',
    img: IMAGES.engagementRingLinen,
    alt: 'خاتم الخطوبة على قماش كريمي',
    caption: 'اليوم اللي صارت فيه أحلامنا وحدة، ووعدنا بعض نكمل الطريق إيد بإيد.',
  },
  {
    id: 'chapter-04',
    tabLabel: '04',
    title: 'واللي جاي أجمل',
    date: 'CHAPTER 04',
    img: IMAGES.goldenSunsetSky,
    alt: 'سماء الغروب الذهبية',
    caption: 'كل صفحة فاتت كانت مجرد مقدمة لأجمل عمر جاي نعيشه سوا.',
  },
];

export const CUTE_KEEPSAKES: CuteKeepsake[] = [
  {
    id: 'keepsake-01',
    tag: 'COUPON · 01',
    frontTitle: 'كوبون قهوة على ذوقك',
    frontHint: 'اضغطي لقلب البطاقة',
    backTitle: 'صالح بأي وقت!',
    backText: 'تطلبي قهوتك المفضلة وأنا أوصلها إلك بأسرع من البرق، بدون أي شروط.',
    accent: 'gold',
  },
  {
    id: 'keepsake-02',
    tag: 'REASON · 02',
    frontTitle: 'ليش ضحكتك غير؟',
    frontHint: 'اضغطي لقلب البطاقة',
    backTitle: 'لأنها بتصلّح يومي',
    backText: 'مهما كان اليوم طويل ومتعب، ضحكة وحدة منك كفيلة تنسيني الدنيا كلها.',
    accent: 'burgundy',
  },
  {
    id: 'keepsake-03',
    tag: 'COUPON · 03',
    frontTitle: 'بطاقة صلح فوري',
    frontHint: 'اضغطي لقلب البطاقة',
    backTitle: 'إنتِ الصح دايمًا',
    backText: 'تُستخدم عند أي نقاش بسيط... الحق معك تلقائيًا والصلح علينا مع شوكولاتة!',
    accent: 'terracotta',
  },
  {
    id: 'keepsake-04',
    tag: 'PROMISE · 04',
    frontTitle: 'مشوار بدون تخطيط',
    frontHint: 'اضغطي لقلب البطاقة',
    backTitle: 'يلا نطلع!',
    backText: 'أول ما تطلبيها، بنطلع مشوار مفاجئ للمكان اللي بتحبيه وقت الغروب.',
    accent: 'gold',
  },
];
