import { type IconProps } from '@westpac/ui/icon';
import { type ComponentType, useEffect, useState } from 'react';

import { iconAnchorId } from '@/utils/format-string';

import { type IconSearchResult, type IconSearchState } from './search.types';
import { getIconMatchRank, loadIconModule, normalizeIconSearchText } from './search.utils';

export function useIconSearch(normalizedQuery: string, canSearch: boolean, iconPageHref?: string) {
  const [iconSearchState, setIconSearchState] = useState<IconSearchState>({
    query: '',
    results: [],
    loading: false,
  });

  useEffect(() => {
    if (!canSearch || !iconPageHref) {
      setIconSearchState({ query: normalizedQuery, results: [], loading: false });
      return;
    }

    let isCurrentQuery = true;
    setIconSearchState({ query: normalizedQuery, results: [], loading: true });

    loadIconModule().then(
      iconModule => {
        const searchTerm = normalizeIconSearchText(normalizedQuery);
        const iconResults = Object.entries(iconModule)
          .filter(([name]) => name.endsWith('Icon') && name !== 'Icon')
          .map(([name, Icon]) => {
            const label = name.replace(/Icon$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2');
            return {
              href: `${iconPageHref}?tab=design#${iconAnchorId(name)}`,
              Icon: Icon as ComponentType<IconProps>,
              name,
              searchText: normalizeIconSearchText(`${name} ${label}`),
              normalizedName: normalizeIconSearchText(name.replace(/Icon$/, '')),
            };
          })
          .filter(icon => icon.searchText.includes(searchTerm))
          .sort((first, second) => {
            const rankDifference =
              getIconMatchRank(first.normalizedName, searchTerm) - getIconMatchRank(second.normalizedName, searchTerm);
            return rankDifference || first.name.localeCompare(second.name);
          })
          .map(({ href, Icon, name }) => ({ href, Icon, name })) as IconSearchResult[];

        if (isCurrentQuery) {
          setIconSearchState({ query: normalizedQuery, results: iconResults, loading: false });
        }
      },
      () => {
        if (isCurrentQuery) {
          setIconSearchState({ query: normalizedQuery, results: [], loading: false });
        }
      },
    );

    return () => {
      isCurrentQuery = false;
    };
  }, [canSearch, iconPageHref, normalizedQuery]);

  const matchingIcons = iconSearchState.query === normalizedQuery ? iconSearchState.results : [];
  const isSearchingIcons = canSearch && (iconSearchState.query !== normalizedQuery || iconSearchState.loading);

  return { matchingIcons, isSearchingIcons };
}
