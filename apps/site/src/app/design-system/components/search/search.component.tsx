'use client';

import { Button, Input, Label, Modal, ModalBody, Pagination } from '@westpac/ui';
import { SearchIcon, type IconProps } from '@westpac/ui/icon';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  type ComponentType,
  createContext,
  type MutableRefObject,
  type ReactNode,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useOverlayTriggerState } from 'react-stately';

import { iconAnchorId } from '@/utils/format-string';

import { useSidebar } from '../sidebar/sidebar.context';

export type SearchResult = {
  context?: string;
  href: string;
  label: string;
  pageHref: string;
  searchText: string;
  titleText: string;
  tab?: string;
};

const RESULTS_PER_PAGE = 10;
const ICON_RESULTS_PER_PAGE = 10;
const MIN_SEARCH_LENGTH = 3;

type IconSearchResult = {
  href: string;
  Icon: ComponentType<IconProps>;
  name: string;
};

type IconSearchState = {
  query: string;
  results: IconSearchResult[];
  loading: boolean;
};

type IconModule = typeof import('@westpac/ui/icon');

let iconModulePromise: Promise<IconModule> | undefined;

function loadIconModule() {
  iconModulePromise ??= import('@westpac/ui/icon');
  return iconModulePromise;
}

function normalizeIconSearchText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getIconMatchRank(name: string, searchTerm: string) {
  if (name === searchTerm) return 0;
  if (name.startsWith(searchTerm)) return 1;
  return 2;
}

type SearchContextValue = {
  openSearch: () => void;
};

const SearchContext = createContext<SearchContextValue | null>(null);

function SearchNavigationFocus({ pendingFocusRef }: { pendingFocusRef: MutableRefObject<boolean> }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentLocation = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    const focusDestination = () => {
      if (!pendingFocusRef.current) {
        return;
      }

      requestAnimationFrame(() => {
        const headingId = decodeURIComponent(window.location.hash.slice(1));
        const destination = (headingId && document.getElementById(headingId)) || document.getElementById('content');
        pendingFocusRef.current = false;
        destination?.focus();
      });
    };

    focusDestination();
    window.addEventListener('hashchange', focusDestination);
    return () => window.removeEventListener('hashchange', focusDestination);
  }, [currentLocation, pendingFocusRef]);

  return null;
}

