'use client';

import { Pagination } from '@westpac/ui';
import Link from 'next/link';

import { type SearchResultsProps } from './search.types';
import { MIN_SEARCH_LENGTH } from './search.utils';

export function SearchResults({
  normalizedQuery,
  canSearch,
  matchingResults,
  matchingIcons,
  pageResults,
  pageIcons,
  currentPage,
  currentIconPage,
  totalPages,
  totalIconPages,
  isSearchingIcons,
  onPageChange,
  onIconPageChange,
  onResultSelect,
}: SearchResultsProps) {
  if (!normalizedQuery) {
    return <p className="py-3 typography-body-10 text-text-muted">Enter a search term to find pages and guidance.</p>;
  }

  if (!canSearch) {
    return (
      <p className="py-3 typography-body-10 text-text-muted">Type at least {MIN_SEARCH_LENGTH} characters to search.</p>
    );
  }

  return (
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
                  onClick={onResultSelect}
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
              onChange={onPageChange}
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
                  onClick={onResultSelect}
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
              onChange={onIconPageChange}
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
