import React from 'react';
import { AriaButtonOptions, AriaLinkOptions, mergeProps, useButton, useFocusRing, useLink } from 'react-aria';

import { styles } from './pagination-item.styles.js';
import { type PaginationItemProps } from './pagination-item.types.js';

function PaginationButtonItem({
  className,
  firstItem = false,
  lastItem = false,
  children,
  active,
  disabled = false,
  ...props
}: Omit<PaginationItemProps, 'tag'>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const { focusProps, isFocusVisible } = useFocusRing();
  const { buttonProps } = useButton(
    {
      ...props,
      elementType: 'button',
      isDisabled: disabled,
    } as AriaButtonOptions<'button'>,
    ref,
  );

  const finalButtonProps = mergeProps(focusProps, buttonProps);

  return (
    <button
      ref={ref}
      className={styles({ className, firstItem, lastItem, active, disabled, isFocusVisible })}
      {...finalButtonProps}
      disabled={disabled}
      type="button"
      aria-disabled={disabled ? 'true' : 'false'}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </button>
  );
}

type PaginationLinkItemProps = Omit<PaginationItemProps, 'tag'> & {
  tag?: Exclude<PaginationItemProps['tag'], 'button'>;
};

function PaginationLinkItem({
  className,
  firstItem = false,
  lastItem = false,
  tag: Tag = 'a',
  children,
  active,
  disabled = false,
  ...props
}: PaginationLinkItemProps) {
  const ref = React.useRef<HTMLAnchorElement>(null);
  const elementType = typeof Tag === 'string' ? Tag : 'a';
  const href = 'href' in props ? props.href : undefined;
  const resolvedHref = disabled ? undefined : href;
  const { focusProps, isFocusVisible } = useFocusRing();
  const { linkProps } = useLink(
    {
      ...props,
      elementType,
      href: typeof resolvedHref === 'string' ? resolvedHref : undefined,
      isDisabled: disabled,
    } as AriaLinkOptions,
    ref,
  );

  // Custom components (e.g. NextLink) resolve their own href, so keep it untransformed by RouterProvider's useHref
  const customComponentProps = typeof Tag === 'string' ? {} : { href: resolvedHref };
  const finalLinkProps = mergeProps({ href: resolvedHref }, linkProps, focusProps, customComponentProps);

  return (
    <Tag
      ref={ref}
      className={styles({ className, firstItem, lastItem, active, disabled, isFocusVisible })}
      {...finalLinkProps}
      aria-disabled={disabled ? 'true' : undefined}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * @private
 */
export function PaginationItem({ tag = 'a', ...props }: PaginationItemProps) {
  if (tag === 'button') {
    return <PaginationButtonItem {...props} />;
  }

  return <PaginationLinkItem tag={tag} {...props} />;
}
