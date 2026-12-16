export const PRIMARY_SITE_ID = 'hikayatuna-keepsake-v1';

export const DEMO_SITE_IDS = [
  'demo-1',
  'demo-2',
  'demo-3',
  'demo-4',
  'demo-5',
  'demo-6',
] as const;

export const ALLOWED_SITE_IDS = new Set<string>([PRIMARY_SITE_ID, ...DEMO_SITE_IDS]);

export function resolveSiteId(slug?: string | null): string | null {
  if (!slug || !slug.trim()) {
    return PRIMARY_SITE_ID;
  }
  const normalized = slug.trim().toLowerCase();
  return ALLOWED_SITE_IDS.has(normalized) ? normalized : null;
}

/**
 * Returns the initial `.env` owner password for a given site before the owner
 * configures their private `owner_password_hash` in Supabase.
 */
export function getInitialOwnerPasswordForSite(siteId: string): string {
  switch (siteId) {
    case PRIMARY_SITE_ID:
      return (
        process.env.SITE_OWNER_KEY_PRIMARY?.trim() ||
        process.env.OWNER_EDIT_PASSWORD?.trim() ||
        ''
      );
    case 'demo-1':
      return process.env.SITE_OWNER_KEY_DEMO_1?.trim() || '';
    case 'demo-2':
      return process.env.SITE_OWNER_KEY_DEMO_2?.trim() || '';
    case 'demo-3':
      return process.env.SITE_OWNER_KEY_DEMO_3?.trim() || '';
    case 'demo-4':
      return process.env.SITE_OWNER_KEY_DEMO_4?.trim() || '';
    case 'demo-5':
      return process.env.SITE_OWNER_KEY_DEMO_5?.trim() || '';
    case 'demo-6':
      return process.env.SITE_OWNER_KEY_DEMO_6?.trim() || '';
    default:
      return '';
  }
}
