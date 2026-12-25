import { HIDDEN_PAGES, NAV_SECTIONS } from '@/config/nav-config';

const PAGES = [...NAV_SECTIONS.flatMap((section) => section.items), ...HIDDEN_PAGES];
const LONGEST_FIRST = PAGES.toSorted((a, b) => b.url.length - a.url.length);

/** The menu page a path belongs to, so a detail page counts as its list page. */
export function pageForPath(path = '') {
  const [pathname] = path.split('?');
  return LONGEST_FIRST.find(({ url }) => pathname === url || pathname.startsWith(`${url}/`));
}

export function canOpenPath(roleId, path) {
  const page = pageForPath(path);
  return !page || page.roles.includes(roleId);
}

export function sectionsForRole(roleId) {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.roles.includes(roleId))
  })).filter((section) => section.items.length > 0);
}

/** The menu section a page is listed under. */
export function sectionForPage(page) {
  return NAV_SECTIONS.find((section) => section.items.includes(page));
}
