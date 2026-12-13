-- Grant full table access to service_role for server-only admin writes
-- (Required when tables are created without default privileges for service_role)

grant usage on schema public to service_role;
grant all on table public.site_settings to service_role;
grant all on table public.website_sections to service_role;
grant all on table public.memories to service_role;
grant all on table public.audio_messages to service_role;
