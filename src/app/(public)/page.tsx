import { getPublicGateData, getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [isAuthenticated, isOwner] = await Promise.all([
    hasValidSession(),
    hasValidOwnerSession(),
  ]);

  const [publicGateData, initialWebsiteData] = await Promise.all([
    getPublicGateData(),
    isAuthenticated
      ? getWebsiteTemplateData(undefined, { includeDrafts: isOwner })
      : Promise.resolve(null),
  ]);

  return (
    <WebsiteTemplate
      publicGateData={publicGateData}
      initialWebsiteData={initialWebsiteData}
      initialAuthenticated={isAuthenticated}
      initialIsOwner={isOwner}
    />
  );
}
