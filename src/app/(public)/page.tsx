import { getWebsiteTemplateData, WebsiteTemplate } from '@/features/template';

export default async function HomePage() {
  const websiteData = await getWebsiteTemplateData();
  return <WebsiteTemplate data={websiteData} />;
}
