import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { isUserAllowed } from '@/lib/access';

// Definiujemy trasy publiczne (dostępne bez logowania)
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/brak-dostepu',
]);

const isAccessDeniedRoute = createRouteMatcher(['/brak-dostepu']);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();

  // Aplikacja prywatna: zalogowane konto spoza listy ALLOWED_USER_IDS nie wejdzie dalej.
  if (
    userId &&
    !isAccessDeniedRoute(req) &&
    !isUserAllowed(
      userId,
      process.env.ALLOWED_USER_IDS,
      process.env.NODE_ENV === 'production'
    )
  ) {
    return NextResponse.redirect(new URL('/brak-dostepu', req.url));
  }

  if (userId && req.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/learn', req.url));
  }

  // Standardowa ochrona pozostałych tras
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Blokuj wszystko poza plikami statycznymi (_next, images, css...)
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Zawsze uruchamiaj dla tras API
    '/(api|trpc)(.*)',
  ],
};