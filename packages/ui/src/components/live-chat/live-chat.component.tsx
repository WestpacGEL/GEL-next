'use client';

import React, { forwardRef, Ref, useId } from 'react';

import { styles as liveChatStyles } from './live-chat.styles.js';
import { type LiveChatProps } from './live-chat.types.js';

function BaseLiveChat(
  {
    className,
    title,
    subtitle,
    headingTag = 'h2',
    closeLabel = 'Close',
    minimiseLabel = 'Minimise chat',
    onClose,
    onMinimise,
    children,
    ...props
  }: LiveChatProps,
  ref: Ref<HTMLElement>,
) {
  const titleId = useId();
  const styles = liveChatStyles();

  return (
    <section ref={ref} aria-labelledby={titleId} {...props} className={styles.base({ className })}>
      {children}
    </section>
  );
}

export const LiveChat = forwardRef(BaseLiveChat);
