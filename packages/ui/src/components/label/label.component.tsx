'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';

import { useBreakpoint } from '../../hook/breakpoints.hook.js';
import { resolveResponsiveVariant } from '../../utils/breakpoint.util.js';

import { styles } from './label.styles.js';
import { type LabelProps } from './label.types.js';

export function Label({
  className,
  tag: Tag = 'label',
  spacing = 'medium',
  srOnly,
  children,
  size = 'medium',
  ...props
}: LabelProps) {
  const breakpoint = useBreakpoint();

  return (
    <Tag
      className={twMerge(
        styles({
          className,
          spacing: resolveResponsiveVariant(spacing, breakpoint),
          size: resolveResponsiveVariant(size, breakpoint),
        }),
        srOnly && 'sr-only',
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
