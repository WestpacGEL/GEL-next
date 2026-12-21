export const RESULTS_PER_PAGE = 10;
export const ICON_RESULTS_PER_PAGE = 10;
export const MIN_SEARCH_LENGTH = 3;

type IconModule = typeof import('@westpac/ui/icon');

let iconModulePromise: Promise<IconModule> | undefined;

export function loadIconModule() {
  iconModulePromise ??= import('@westpac/ui/icon');
  return iconModulePromise;
}

export function normalizeIconSearchText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function getIconMatchRank(name: string, searchTerm: string) {
  if (name === searchTerm) return 0;
  if (name.startsWith(searchTerm)) return 1;
  return 2;
}
