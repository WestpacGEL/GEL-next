'use client';

import React, { forwardRef, Ref } from 'react';

import { ChatMessage } from '../../../chat-message/chat-message.component.js';
import { VisuallyHidden } from '../../../visually-hidden/visually-hidden.component.js';

import { styles as typingStyles } from './live-chat-typing.styles.js';
import { type LiveChatTypingProps } from './live-chat-typing.types.js';

function BaseLiveChatTyping(
  { className, avatar, isTyping = false, label, sender, ...props }: LiveChatTypingProps,
  ref: Ref<HTMLDivElement>,
) {
  const styles = typingStyles({ isTyping });

  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      {...props}
      className={styles.base({ className })}
    >
      {isTyping && (
        <>
          <VisuallyHidden>{label ?? `${sender} is typing…`}</VisuallyHidden>
          <ChatMessage sender={sender} avatar={avatar} aria-hidden="true">
            <span className={styles.dots()}>
              <span className={styles.dot()} />
              <span className={styles.dot()} />
              <span className={styles.dot()} />
            </span>
          </ChatMessage>
        </>
      )}
    </div>
  );
}

export const LiveChatTyping = forwardRef(BaseLiveChatTyping);
