export type AdminSection = {
  href: string;
  label: string;
};

export const ADMIN_SECTIONS: readonly AdminSection[] = [
  {
    href: '/admin',
    label: 'Dashboard',
  },
  {
    href: '/admin/rocas',
    label: 'Rocas',
  },
];

/** La sección más específica gana: /admin/rocas/granito pertenece a Rocas, no a Dashboard. */
export function sectionFor(pathname: string): AdminSection {
  const matches = ADMIN_SECTIONS.filter(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
  return matches.reduce<AdminSection>(
    (best, section) => (section.href.length > best.href.length ? section : best),
    ADMIN_SECTIONS[0],
  );
}
