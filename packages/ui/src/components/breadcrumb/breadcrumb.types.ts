import { HTMLAttributes, ReactNode } from 'react';

export type BreadcrumbProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * BreadcrumbItem elements, including conditional items
   */
  children: ReactNode;
};
