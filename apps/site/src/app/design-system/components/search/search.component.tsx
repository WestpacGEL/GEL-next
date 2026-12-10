'use client';

import { Button, Input, InputGroup, Modal, ModalBody } from '@westpac/ui';
import { ClearIcon, SearchIcon } from '@westpac/ui/icon';
import { usePathname, useSearchParams } from 'next/navigation';
import {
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

import { useSidebar } from '../sidebar/sidebar.context';

import { SearchResults } from './search-results.component';
import { type SearchContextValue, type SearchResult } from './search.types';
import { ICON_RESULTS_PER_PAGE, MIN_SEARCH_LENGTH, RESULTS_PER_PAGE } from './search.utils';
import { useIconSearch } from './use-icon-search';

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

      pendingFocusRef.current = false;
      requestAnimationFrame(() => {
        const headingId = decodeURIComponent(window.location.hash.slice(1));
        const destination = (headingId && document.getElementById(headingId)) || document.getElementById('content');
        if (!destination) {
          return;
        }

        destination.focus({ preventScroll: true });
        destination.scrollIntoView({ block: 'start', behavior: 'smooth' });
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
  const [portalContainer, setPortalContainer] = useState<Element>();
  const pendingFocusRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const canSearch = normalizedQuery.length >= MIN_SEARCH_LENGTH;
  const iconPageHref = results.find(
    result => !result.context && result.pageHref.endsWith('/foundation/icon'),
  )?.pageHref;
  const { matchingIcons, isSearchingIcons } = useIconSearch(normalizedQuery, canSearch, iconPageHref);

  useEffect(() => {
    if (state.isOpen) {
      inputRef.current?.focus();
    }
  }, [state.isOpen]);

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

  const handleClearSearch = () => {
    setQuery('');
    setCurrentPage(1);
    setCurrentIconPage(1);
    inputRef.current?.focus();
  };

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
            <InputGroup
              label="Search pages, guidance, and icons"
              before={{ icon: SearchIcon }}
              after={
                query
                  ? {
                      inset: true,
                      element: (
                        <Button
                          aria-label="Clear search"
                          iconAfter={ClearIcon}
                          iconColor="muted"
                          look="link"
                          onClick={handleClearSearch}
                        />
                      ),
                    }
                  : undefined
              }
            >
              <Input
                autoFocus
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
                type="text"
                value={query}
              />
            </InputGroup>
          </div>
          <div aria-live="polite" className="min-h-12 overflow-y-auto" ref={resultsRef}>
            <SearchResults
              normalizedQuery={normalizedQuery}
              canSearch={canSearch}
              matchingResults={matchingResults}
              matchingIcons={matchingIcons}
              pageResults={pageResults}
              pageIcons={pageIcons}
              currentPage={currentPage}
              currentIconPage={currentIconPage}
              totalPages={totalPages}
              totalIconPages={totalIconPages}
              isSearchingIcons={isSearchingIcons}
              onPageChange={setCurrentPage}
              onIconPageChange={setCurrentIconPage}
              onResultSelect={handleResultSelect}
            />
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
