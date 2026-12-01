import { HTMLAttributes } from 'react';

import { ChatMessageProps } from '../../../chat-message/chat-message.types.js';

export type LiveChatTypingProps = {
  /**
   * Avatar beside the bubble. Pass null to omit it.
   * @default Avatar with the sender's name
   */
  avatar?: ChatMessageProps['avatar'];
  /**
   * Whether the sender is typing. Keep the component mounted as this changes.
   * @default false
   */
  isTyping?: boolean;
  /**
   * Localised screen-reader announcement. Keep this stable while typing.
   * @default {sender} is typing…
   */
  label?: string;
  /**
   * Display name of the person or assistant who is typing.
   * @default undefined
   */
  sender: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
