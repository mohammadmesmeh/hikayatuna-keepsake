import { DEFAULT_WEBSITE_DATA } from '../data/defaultTemplateData';
import type { WebsiteTemplateData } from '../types/template.types';

/**
 * Resolves template data for rendering.
 * Currently serves static demo data; in the future this can fetch
 * customer-specific records from a database or API by slug/domain.
 */
export async function getWebsiteTemplateData(
  slug?: string,
): Promise<WebsiteTemplateData> {
  void slug;
  return DEFAULT_WEBSITE_DATA;
}
