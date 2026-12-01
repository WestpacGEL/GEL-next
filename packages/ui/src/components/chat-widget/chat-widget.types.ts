import { HTMLAttributes, IframeHTMLAttributes } from 'react';

import { HeadingProps } from '../heading/heading.types.js';

export type ChatWidgetProps = {
  /**
   * Initially open the widget when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Heading level for the surrounding page.
   * @default h2
   */
  headingTag?: HeadingProps['tag'];
  /**
   * Native iframe attributes, including sandbox, allow, referrerPolicy and load handlers.
   * The widget owns the iframe source, title and layout.
   * @default undefined
   */
  iframeProps?: Omit<IframeHTMLAttributes<HTMLIFrameElement>, 'children' | 'className' | 'src' | 'srcDoc' | 'title'>;
  /**
   * Controlled open state. Use onOpenChange to update it.
   * @default undefined
   */
  isOpen?: boolean;
  /**
   * Accessible minimise label and visible text of the expanded launcher.
   * @default Minimise chat
   */
  minimiseLabel?: string;
  /**
   * Called when the user requests an open-state change.
   * @default undefined
   */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Visible label of the minimised launcher.
   * @default Open chat
   */
  openLabel?: string;
  /**
   * URL of the chat application. Loaded on first opening and retained while minimised.
   * @default undefined
   */
  src: string;
  /**
   * Visible panel heading and accessible iframe title.
   * @default Chat with us
   */
  title?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'>;
