/** Dolna nawigacja. Czyste dane i logika, bez zależności od interfejsu. */

export const NAV_ITEMS = [
  { href: '/learn', label: 'Start' },
  { href: '/moje-frazy', label: 'Moje frazy' },
  { href: '/postepy', label: 'Postępy' },
  { href: '/ustawienia', label: 'Ustawienia' },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]['href'];

/** Zakładki podrzędne (tryby treningu, stare lekcje) należą do „Start”. */
const START_SECTIONS = ['/trening', '/lekcje'];

const isWithin = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

export function isNavActive(pathname: string, href: NavHref): boolean {
  if (isWithin(pathname, href)) return true;
  return href === '/learn' && START_SECTIONS.some((base) => isWithin(pathname, base));
}
