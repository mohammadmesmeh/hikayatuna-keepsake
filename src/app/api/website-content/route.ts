import { NextResponse } from 'next/server';
import {
  getE2EEEncryptedPackage,
  getWebsiteTemplateData,
} from '@/features/template/services/templateService';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';
import { resolveSiteId } from '@/lib/config/sites';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const siteId = resolveSiteId(searchParams.get('siteId'));
  if (!siteId) {
    return NextResponse.json({ error: 'Invalid siteId' }, { status: 400 });
  }

  const authenticated = await hasValidSession(siteId);
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const isOwner = await hasValidOwnerSession(siteId);
  const e2eePackage = await getE2EEEncryptedPackage(siteId, isOwner);

  if (e2eePackage) {
    return NextResponse.json(
      { e2eeEnabled: true, e2eePackage, isOwner },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      },
    );
  }

  const websiteData = await getWebsiteTemplateData(siteId, {
    includeDrafts: isOwner,
  });

  return NextResponse.json(
    { e2eeEnabled: false, websiteData, isOwner },
    {
      status: 200,
      headers: {
        'Cache-Control': 'private, no-store',
      },
    },
  );
}
