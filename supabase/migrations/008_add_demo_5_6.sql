-- Seed 2 additional isolated demo instances (demo-5, demo-6)
insert into public.site_settings (
  template_id,
  site_title,
  site_description,
  groom_name_ar,
  groom_name_en,
  bride_name_ar,
  bride_name_en,
  story_start_date,
  love_gate_question,
  love_gate_accept_label,
  love_gate_decline_label,
  love_gate_hints,
  password_gate_eyebrow,
  password_gate_title,
  password_gate_subtitle,
  password_gate_placeholder,
  password_gate_submit_label,
  password_gate_error_message,
  password_hash,
  romantic_intro_eyebrow,
  romantic_intro_title,
  romantic_intro_paragraphs,
  romantic_intro_cta_label
)
select
  d.template_id,
  'حكايتنا | نسخة التجربة ' || d.num,
  'ألبوم ذكريات ورسائل تفاعلية من قلب حكايتنا',
  'مؤمن',
  'Moamen',
  'حبيبتي',
  'My Forever',
  '2024-11-21T00:00:00Z',
  'بتحبيني؟',
  'آه، بحبك ♥',
  'لا',
  array['اختاري بصراحة...', 'الزر هاد خجول شوي، ما بينضغط بسهولة 😉'],
  'PRIVATE KEEPSAKE',
  'كلمة السر بينا',
  'اكتبي كلمة السر الخاصة فينا حتى نفتح ألبوم حكايتنا.',
  'اكتبي كلمة السر...',
  'افتحي الحكاية',
  'كلمة السر غير صحيحة، جربي مرة تانية ♥',
  extensions.crypt('my love', extensions.gen_salt('bf')),
  'BEFORE WE BEGIN',
  'حكاية بتستاهل تنحفظ',
  array['مش كل اللحظات الحلوة بتضل عالذاكرة لحالها...'],
  'يلا نرجع لذكرياتنا ♥'
from (
  values
    ('demo-5', '5'),
    ('demo-6', '6')
) as d(template_id, num)
on conflict (template_id) do nothing;