export function SearchProvider({ children, results }: { children: ReactNode; results: SearchResult[] }) {
  const state = useOverlayTriggerState({});
  const { setOpen } = useSidebar();
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentIconPage, setCurrentIconPage] = useState(1);
  const [iconSearchState, setIconSearchState] = useState<IconSearchState>({ query: '', results: [], loading: false });
  const [portalContainer, setPortalContainer] = useState<Element>();
  const pendingFocusRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const canSearch = normalizedQuery.length >= MIN_SEARCH_LENGTH;
  const iconPageHref = results.find(
    result => !result.context && result.pageHref.endsWith('/foundation/icon'),
  )?.pageHref;
  let resultsContent: ReactNode;

  useEffect(() => {
    if (state.isOpen) {
      inputRef.current?.focus();
    }
  }, [state.isOpen]);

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
          .map(({ href, Icon, name }) => ({ href, Icon, name }));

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

  const matchingResults = useMemo(() => {
    if (!canSearch) {
      return [];
    }

    const matches = results.filter(
      result =>
        (!result.context && result.titleText.toLowerCase().includes(normalizedQuery)) ||
        result.searchText.toLowerCase().includes(normalizedQuery),
    );
    const seenTargets = new Set<string>();

    return matches
      .filter(result => {
        if (seenTargets.has(result.href)) {
          return false;
        }
        seenTargets.add(result.href);
        return true;
      })
      .sort((first, second) => {
        const getRank = (result: SearchResult) => {
          if (!result.context && result.titleText.toLowerCase().includes(normalizedQuery)) {
            return 0;
          }
          if (result.context && result.searchText.toLowerCase().includes(normalizedQuery)) {
            return 1;
          }
          return 2;
        };

        return getRank(first) - getRank(second);
      });
  }, [canSearch, normalizedQuery, results]);
  const totalPages = Math.ceil(matchingResults.length / RESULTS_PER_PAGE);
  const pageResults = matchingResults.slice((currentPage - 1) * RESULTS_PER_PAGE, currentPage * RESULTS_PER_PAGE);
  const matchingIcons = iconSearchState.query === normalizedQuery ? iconSearchState.results : [];
  const isSearchingIcons = canSearch && (iconSearchState.query !== normalizedQuery || iconSearchState.loading);
  const totalIconPages = Math.ceil(matchingIcons.length / ICON_RESULTS_PER_PAGE);
  const pageIcons = matchingIcons.slice(
    (currentIconPage - 1) * ICON_RESULTS_PER_PAGE,
    currentIconPage * ICON_RESULTS_PER_PAGE,
  );
  const handleResultSelect = () => {
    pendingFocusRef.current = true;
    setOpen(false);
    state.close();
  };

  if (!normalizedQuery) {
    resultsContent = (
      <p className="py-3 typography-body-10 text-text-muted">Enter a search term to find pages and guidance.</p>
    );
  } else if (!canSearch) {
    resultsContent = (
      <p className="py-3 typography-body-10 text-text-muted">Type at least {MIN_SEARCH_LENGTH} characters to search.</p>
    );
  } else {
    resultsContent = (
      <>
        <p className="pb-2 typography-body-11 text-text-muted">
          {matchingResults.length + matchingIcons.length} results ({matchingResults.length} pages
          {isSearchingIcons ? ', searching icons' : `, ${matchingIcons.length} icons`})
        </p>
        {matchingResults.length > 0 && (
          <section aria-label={`Pages, ${matchingResults.length} results`}>
            <h4 className="pb-1 typography-body-10 font-bold">Pages</h4>
            <ul aria-label="Search results" className="divide-y divide-border-muted-soft">
              {pageResults.map((result, index) => (
                <li key={`${result.href}-${result.context ?? 'page'}-${index}`}>
                  <Link
                    className="block rounded px-3 py-3 text-text-body hover:bg-surface-muted-faint focus-visible:focus-outline"
                    href={result.href}
                    onClick={handleResultSelect}
                  >
                    <span className="block typography-body-10 font-bold">{result.label}</span>
                    {result.context && (
                      <span className="mt-1 block typography-body-11 text-text-muted">{result.context}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {totalPages > 1 && (
              <Pagination
                aria-label="Page search results"
                className="mt-4"
                current={currentPage}
                onChange={setCurrentPage}
                totalPages={totalPages}
              />
            )}
          </section>
        )}
        {isSearchingIcons && <p className="py-3 typography-body-10 text-text-muted">Searching icons...</p>}
        {matchingIcons.length > 0 && (
          <section aria-label={`Icons, ${matchingIcons.length} results`} className="mt-5">
            <h4 className="pb-1 typography-body-10 font-bold">Icons</h4>
            <ul aria-label="Icon search results" className="divide-y divide-border-muted-soft">
              {pageIcons.map(({ href, Icon, name }) => (
                <li key={name}>
                  <Link
                    className="flex items-center gap-3 rounded px-3 py-3 text-text-body hover:bg-surface-muted-faint focus-visible:focus-outline"
                    href={href}
                    onClick={handleResultSelect}
                  >
                    <Icon aria-hidden="true" className="size-6 shrink-0" color="muted" />
                    <span className="typography-body-10 font-bold">{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {totalIconPages > 1 && (
              <Pagination
                aria-label="Icon search results"
                className="mt-4"
                current={currentIconPage}
                onChange={setCurrentIconPage}
                totalPages={totalIconPages}
              />
            )}
          </section>
        )}
        {!matchingResults.length && !matchingIcons.length && !isSearchingIcons && (
          <p className="py-3 typography-body-10 text-text-muted">No results found.</p>
        )}
      </>
    );
  }

  return (
    <SearchContext.Provider
      value={{
        openSearch: () => {
          setQuery('');
          setCurrentPage(1);
          setCurrentIconPage(1);
          setPortalContainer(document.querySelector('[data-brand]') ?? document.body);
          state.open();
        },
      }}
    >
      <Suspense fallback={null}>
        <SearchNavigationFocus pendingFocusRef={pendingFocusRef} />
      </Suspense>
      {children}
      <Modal
        aria-label="Search GEL Design System"
        className="!top-2 max-h-[calc(100dvh-2rem)] overflow-hidden"
        isDismissable
        portalContainer={portalContainer}
        size="md"
        state={state}
        title="Search GEL Design System"
        zIndex={1100}
      >
        <ModalBody className="flex max-h-[calc(100dvh-12rem)] min-h-0 flex-col gap-4 overflow-y-auto bg-background-white p-7">
          <div className="flex flex-col">
            <Label htmlFor="design-system-search" size="small">
              Search pages, guidance, and icons
            </Label>
            <Input
              autoFocus
              className="w-full"
              id="design-system-search"
              onChange={event => {
                setQuery(event.target.value);
                setCurrentPage(1);
                setCurrentIconPage(1);
              }}
              onKeyDown={event => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  resultsRef.current?.querySelector('a')?.focus();
                }
              }}
              placeholder="Search the GEL design system"
              ref={inputRef}
              type="search"
              value={query}
            />
          </div>
          <div aria-live="polite" className="min-h-12 overflow-y-auto" ref={resultsRef}>
            {resultsContent}
          </div>
        </ModalBody>
      </Modal>
    </SearchContext.Provider>
  );
}

export function SearchTrigger({ className }: { className?: string }) {
  const context = useContext(SearchContext);

  if (!context) {
    throw new Error('SearchTrigger must be rendered inside SearchProvider');
  }

  return (
    <Button className={className} iconBefore={SearchIcon} look="faint" onClick={context.openSearch} soft>
      Search
    </Button>
  );
}
