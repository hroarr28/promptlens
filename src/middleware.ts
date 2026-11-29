import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { readSupabasePublicEnv } from '@/lib/supabase/env'

function fallbackResponse(request: NextRequest, pathname: string) {
  // If we cannot check the session, keep auth pages available and
  // send dashboard traffic to login rather than crashing the request.
  if (pathname.startsWith('/dashboard')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return NextResponse.next({ request })
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  try {
    const supabaseEnv = readSupabasePublicEnv()
    if (!supabaseEnv) {
      console.error(
        'Auth middleware: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid.',
      )
      return fallbackResponse(request, pathname)
    }

    let supabaseResponse = NextResponse.next({ request })

    const supabase = createServerClient(supabaseEnv.url, supabaseEnv.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    })

    // Use getUser() not getSession() for server-side auth
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (pathname.startsWith('/dashboard') && !user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    // Allow /signup/verify without redirecting authenticated users
    if (pathname === '/signup/verify') {
      return supabaseResponse
    }

    if ((pathname === '/login' || pathname === '/signup') && user) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    return supabaseResponse
  } catch (error) {
    console.error('Auth middleware failed; continuing without a session check.', error)
    return fallbackResponse(request, pathname)
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup', '/signup/verify'],
}
