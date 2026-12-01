## LiveChat

**Import:** `import { LiveChat, LiveChatMessages, LiveChatComposer, LiveChatTyping } from '@westpac/ui/live-chat';`

All four components also export their corresponding `*Props` types. Avatar and ChatMessage are available from `@westpac/ui/avatar` and `@westpac/ui/chat-message`. All components are also exported from `@westpac/ui`.

LiveChat is an inline, named section, not a dialog. It supplies the heading and optional close/minimise controls. Compose its body with LiveChatMessages and LiveChatComposer, adding LiveChatTyping when needed. Set the shell's width and height with `className`; it does not impose a viewport size.

### LiveChat props

| Prop            | Type                                           | Default           | Description                                |
| --------------- | ---------------------------------------------- | ----------------- | ------------------------------------------ |
| `title`         | `string`                                       | Required          | Visible heading and accessible region name |
| `subtitle`      | `string`                                       | —                 | Assistant or conversation description      |
| `headingTag`    | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | `'h2'`            | Heading level for the surrounding page     |
| `onClose`       | `() => void`                                   | —                 | Shows the Close button when supplied       |
| `onMinimise`    | `() => void`                                   | —                 | Shows the minimise button when supplied    |
| `closeLabel`    | `string`                                       | `'Close'`         | Visible close button text                  |
| `minimiseLabel` | `string`                                       | `'Minimise chat'` | Accessible minimise button label           |
| `children`      | `ReactNode`                                    | —                 | Transcript and composer content            |

Accepts section HTML attributes and an HTMLElement ref. `className` merges into the shell. The application owns opening, closing, minimising and restoring focus to the launcher. When protected modal focus is needed, compose inside the existing GEL Modal instead of adding `aria-modal` to LiveChat.

### LiveChatMessages

Accepts div HTML attributes and an HTMLDivElement ref. Defaults to `role="log"`, `aria-label="Messages"`, `aria-live="polite"`, `aria-relevant="additions text"`, `aria-atomic="false"` and `tabIndex={0}`. Supply a localised accessible label where needed.

The transcript scrolls independently and is keyboard-focusable. Keep it mounted while messages are appended, render messages in chronological DOM order, and use stable message IDs as keys. Initial history and subsequent additions should not remount the whole log. Focus is not moved when messages arrive. Automatic scrolling, pagination and streaming state belong to the application; do not force-scroll someone who is reading older messages. Keep typing indicators outside the message log to avoid repeatedly announcing them as messages.

### LiveChatTyping props

Reuses ChatMessage and Avatar to show three dots bouncing in sequence. Dots remain static when `prefers-reduced-motion: reduce` is enabled. The animation is CSS-only and does not update the announcement on each frame.

| Prop       | Type        | Default                 | Description                                                    |
| ---------- | ----------- | ----------------------- | -------------------------------------------------------------- |
| `sender`   | `string`    | Required                | Display name of the person or assistant who is typing          |
| `isTyping` | `boolean`   | `false`                 | Shows the typing bubble and adds the status announcement       |
| `label`    | `string`    | `'{sender} is typing…'` | Localised screen-reader announcement; keep stable while typing |
| `avatar`   | `ReactNode` | Decorative Avatar       | Non-interactive avatar; pass `null` to omit                    |

Accepts div HTML attributes except `children`, and an HTMLDivElement ref. `className` merges into the outer status container. Keep LiveChatTyping mounted outside LiveChatMessages, between the transcript and composer, and update `isTyping` from application state. Its persistent, polite `role="status"` region is empty when inactive. The visual bubble is hidden from assistive technology to avoid duplicate announcements. Typing does not move focus or disable the composer.

### LiveChatComposer props

| Prop            | Type                        | Default                                        | Description                                                     |
| --------------- | --------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| `onSend`        | `(message: string) => void` | Required                                       | Receives the trimmed, nonempty draft, then clears it            |
| `value`         | `string`                    | —                                              | Controlled draft                                                |
| `defaultValue`  | `string`                    | `''`                                           | Initial uncontrolled draft                                      |
| `onValueChange` | `(value: string) => void`   | —                                              | Draft edits and clearing after handoff                          |
| `disabled`      | `boolean`                   | `false`                                        | Disable editing and sending, preserving the draft               |
| `label`         | `string`                    | `'Message'`                                    | Visually hidden field label linked with React Aria useTextField |
| `hint`          | `string`                    | `'Enter to send. Shift+Enter for a new line.'` | Visible, associated instructions; pass `''` to omit             |
| `placeholder`   | `string`                    | `'Type a message…'`                            | Input placeholder, not a replacement for the label              |
| `sendLabel`     | `string`                    | `'Send'`                                       | Visible submit button label                                     |
| `actions`       | `ReactNode`                 | —                                              | Additional application-owned controls                           |

Accepts form HTML attributes except `onSubmit`, and an HTMLFormElement ref. `className` merges into the form. It contains its own form: do not nest it in another form. Enter sends; Shift+Enter inserts a newline; Enter during IME composition does not send. The Send button is disabled for blank drafts. After submission focus returns to the text field.

`onSend` is a synchronous handoff, not a delivery acknowledgement. Queue the message in application state and handle network delivery, pending state, failures and retry actions there. Do not rely on an async return value to preserve the draft. Supply translated labels and instructions together for other locales.

```tsx
// Synthetic demonstration content. messages, isTyping and sendMessage are application-owned.
<LiveChat title="Chat with W" subtitle="AI assistant" className="h-96 w-full max-w-sm">
  <LiveChatMessages aria-label="Conversation">
    {messages.map(message => (
      <ChatMessage key={message.id} sender={message.sender} direction={message.direction}>
        {message.text}
      </ChatMessage>
    ))}
  </LiveChatMessages>
  <LiveChatTyping sender="Chat assistant" isTyping={isTyping} />
  <LiveChatComposer onSend={sendMessage} />
</LiveChat>
```
