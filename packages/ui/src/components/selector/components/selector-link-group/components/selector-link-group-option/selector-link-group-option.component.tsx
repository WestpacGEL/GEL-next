'use client';

import React, { Ref, forwardRef, useContext, useId } from 'react';
import { mergeProps, useFocusRing, useLink, useObjectRef } from 'react-aria';

import { FlexiCell } from '../../../../../../index.js';
import { ArrowRightIcon } from '../../../../../icon/index.js';
import { SelectorLinkContext } from '../../selector-link-group.component.js';

import { styles as SelectorLinkGroupOptionStyles } from './selector-link-group-option.styles.js';
import { type SelectorLinkGroupOptionProps } from './selector-link-group-option.types.js';

function BaseSelectorLinkGroupOption(
  {
    className,
    children,
    withBorder = true,
    withArrow,
    after,
    before,
    isDisabled = false,
    href,
    ...props
  }: SelectorLinkGroupOptionProps,
  ref: Ref<HTMLElement>,
) {
  const id = useId();
  const localRef = useObjectRef(ref);
  const state = useContext(SelectorLinkContext);
  const disabled = state.isDisabled || isDisabled;
  const { linkProps } = useLink({ ...props, isDisabled: disabled }, localRef);
  const { isFocusVisible, focusProps } = useFocusRing();
  const styles = SelectorLinkGroupOptionStyles({
    className,
    isFocusVisible,
    isDisabled: disabled,
  });

  return (
    <FlexiCell
      after={
        <div className="flex gap-2">
          {after}
          <ArrowRightIcon color="primary" aria-hidden="true" className={styles.icon({})} />
        </div>
      }
      before={before}
      withBorder={withBorder}
      withArrow={withArrow}
      tag="a"
      ref={localRef}
      className={styles.base({})}
      id={id}
      href={href}
      disabled={disabled}
      {...mergeProps(linkProps, focusProps)}
    >
      {children}
    </FlexiCell>
  );
}

export const SelectorLinkGroupOption = forwardRef(BaseSelectorLinkGroupOption) as React.ForwardRefExoticComponent<
  SelectorLinkGroupOptionProps & React.RefAttributes<unknown>
>;
SelectorLinkGroupOption.displayName = 'SelectorLink';
