'use client';

import React, { Ref, forwardRef, useCallback, useContext, useRef } from 'react';
import { VisuallyHidden, mergeProps, useFocusRing, useRadio } from 'react-aria';

import { ArrowRightIcon, TickIcon } from '../../../../../../components/icon/index.js';
import { FlexiCell } from '../../../../../index.js';
import { SelectorRadioGroupContext } from '../../selector-radio-group.component.js';

import { styles as selectorRadioGroupOptionStyles } from './selector-radio-group-option.styles.js';
import { type SelectorRadioGroupOptionProps } from './selector-radio-group-option.types.js';

function BaseSelectorRadioGroupOption(
  {
    className,
    children,
    value,
    withBorder = true,
    withArrow,
    after,
    before,
    checkIcon = 'checkbox',
    ...props
  }: SelectorRadioGroupOptionProps,
  ref: Ref<HTMLElement>,
) {
  const context = useContext(SelectorRadioGroupContext);
  if (!context) {
    throw new Error('SelectorRadioGroupOption must be used within a SelectorRadioGroup');
  }
  const { state } = context;
  const localRef = useRef(null);
  const { inputProps, isSelected, isDisabled } = useRadio({ ...props, value, children }, state, localRef);
  const { isFocusVisible, focusProps } = useFocusRing();
  const styles = selectorRadioGroupOptionStyles({ className, isSelected, isFocusVisible, isDisabled, checkIcon });

  const FinalIcon = checkIcon === 'checkbox' ? TickIcon : ArrowRightIcon;

  const onItemClick = useCallback(() => {
    if (isDisabled) {
      return;
    }
    state.setSelectedValue(value);
  }, [isDisabled, state, value]);

  return (
    <FlexiCell
      after={
        <div className="flex gap-2">
          {after}
          <FinalIcon color="hero" aria-hidden="true" className={styles.icon({})} />
        </div>
      }
      before={before}
      withBorder={withBorder}
      withArrow={withArrow}
      ref={ref}
      onClick={onItemClick}
      className={styles.base({})}
    >
      <VisuallyHidden>
        <input
          {...mergeProps(inputProps, focusProps)}
          // override the aria-describedby to prevent screen readers from reading the content of the option twice, once from the input and once from the cell
          aria-describedby={undefined}
          ref={localRef}
        />
      </VisuallyHidden>
      {children}
    </FlexiCell>
  );
}

export const SelectorRadioGroupOption = forwardRef(BaseSelectorRadioGroupOption) as React.ForwardRefExoticComponent<
  SelectorRadioGroupOptionProps & React.RefAttributes<unknown>
>;
SelectorRadioGroupOption.displayName = 'SelectorRadio';
