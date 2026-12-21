import { TextareaHTMLAttributes } from 'react';
import { type VariantProps } from 'tailwind-variants';

import { ResponsiveVariants } from '../../types/responsive-variants.types.js';

import { styles } from './textarea.styles.js';

type Variants = VariantProps<typeof styles>;

export type TextareaProps = {
  /**
   * Whether text area is invalid
   */
  invalid?: Variants['invalid'];
  /**
   * Size of text area
   */
  size?: ResponsiveVariants<Variants['size']>;
  /**
   * width of text area
   */
  width?: ResponsiveVariants<Variants['width']>;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>;
