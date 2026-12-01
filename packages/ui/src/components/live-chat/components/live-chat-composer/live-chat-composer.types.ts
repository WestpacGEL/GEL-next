import { HTMLAttributes, ReactNode } from 'react';

export type LiveChatComposerProps = {
  /**
   * Additional controls, such as an attachment button.
   * @default undefined
   */
  actions?: ReactNode;
  /**
   * Initial draft when uncontrolled.
   * @default ''
   */
  defaultValue?: string;
  /**
   * Disable editing and sending, for example while disconnected.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keyboard instructions associated with the text field.
   * @default Enter to send. Shift+Enter for a new line.
   */
  hint?: string;
  /**
   * Accessible label of the text field.
   * @default Message
   */
  label?: string;
  /**
   * Called with the trimmed draft on submission. Clears the draft after handing it off.
   * The application owns message delivery, failures and retries.
   * @default undefined
   */
  onSend: (message: string) => void;
  /**
   * Called whenever the draft changes, including when it is cleared after sending.
   * @default undefined
   */
  onValueChange?: (value: string) => void;
  /**
   * Placeholder for the message field. Does not replace the accessible label.
   * @default Type a message…
   */
  placeholder?: string;
  /**
   * Visible label of the send button.
   * @default Send
   */
  sendLabel?: string;
  /**
   * Controlled draft. Use onValueChange to update it.
   * @default undefined
   */
  value?: string;
} & Omit<HTMLAttributes<HTMLFormElement>, 'defaultValue' | 'onSubmit'>;
