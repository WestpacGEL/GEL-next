import { HTMLAttributes } from 'react';
import { type VariantProps } from 'tailwind-variants';

import { ResponsiveVariants } from '../../types/responsive-variants.types.js';

import { styles } from './avatar.styles.js';

type Variants = VariantProps<typeof styles>;

export type AvatarProps = {
  /**
   * Hide the avatar from assistive technology when the name is already nearby.
   * @default false
   */
  decorative?: boolean;
  /**
   * Initials to show instead of the person icon when no image is available.
   * @default undefined
   */
  initials?: string;
  /**
   * Accessible name of the person or assistant represented by the avatar.
   * @default undefined
   */
  name: string;
  /**
   * Size of the avatar. Supports responsive values.
   * @default medium
   */
  size?: ResponsiveVariants<Variants['size']>;
  /**
   * Image URL. Failed images fall back to initials or the person icon.
   * @default undefined
   */
  src?: string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;
