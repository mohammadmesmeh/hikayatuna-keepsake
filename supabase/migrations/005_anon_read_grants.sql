-- Grant SELECT on public content tables to anon and authenticated roles
-- (RLS policies restrict anon/authenticated reads to enabled/published rows only)

grant select on table public.website_sections to anon, authenticated;
grant select on table public.memories to anon, authenticated;
grant select on table public.audio_messages to anon, authenticated;
