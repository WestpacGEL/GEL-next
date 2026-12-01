import { HTMLAttributes } from 'react';

import { HeadingProps } from '../heading/heading.types.js';

export type LiveChatProps = {
  /**
   * Text of the optional close button.
   * @default Close
   */
  closeLabel?: string;
  /**
   * Semantic level for the chat heading.
   * @default h2
   */
  headingTag?: HeadingProps['tag'];
  /**
   * Accessible label of the optional minimise button.
   * @default Minimise chat
   */
  minimiseLabel?: string;
  /**
   * Called when Close is activated. The application owns visibility and focus restoration.
   * @default undefined
   */
  onClose?: () => void;
  /**
   * Called when Minimise is activated. The application owns the minimised state.
   * @default undefined
   */
  onMinimise?: () => void;
  /**
   * Supporting text below the heading, such as the assistant's description.
   * @default undefined
   */
  subtitle?: string;
  /**
   * Visible heading and accessible name of the chat region.
   * @default undefined
   */
  title: string;
} & Omit<HTMLAttributes<HTMLElement>, 'title'>;
