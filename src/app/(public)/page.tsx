import { getPublicGateData, getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';
import { hasValidSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const isAuthenticated = await hasValidSession();
  const [publicGateData, initialWebsiteData] = await Promise.all([
    getPublicGateData(),
    isAuthenticated ? getWebsiteTemplateData() : Promise.resolve(null),
  ]);

  return (
    <WebsiteTemplate
      publicGateData={publicGateData}
      initialWebsiteData={initialWebsiteData}
      initialAuthenticated={isAuthenticated}
    />
  );
}
