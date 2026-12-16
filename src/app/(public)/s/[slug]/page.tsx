import { notFound } from 'next/navigation';
import { getPublicGateData, getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';
import { resolveSiteId } from '@/lib/config/sites';

export const dynamic = 'force-dynamic';

interface DemoSitePageProps {
  params: Promise<{ slug: string }>;
}

export default async function DemoSitePage({ params }: DemoSitePageProps) {
  const { slug } = await params;
  const siteId = resolveSiteId(slug);
  if (!siteId) {
    notFound();
  }

  const [isAuthenticated, isOwner, publicGateData] = await Promise.all([
    hasValidSession(siteId),
    hasValidOwnerSession(siteId),
    getPublicGateData(siteId),
  ]);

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
