'use client';

import React, { forwardRef, KeyboardEvent, Ref, useRef, useState } from 'react';
import { mergeProps, useTextField } from 'react-aria';

import { Button } from '../../../button/button.component.js';
import { ArrowRightIcon } from '../../../icon/components/arrow-right-icon.js';
import { InputGroup } from '../../../input-group/input-group.component.js';
import { Label } from '../../../label/label.component.js';
import { Textarea } from '../../../textarea/textarea.component.js';

import { styles as composerStyles } from './live-chat-composer.styles.js';
import { type LiveChatComposerProps } from './live-chat-composer.types.js';

function BaseLiveChatComposer(
  {
    className,
    disabled = false,
    label = 'Message',
    hint = 'Enter to send. Shift+Enter for a new line.',
    placeholder = 'Type a message…',
    sendLabel = 'Send',
    value,
    defaultValue = '',
    onValueChange,
    onSend,
    actions,
    ...props
  }: LiveChatComposerProps,
  ref: Ref<HTMLFormElement>,
) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [uncontrolledDraft, setUncontrolledDraft] = useState(defaultValue);
  const draft = value ?? uncontrolledDraft;

  function setDraft(nextValue: string) {
    if (value === undefined) setUncontrolledDraft(nextValue);
    onValueChange?.(nextValue);
  }

  const { labelProps, inputProps, descriptionProps } = useTextField(
    {
      inputElementType: 'textarea',
      label,
      description: hint,
      value: draft,
      onChange: setDraft,
      isDisabled: disabled,
      placeholder,
    },
    inputRef,
  );
  const styles = composerStyles();

  function sendMessage() {
    const message = draft.trim();
    if (disabled || !message) return;
    onSend(message);
    setDraft('');
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <form
      ref={ref}
      {...props}
      className={styles.base({ className })}
      onSubmit={event => {
        event.preventDefault();
        sendMessage();
      }}
    >
      <Label {...labelProps} className={styles.label()}>
        {label}
      </Label>
      <div className={styles.controls()}>
        {actions}
        <InputGroup
          instanceId={inputProps.id}
          aria-label={inputProps['aria-label']}
          aria-labelledby={inputProps['aria-labelledby']}
          aria-describedby={inputProps['aria-describedby'] ?? ''}
          className={styles.group()}
          after={{
            inset: true,
            element: (
              <Button
                type="submit"
                disabled={disabled || !draft.trim()}
                iconAfter={ArrowRightIcon}
                className={styles.send()}
              >
                {sendLabel}
              </Button>
            ),
          }}
        >
          <Textarea
            {...mergeProps(inputProps, { onKeyDown: handleKeyDown })}
            ref={inputRef}
            rows={2}
            className={styles.input()}
          />
        </InputGroup>
      </div>
      {hint && (
        <p {...descriptionProps} className={styles.hint()}>
          {hint}
        </p>
      )}
    </form>
  );
}

export const LiveChatComposer = forwardRef(BaseLiveChatComposer);
