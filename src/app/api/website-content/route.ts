import { NextResponse } from 'next/server';
import {
  getE2EEEncryptedPackage,
  getWebsiteTemplateData,
} from '@/features/template/services/templateService';
import { hasValidOwnerSession, hasValidSession } from '@/lib/auth/session';

export async function GET() {
  const authenticated = await hasValidSession();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const isOwner = await hasValidOwnerSession();
  const e2eePackage = await getE2EEEncryptedPackage(isOwner);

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

  const websiteData = await getWebsiteTemplateData(undefined, {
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
