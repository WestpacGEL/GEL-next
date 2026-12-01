'use client';

import React, { forwardRef, Ref, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Overlay, useIsSSR, useOverlay } from 'react-aria';
import { useOverlayTriggerState } from 'react-stately';

import { Button } from '../button/button.component.js';
import { Heading } from '../heading/heading.component.js';
import { LiveChatIcon } from '../icon/components/live-chat-icon.js';
import { RemoveIcon } from '../icon/components/remove-icon.js';

import { styles as chatWidgetStyles } from './chat-widget.styles.js';
import { type ChatWidgetProps } from './chat-widget.types.js';

function BaseChatWidget(
  {
    className,
    defaultOpen = false,
    headingTag = 'h2',
    iframeProps,
    isOpen,
    minimiseLabel = 'Minimise chat',
    onOpenChange,
    openLabel = 'Open chat',
    src,
    title = 'Chat with us',
    ...props
  }: ChatWidgetProps,
  ref: Ref<HTMLDivElement>,
) {
  const state = useOverlayTriggerState({ defaultOpen, isOpen, onOpenChange });
  const [hasOpened, setHasOpened] = useState(state.isOpen);
  const panelId = useId();
  const headingId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const minimiseRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const isSSR = useIsSSR();
  const styles = chatWidgetStyles();
  const { overlayProps } = useOverlay(
    { isOpen: state.isOpen, onClose: () => state.close(), shouldCloseOnInteractOutside: () => false },
    panelRef,
  );
  const portalContainer = useMemo(() => {
    if (!isSSR) {
      return (
        document.querySelector('[data-brand]') ||
        document.querySelector('[class^="theme-"], [class*=" theme-"]') ||
        document.body
      );
    }
  }, [isSSR]);

  useEffect(() => {
    if (isSSR) return;
    if (state.isOpen) {
      setHasOpened(true);
      minimiseRef.current?.focus();
    } else if (wasOpen.current) {
      launcherRef.current?.focus();
    }
    wasOpen.current = state.isOpen;
  }, [isSSR, state.isOpen]);

  return (
    <Overlay portalContainer={portalContainer}>
      <div ref={ref} {...props} className={styles.base({ className })}>
        <section
          {...overlayProps}
          ref={panelRef}
          id={panelId}
          aria-labelledby={headingId}
          hidden={!state.isOpen}
          className={styles.panel()}
        >
          <div className={styles.header()}>
            <Heading id={headingId} tag={headingTag} size={8} className={styles.heading()}>
              {title}
            </Heading>
            <Button
              ref={minimiseRef}
              look="link"
              iconAfter={RemoveIcon}
              iconColor="mono"
              aria-label={minimiseLabel}
              onClick={() => state.close()}
              className={styles.minimise()}
            />
          </div>
          {hasOpened && <iframe {...iframeProps} src={src} title={title} className={styles.frame()} />}
        </section>
        <Button
          ref={launcherRef}
          size="xlarge"
          iconBefore={state.isOpen ? RemoveIcon : LiveChatIcon}
          aria-expanded={state.isOpen}
          aria-controls={panelId}
          onClick={() => state.toggle()}
          className={styles.launcher()}
        >
          {state.isOpen ? minimiseLabel : openLabel}
        </Button>
      </div>
    </Overlay>
  );
}

export const ChatWidget = forwardRef(BaseChatWidget);
