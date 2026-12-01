'use client';

import React, { forwardRef, Ref, useId } from 'react';
import { useIsSSR } from 'react-aria';

import { Avatar } from '../avatar/avatar.component.js';

import { styles as chatMessageStyles } from './chat-message.styles.js';
import { type ChatMessageProps } from './chat-message.types.js';

function BaseChatMessage(
  {
    className,
    direction = 'received',
    sender,
    dateTime,
    locale,
    timeZone,
    status,
    avatar = <Avatar name={sender} decorative />,
    children,
    ...props
  }: ChatMessageProps,
  ref: Ref<HTMLElement>,
) {
  const senderId = useId();
  const isSSR = useIsSSR();
  const styles = chatMessageStyles({ direction, hasAvatar: !!avatar });
  let displayTimestamp: string | undefined;

  // Browser defaults are only available after hydration, not on the server.
  if (dateTime && !isSSR) {
    const date = new Date(dateTime);
    if (!Number.isNaN(date.getTime())) {
      displayTimestamp = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone }).format(date);
    }
  }

  return (
    <article ref={ref} aria-labelledby={senderId} {...props} className={styles.base({ className })}>
      {avatar && (
        <div className={styles.avatar()} aria-hidden="true">
          {avatar}
        </div>
      )}
      <div className={styles.bubble()}>{children}</div>
      <div className={styles.metadata()}>
        <span id={senderId}>{sender}</span>
        {displayTimestamp && (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={dateTime}>{displayTimestamp}</time>
          </>
        )}
        {status && (
          <>
            <span aria-hidden="true">·</span>
            <span>{status}</span>
          </>
        )}
      </div>
    </article>
  );
}

export const ChatMessage = forwardRef(BaseChatMessage);
