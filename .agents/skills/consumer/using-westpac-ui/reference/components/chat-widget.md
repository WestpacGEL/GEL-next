## ChatWidget

**Import:** `import { ChatWidget, type ChatWidgetProps } from '@westpac/ui/chat-widget';`

Also exported from `@westpac/ui`. A separate, bottom-right floating iframe host; it does not change or depend on LiveChat. The embedded application may compose LiveChat or provide another chat UI.

### Props

| Prop            | Type                                                                              | Default           | Description                                                                      |
| --------------- | --------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------- |
| `src`           | `string`                                                                          | Required          | URL of the separately hosted chat page                                           |
| `title`         | `string`                                                                          | `'Chat with us'`  | Visible panel heading and accessible iframe title                                |
| `openLabel`     | `string`                                                                          | `'Open chat'`     | Visible minimised launcher label                                                 |
| `minimiseLabel` | `string`                                                                          | `'Minimise chat'` | Header button's accessible name and expanded launcher label                      |
| `headingTag`    | `HeadingProps['tag']`                                                             | `'h2'`            | Heading level for the host page                                                  |
| `defaultOpen`   | `boolean`                                                                         | `false`           | Initial uncontrolled open state                                                  |
| `isOpen`        | `boolean`                                                                         | —                 | Controlled open state                                                            |
| `onOpenChange`  | `(isOpen: boolean) => void`                                                       | —                 | Open-state change request; update `isOpen` when controlled                       |
| `iframeProps`   | Native iframe attributes except `children`, `className`, `src`, `srcDoc`, `title` | —                 | Sandbox, permissions, referrer policy, load handlers and other native attributes |

Accepts div HTML attributes except `children` and `title`, and an HTMLDivElement ref. `className` merges into the portalled, fixed root and can adjust its insets and stacking order. Render one widget per conversation. The iframe is created on first opening, then hidden rather than unmounted on minimising. This preserves the loaded document, draft and conversation; it does not pause the embedded app. Unmounting the widget discards that state.

### Accessibility and interaction

- The launcher exposes `aria-expanded` and `aria-controls`. The panel is a labelled, non-modal region, with no focus trap, backdrop, scroll lock or automatic dismissal on outside interaction.
- Opening focuses the header's minimise button. Minimising returns focus to the launcher. The host page stays interactive while chat is open.
- Escape minimises from the panel's host controls. Keyboard events inside an iframe do not bubble to its parent, including for same-origin content. The embedded app owns those keys; use the external minimise control to close the panel. The widget does not inspect the embedded DOM or accept `postMessage` commands.
- Supply translated `title`, `openLabel` and `minimiseLabel` together. Choose `headingTag` to fit the host page.
- The panel shrinks to the available viewport and its iframe scrolls independently. The portalled root is pointer-transparent except for the panel and launcher.

### Embedding

Use a trusted chat application URL. The host's CSP `frame-src` must permit it, and the chat server must permit the host with CSP `frame-ancestors` and compatible `X-Frame-Options`. The widget cannot bypass embedding restrictions. Cross-site authentication and browser cookie restrictions remain application concerns.

No sandbox or device permissions are added automatically. Set `iframeProps.sandbox`, `allow` and `referrerPolicy` to the least privileges the chat app needs. An iframe `onLoad` event is not proof that the chat application successfully connected.

```tsx
<ChatWidget src="/chat" title="Chat with us" iframeProps={{ referrerPolicy: 'no-referrer' }} />
```

For application-controlled state:

```tsx
const [isOpen, setIsOpen] = useState(false);

<ChatWidget src="/chat" isOpen={isOpen} onOpenChange={setIsOpen} />;
```
