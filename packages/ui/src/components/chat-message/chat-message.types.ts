import { HTMLAttributes, ReactNode } from 'react';
import { type VariantProps } from 'tailwind-variants';

import { styles } from './chat-message.styles.js';

type Variants = VariantProps<typeof styles>;

export type ChatMessageProps = {
  /**
   * Avatar beside the bubble. Pass null to omit it.
   * @default Avatar with the sender's name
   */
  avatar?: ReactNode;
  /**
   * Message content, including paragraphs, links or other GEL components.
   * @default undefined
   */
  children: ReactNode;
  /**
   * Source for both the machine-readable date-time and the formatted visible time. Omit to hide the time.
   * Use an ISO date-time with an offset or Z to identify an unambiguous instant.
   * @default undefined
   */
  dateTime?: string;
  /**
   * Whether the message was received or sent by the current user.
   * @default received
   */
  direction?: Variants['direction'];
  /**
   * BCP 47 locale used to format dateTime, such as en-AU.
   * @default Browser locale
   */
  locale?: string;
  /**
   * Display name of the sender. Also labels the message for screen readers.
   * @default undefined
   */
  sender: string;
  /**
   * Delivery information, such as Sent, Read or Not sent. Use children for retry actions.
   * @default undefined
   */
  status?: string;
  /**
   * IANA time zone used to format dateTime, such as Australia/Brisbane.
   * @default Browser time zone
   */
  timeZone?: string;
} & HTMLAttributes<HTMLElement>;
