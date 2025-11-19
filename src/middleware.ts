import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/c/:path*', '/camp/:path*'],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log(`[MIDDLEWARE] 🔥 INTERCEPTED: ${pathname}`);

  // Rotas de cloaking (/c/[slug])
  if (pathname.startsWith('/c/')) {
    const slug = pathname.replace('/c/', '');
    console.log(`[MIDDLEWARE] 🎯 Cloaking route | Slug: ${slug}`);
    
    if (!slug) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    try {
      // Construir URL da API
      const apiUrl = new URL('/api/campaign-tracking', request.url);
      apiUrl.searchParams.set('slug', slug);
      
      // Copiar UTM params
      request.nextUrl.searchParams.forEach((value, key) => {
        apiUrl.searchParams.set(key, value);
      });
      
      console.log(`[MIDDLEWARE] 🔍 Calling: ${apiUrl.pathname}${apiUrl.search}`);
      
      // Chamar API
      const response = await fetch(apiUrl.toString(), {
        headers: {
          'user-agent': request.headers.get('user-agent') || '',
          'x-forwarded-for': request.headers.get('x-forwarded-for') || request.ip || '',
          'referer': request.headers.get('referer') || '',
          'accept-language': request.headers.get('accept-language') || '',
          'accept': request.headers.get('accept') || '',
          'accept-encoding': request.headers.get('accept-encoding') || '',
        },
      });

      if (!response.ok) {
        console.log(`[MIDDLEWARE] ❌ API failed: ${response.status}`);
        return NextResponse.redirect(new URL('/', request.url));
      }

      const data = await response.json();
      
      if (data.redirectUrl) {
        console.log(`[MIDDLEWARE] ✅ Redirecting to: ${data.redirectUrl}`);
        return NextResponse.redirect(data.redirectUrl);
      }

      console.log(`[MIDDLEWARE] ❌ No redirect URL`);
      return NextResponse.redirect(new URL('/', request.url));
      
    } catch (error) {
      console.error('[MIDDLEWARE] 💥 Error:', error);
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Rotas de tracking (/camp/[campaignId])
  if (pathname.startsWith('/camp/')) {
    const campaignId = pathname.replace('/camp/', '');
    console.log(`[MIDDLEWARE] 🎯 Campaign route | ID: ${campaignId}`);
    
    if (!campaignId) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    try {
      const apiUrl = new URL('/api/campaign-tracking', request.url);
      apiUrl.searchParams.set('campaignId', campaignId);
      
      request.nextUrl.searchParams.forEach((value, key) => {
        apiUrl.searchParams.set(key, value);
      });
      
      const response = await fetch(apiUrl.toString(), {
        headers: {
          'user-agent': request.headers.get('user-agent') || '',
          'x-forwarded-for': request.headers.get('x-forwarded-for') || request.ip || '',
          'referer': request.headers.get('referer') || '',
          'accept-language': request.headers.get('accept-language') || '',
          'accept': request.headers.get('accept') || '',
          'accept-encoding': request.headers.get('accept-encoding') || '',
        },
      });

      if (!response.ok) {
        return NextResponse.redirect(new URL('/', request.url));
      }

      const data = await response.json();
      
      if (data.redirectUrl) {
        return NextResponse.redirect(data.redirectUrl);
      }

      return NextResponse.redirect(new URL('/', request.url));
      
    } catch (error) {
      console.error('[MIDDLEWARE] 💥 Error:', error);
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}