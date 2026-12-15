/** Shared collapsed sidebar dimensions — keep in sync across menu components */
export const SIDE_MENU_COLLAPSED_BTN =
  "h-12 w-12 shrink-0 rounded-xl";
export const SIDE_MENU_COLLAPSED_ICON = "[&_svg]:size-[22px]";

/** Match list routes and their add/edit siblings (e.g. /admin/product/list + /admin/product/:id). */
export function isMenuPathActive(menuPath: string, pathname: string): boolean {
  if (pathname === menuPath || pathname.startsWith(`${menuPath}/`)) {
    return true;
  }

  if (!menuPath.endsWith("/list")) return false;

  const base = menuPath.slice(0, -"/list".length);
  if (pathname === base || pathname === `${base}/`) return true;

  const basePrefix = `${base}/`;
  if (!pathname.startsWith(basePrefix)) return false;

  const nextSegment = pathname.slice(basePrefix.length).split("/")[0];
  return Boolean(nextSegment) && !nextSegment.includes("-");
}
