'use client';

import React, { forwardRef, Ref } from 'react';

import { styles } from './live-chat-messages.styles.js';
import { type LiveChatMessagesProps } from './live-chat-messages.types.js';

function BaseLiveChatMessages(
  { className, 'aria-label': ariaLabel = 'Messages', children, ...props }: LiveChatMessagesProps,
  ref: Ref<HTMLDivElement>,
) {
  return (
    <div
      ref={ref}
      role="log"
      aria-label={ariaLabel}
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      tabIndex={0}
      {...props}
      className={styles({ className })}
    >
      {children}
    </div>
  );
}

export const LiveChatMessages = forwardRef(BaseLiveChatMessages);
