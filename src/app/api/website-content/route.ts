import { NextResponse } from 'next/server';
import { getWebsiteTemplateData } from '@/features/template/services/templateService';
import { hasValidSession } from '@/lib/auth/session';

export async function GET() {
  const authenticated = await hasValidSession();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const websiteData = await getWebsiteTemplateData();
  return NextResponse.json(websiteData, {
    status: 200,
    headers: {
      'Cache-Control': 'private, no-store',
    },
  });
}
