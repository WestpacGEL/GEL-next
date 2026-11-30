import { ReactNode } from 'react';
import { AriaCheckboxGroupItemProps } from 'react-aria';

export type CheckboxGroupCheckboxProps = {
  /**
   * `string` for overriding base style
   */
  className?: string;
  /**
   * Renders hint under option, most likely a `string` but could be something else
   */
  hint?: ReactNode;
  /**
   * Label to render
   */
  label: ReactNode;
  /**
   * Shows a dash and exposes a mixed state while this checkbox is selected.
   * Controlled by the consumer; selection still toggles normally without three-state cycling.
   * @default false
   */
  isIndeterminate?: boolean;
} & Omit<AriaCheckboxGroupItemProps, 'children'>;
