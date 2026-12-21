'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useOverlayTriggerState } from 'react-stately';

import { Button } from '../button/index.js';

import { Panel } from './components/panel/panel.component.js';
import { styles as popoverStyles } from './popover.styles.js';
import { type PopoverProps } from './popover.types.js';

/**
 * TODO: Revisit this component when react-aria has updated usePopover, see: https://github.com/adobe/react-spectrum/discussions/5341
 * This version does not currently use react-aria as it blocked so functionality that was needed to match GEL 3.0
 */

export function Popover({
  children,
  className,
  headingTag,
  content,
  heading,
  label,
  onClick = () => undefined,
  placement,
  look,
  soft = false,
  open = false,
  linkStyling = false,
  size = 'medium',
  icon,
  portal = false,
}: PopoverProps) {
  const state = useOverlayTriggerState({});
  const panelId = useId();
  const triggerId = useId();
  const styles = popoverStyles({ linkStyling });
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement & HTMLSpanElement & HTMLDivElement>(null);
  const [isOpenDefault, setIsOpenDefault] = useState(open);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (isOpenDefault) setIsOpenDefault(false);
      onClick(event);
      state.toggle();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onClick, state],
  );

  const handleClose = useCallback(() => {
    state.close();
    ref.current?.focus();
    // Ensures focus handling works once popover is closed if it was default opened
    if (isOpenDefault) {
      setIsOpenDefault(false);
    }
  }, [isOpenDefault, state]);

  const keyHandler = useCallback(
    (event: globalThis.KeyboardEvent) => {
      if (state.isOpen && event.key === 'Escape') handleClose();
    },
    [handleClose, state.isOpen],
  );

  useEffect(() => {
    window.document.addEventListener('keydown', keyHandler);
    return () => {
      window.document.removeEventListener('keydown', keyHandler);
    };
  }, [keyHandler, state.isOpen]);

  useLayoutEffect(() => {
    if (open) state.setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className={styles.base({ className })}>
      <Button
        type="button"
        look={(icon && !children) || linkStyling ? 'link' : look}
        iconAfter={icon}
        soft={soft}
        id={triggerId}
        aria-label={label}
        aria-expanded={state.isOpen}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={handleClick}
        ref={ref}
        size={size}
        className={styles.button()}
      >
        {children}
      </Button>
      {state.isOpen && (
        <Panel
          portal={portal}
          placement={placement}
          heading={heading ? heading : ''}
          headingTag={headingTag}
          content={content}
          aria-labelledby={triggerId}
          state={state}
          id={panelId}
          triggerRef={ref}
          // Ensures the dialog doesn't take focus if default opened
          open={isOpenDefault}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
