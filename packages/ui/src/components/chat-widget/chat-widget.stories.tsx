import { type Meta, type StoryFn, type StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { fn } from 'storybook/test';

import { Button } from '../button/button.component.js';
import { ChatMessage } from '../chat-message/chat-message.component.js';
import { LiveChatComposer } from '../live-chat/components/live-chat-composer/live-chat-composer.component.js';
import { LiveChatMessages } from '../live-chat/components/live-chat-messages/live-chat-messages.component.js';
import { LiveChat } from '../live-chat/live-chat.component.js';

import { ChatWidget } from './chat-widget.component.js';
import { type ChatWidgetProps } from './chat-widget.types.js';

const meta: Meta<typeof ChatWidget> = {
  title: 'Components/ChatWidget',
  component: ChatWidget,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
  args: {
    src: 'iframe.html?id=components-chatwidget--iframe-content&viewMode=story',
    title: 'Chat with W',
    onOpenChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

function ExamplePage() {
  const [count, setCount] = useState(0);

  return (
    <main className="max-w-prose space-y-3 text-text-body">
      <h1 className="typography-body-4">Chat without leaving the page</h1>
      <p className="typography-body-9">
        Open the chat at the bottom right. The conversation runs in its own iframe, while this page stays interactive.
      </p>
      <Button look="faint" soft onClick={() => setCount(previous => previous + 1)}>
        Page action ({count})
      </Button>
      <p className="typography-body-10 text-text-muted">
        Demo messages stay in your browser. Minimise and reopen the chat to keep an unfinished draft.
      </p>
    </main>
  );
}

/**
 * > A bottom-right launcher opens the iframe without blocking the host page.
 */
export const Default: Story = {
  render: args => (
    <>
      <ExamplePage />
      <ChatWidget {...args} />
    </>
  ),
};

/**
 * > The iframe starts open. Its state is retained after minimising and reopening.
 */
export const InitiallyOpen: Story = {
  ...Default,
  args: { defaultOpen: true },
};

/**
 * > The host application can control the widget using isOpen and onOpenChange.
 */
export function Controlled(args: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <ExamplePage />
      <Button className="mt-3" onClick={() => setIsOpen(previous => !previous)}>
        Toggle chat from the page
      </Button>
      <ChatWidget {...args} isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}

/**
 * > Synthetic iframe content built by composing the existing, unchanged LiveChat components.
 * > In an application, src points to the separately hosted chat page instead of this story.
 * > Sending scrolls the transcript to the latest message without scrolling the host page.
 */
export function IframeContent() {
  const [messages, setMessages] = useState<{ id: string; text: string }[]>([]);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const transcript = messagesRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [messages]);

  return (
    <div className="fixed inset-0">
      <LiveChat
        title="Chat with W"
        aria-labelledby={undefined}
        aria-label="Chat conversation"
        className="h-full rounded-none"
      >
        <LiveChatMessages ref={messagesRef}>
          <ChatMessage sender="Chat assistant">
            Hello, you’re chatting with W. What would you like help with today?
          </ChatMessage>
          {messages.map(message => (
            <ChatMessage key={message.id} sender="You" direction="sent" avatar={null} status="Sent">
              {message.text}
            </ChatMessage>
          ))}
        </LiveChatMessages>
        <LiveChatComposer onSend={text => setMessages(previous => [...previous, { id: crypto.randomUUID(), text }])} />
      </LiveChat>
    </div>
  );
}
