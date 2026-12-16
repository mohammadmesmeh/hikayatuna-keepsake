import { getPublicGateData, getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';
import { PRIMARY_SITE_ID } from '@/lib/config/sites';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const siteId = PRIMARY_SITE_ID;
  const [isAuthenticated, isOwner, publicGateData] = await Promise.all([
    hasValidSession(siteId),
    hasValidOwnerSession(siteId),
    getPublicGateData(siteId),
  ]);

  // In E2EE mode, decryption requires the browser-held wrappingKey from password entry
  const canPreloadPlaintext = isAuthenticated && !publicGateData.e2eeEnabled;
  const initialWebsiteData = canPreloadPlaintext
    ? await getWebsiteTemplateData(siteId, { includeDrafts: isOwner })
    : null;

  return (
    <WebsiteTemplate
      siteId={siteId}
      publicGateData={publicGateData}
      initialWebsiteData={initialWebsiteData}
      initialAuthenticated={canPreloadPlaintext}
      initialHasSession={isAuthenticated}
      initialIsOwner={canPreloadPlaintext ? isOwner : false}
    />
  );
}
