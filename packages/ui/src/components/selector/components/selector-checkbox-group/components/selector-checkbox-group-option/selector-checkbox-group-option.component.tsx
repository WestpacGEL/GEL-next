'use client';

import React, { Ref, forwardRef, useContext, useRef } from 'react';
import { VisuallyHidden, mergeProps, useCheckboxGroupItem, useFocusRing } from 'react-aria';

import { ArrowRightIcon, TickIcon } from '../../../../../../components/icon/index.js';
import { FlexiCell } from '../../../../../../components/index.js';
import { SelectorCheckboxGroupContext } from '../../selector-checkbox-group.component.js';

import { styles as selectorCheckboxGroupOptionStyles } from './selector-checkbox-group-option.styles.js';
import { type SelectorCheckboxGroupOptionProps } from './selector-checkbox-group-option.types.js';

function BaseSelectorCheckboxGroupOption(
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
  }: SelectorCheckboxGroupOptionProps,
  ref: Ref<HTMLElement>,
) {
  const state = useContext(SelectorCheckboxGroupContext);
  if (!state) {
    throw new Error('SelectorCheckbox must be used within a Selector with type="checkbox"');
  }
  const localRef = useRef(null);
  const { inputProps, isDisabled, isSelected } = useCheckboxGroupItem({ ...props, value, children }, state, localRef);
  const { isFocusVisible, focusProps } = useFocusRing();
  const styles = selectorCheckboxGroupOptionStyles({
    className,
    isSelected,
    isFocusVisible,
    isDisabled,
    checkIcon,
  });

  const FinalIcon = checkIcon === 'checkbox' ? TickIcon : ArrowRightIcon;

  const onItemClick = () => {
    if (isDisabled) {
      return;
    }
    state.toggleValue(value);
  };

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

export const SelectorCheckboxGroupOption = forwardRef(
  BaseSelectorCheckboxGroupOption,
) as React.ForwardRefExoticComponent<SelectorCheckboxGroupOptionProps & React.RefAttributes<unknown>>;
SelectorCheckboxGroupOption.displayName = 'SelectorCheckbox';
