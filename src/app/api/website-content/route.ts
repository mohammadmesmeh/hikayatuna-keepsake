import { NextResponse } from 'next/server';
import { getWebsiteTemplateData } from '@/features/template/services/templateService';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';

export async function GET() {
  const authenticated = await hasValidSession();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const isOwner = await hasValidOwnerSession();
  const websiteData = await getWebsiteTemplateData(undefined, {
    includeDrafts: isOwner,
  });

  return NextResponse.json(
    { websiteData, isOwner },
    {
      status: 200,
      headers: {
        'Cache-Control': 'private, no-store',
      },
    },
  );
}
