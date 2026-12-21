import { type IconProps } from '@westpac/ui/icon';
import { type ComponentType } from 'react';

export type SearchResult = {
  context?: string;
  href: string;
  label: string;
  pageHref: string;
  searchText: string;
  titleText: string;
  tab?: string;
};

export type IconSearchResult = {
  href: string;
  Icon: ComponentType<IconProps>;
  name: string;
};

export type IconSearchState = {
  query: string;
  results: IconSearchResult[];
  loading: boolean;
};

export type SearchContextValue = {
  openSearch: () => void;
};

export type SearchResultsProps = {
  normalizedQuery: string;
  canSearch: boolean;
  matchingResults: SearchResult[];
  matchingIcons: IconSearchResult[];
  pageResults: SearchResult[];
  pageIcons: IconSearchResult[];
  currentPage: number;
  currentIconPage: number;
  totalPages: number;
  totalIconPages: number;
  isSearchingIcons: boolean;
  onPageChange: (page: number) => void;
  onIconPageChange: (page: number) => void;
  onResultSelect: () => void;
};
