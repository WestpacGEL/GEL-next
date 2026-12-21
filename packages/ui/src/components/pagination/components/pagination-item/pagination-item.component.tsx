import React, { ElementType } from 'react';
import { AriaButtonOptions, mergeProps, useButton, useFocusRing } from 'react-aria';

import { styles } from './pagination-item.styles.js';
import { type PaginationItemProps } from './pagination-item.types.js';

/**
 * @private
 */
export function PaginationItem({
  className,
  firstItem = false,
  lastItem = false,
  tag: Tag = 'a',
  children,
  active,
  disabled = false,
  ...props
}: PaginationItemProps) {
  const ref = React.useRef(null);
  const elementType = typeof Tag === 'string' ? Tag : 'a';
  const { focusProps, isFocusVisible } = useFocusRing();
  const { buttonProps } = useButton(
    {
      ...props,
      elementType,
      isDisabled: disabled,
    } as AriaButtonOptions<ElementType>,
    ref,
  );

  const finalButtonProps = mergeProps(focusProps, buttonProps);

  return (
    <Tag
      ref={ref}
      className={styles({ className, firstItem, lastItem, active, disabled, isFocusVisible })}
      {...finalButtonProps}
      aria-disabled={disabled ? 'true' : 'false'}
      aria-current={active ? 'page' : undefined}
      {...(Tag === 'button' && { disabled, type: 'button' })}
    >
      {children}
    </Tag>
  );
}
