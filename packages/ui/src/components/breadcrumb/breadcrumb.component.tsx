'use client';

import React, { Children, cloneElement, isValidElement } from 'react';
import { useBreadcrumbs } from 'react-aria';

import { type BreadcrumbProps } from './breadcrumb.types.js';
import { BreadcrumbItemProps } from './components/breadcrumb-item/breadcrumb-item.types.js';

export function Breadcrumb({ className, children, 'aria-label': ariaLabel = 'Breadcrumb', ...props }: BreadcrumbProps) {
  const { navProps } = useBreadcrumbs(props);
  const items = Children.toArray(children).filter(isValidElement<BreadcrumbItemProps>);

  return (
    <nav className={className} aria-label={ariaLabel} {...navProps}>
      <ol className="m-0 flex list-none p-0">
        {items.map((child, i) =>
          cloneElement(child, {
            isCurrent: i === items.length - 1,
          }),
        )}
      </ol>
    </nav>
  );
}
