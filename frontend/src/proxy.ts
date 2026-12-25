import { NextResponse, type NextRequest } from 'next/server';

// Django's 404 middleware only sees backend requests. Resolve admin-managed
// redirects before Next.js renders public pages, preserving the configured 301/302.
export async function proxy(request: NextRequest) {
  if (!['GET', 'HEAD'].includes(request.method)) return NextResponse.next();
  const base = process.env.INTERNAL_API_URL || 'http://127.0.0.1:8001/api/v1';
  try {
    const response = await fetch(`${base}/redirects/resolve/?path=${encodeURIComponent(request.nextUrl.pathname)}`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return NextResponse.next();
    const data = await response.json() as { new_path?: string; status_code?: number };
    if (![301, 302].includes(data.status_code || 0) || !data.new_path?.startsWith('/')
      || data.new_path.startsWith('//') || /[\\\u0000-\u001f]/.test(data.new_path)) return NextResponse.next();
    const destination = new URL(data.new_path, request.url);
    // nginx supplies the public Host/protocol; the application port is private.
    // Next.js Proxy requires an absolute Location, including behind a proxy.
    const host = request.headers.get('host');
    const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();
    if (host) {
      // Assigning URL.host without a port retains any existing internal port.
      destination.port = '';
      destination.host = host;
    }
    if (protocol === 'https' || protocol === 'http') destination.protocol = `${protocol}:`;
    if (destination.pathname.replace(/\/$/, '') === request.nextUrl.pathname.replace(/\/$/, '')) return NextResponse.next();
    if (!destination.search) destination.search = request.nextUrl.search;
    return NextResponse.redirect(destination, data.status_code);
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/((?!api|admin|_next|images|media|static|favicon.ico|robots.txt|sitemap.xml|indexnow-key.txt).*)'],
};
