import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  const searchParams = request.nextUrl.searchParams;
  const targetUrl = searchParams.get('url') || searchParams.get('target') || searchParams.get('dest');

  if (!targetUrl) {
    const baseUrl = request.nextUrl.origin || 'https://affiliflow-ai.vercel.app';
    return NextResponse.redirect(baseUrl, 307);
  }

  let finalDestination = targetUrl.trim();
  if (!finalDestination.startsWith('http://') && !finalDestination.startsWith('https://')) {
    finalDestination = 'https://' + finalDestination;
  }

  const utmSource = searchParams.get('utm_source');
  const utmMedium = searchParams.get('utm_medium') || 'smart_link';
  const utmCampaign = searchParams.get('utm_campaign') || 'affiliflow';

  try {
    const urlObj = new URL(finalDestination);
    if (utmSource && !urlObj.searchParams.has('utm_source')) {
      urlObj.searchParams.set('utm_source', utmSource);
    }
    if (!urlObj.searchParams.has('utm_medium')) {
      urlObj.searchParams.set('utm_medium', utmMedium);
    }
    if (!urlObj.searchParams.has('utm_campaign')) {
      urlObj.searchParams.set('utm_campaign', utmCampaign);
    }
    finalDestination = urlObj.toString();
  } catch {
    // Keep finalDestination as is if URL parsing fails
  }

  return NextResponse.redirect(finalDestination, 307);
}
