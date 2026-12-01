## ChatMessage

**Import:** `import { ChatMessage, type ChatMessageProps } from '@westpac/ui/chat-message';`

A message bubble with sender metadata, a timestamp, and an optional avatar. Received messages align to the inline start; sent messages align to the inline end. Logical corner styles also support RTL layouts.

| Prop        | Type                   | Default           | Description                                                                        |
| ----------- | ---------------------- | ----------------- | ---------------------------------------------------------------------------------- |
| `sender`    | `string`               | Required          | Visible sender name and accessible name of the article                             |
| `children`  | `ReactNode`            | Required          | Message content; supports paragraphs and existing GEL components                   |
| `direction` | `'received' \| 'sent'` | `'received'`      | Alignment, background and bubble corner                                            |
| `avatar`    | `ReactNode`            | Decorative Avatar | Non-interactive visual avatar; pass `null` to omit                                 |
| `dateTime`  | `string`               | —                 | Single source for the machine-readable and visible time; omit to hide the time     |
| `locale`    | `string`               | Browser locale    | BCP 47 locale, such as `'en-AU'`; used only for automatic formatting               |
| `timeZone`  | `string`               | Browser time zone | IANA time zone, such as `'Australia/Brisbane'`; used only for automatic formatting |
| `status`    | `string`               | —                 | Visible delivery information, such as `'Read'` or `'Not sent'`                     |

Accepts article HTML attributes and an HTMLElement ref. `className` merges into the root grid, not the internal bubble. Avatar content is hidden from assistive technology because the sender already labels the message; do not put interactive controls in `avatar`.

A valid `dateTime` is formatted with `Intl.DateTimeFormat` using a numeric hour and two-digit minute. Omitted `locale` and `timeZone` use the browser defaults, not a hard-coded locale. The ISO date-time should include an offset or `Z` so it identifies an unambiguous instant. The original value remains on the `time` element's `dateTime` attribute. Omit `dateTime` to hide the time; invalid date values also omit the label.

Time labels resolve after hydration using React Aria's `useIsSSR`, preventing the server's locale or time zone from causing a hydration mismatch.

```tsx
// Browser locale and time zone by default.
<ChatMessage sender="Chat assistant" dateTime="2026-11-30T01:18:00Z">
  <p>Hello. How can I help?</p>
</ChatMessage>
<ChatMessage sender="You" direction="sent" avatar={null} dateTime="2026-11-30T01:19:00Z" locale="en-AU" timeZone="Australia/Brisbane" status="Sent">
  I would like some help.
</ChatMessage>
```

Place messages in `LiveChatMessages` to announce new additions politely. Do not add a live region to every bubble. Use message children for links, buttons or retry actions. Render untrusted message text as React text; this component does not parse HTML or Markdown.
