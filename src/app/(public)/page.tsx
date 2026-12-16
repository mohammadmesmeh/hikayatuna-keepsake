import { getPublicGateData, getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [isAuthenticated, isOwner, publicGateData] = await Promise.all([
    hasValidSession(),
    hasValidOwnerSession(),
    getPublicGateData(),
  ]);

  // In E2EE mode, decryption requires the browser-held wrappingKey from password entry
  const canPreloadPlaintext = isAuthenticated && !publicGateData.e2eeEnabled;
  const initialWebsiteData = canPreloadPlaintext
    ? await getWebsiteTemplateData(undefined, { includeDrafts: isOwner })
    : null;

  return (
    <WebsiteTemplate
      publicGateData={publicGateData}
      initialWebsiteData={initialWebsiteData}
      initialAuthenticated={canPreloadPlaintext}
      initialHasSession={isAuthenticated}
      initialIsOwner={canPreloadPlaintext ? isOwner : false}
    />
  );
}
