import { type Meta, type StoryFn, type StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { fn } from 'storybook/test';

import { Button } from '../button/button.component.js';
import { ChatMessage } from '../chat-message/chat-message.component.js';

import { LiveChatComposer } from './components/live-chat-composer/live-chat-composer.component.js';
import { LiveChatMessages } from './components/live-chat-messages/live-chat-messages.component.js';
import { LiveChatTyping } from './components/live-chat-typing/live-chat-typing.component.js';
import { LiveChat } from './live-chat.component.js';
import { type LiveChatProps } from './live-chat.types.js';

const meta: Meta<typeof LiveChat> = {
  title: 'Components/LiveChat',
  component: LiveChat,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
  args: {
    title: 'Chat with W',
    subtitle: 'Westpac’s AI Assistant',
    className: 'h-[42rem] w-full',
    onClose: fn(),
    onMinimise: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

function ChatExample(props: LiveChatProps) {
  const [messages, setMessages] = useState<{ id: string; text: string }[]>([]);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const transcript = messagesRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [messages]);

  return (
    <LiveChat {...props}>
      <LiveChatMessages ref={messagesRef}>
        <ChatMessage sender="Chat assistant" dateTime="2026-11-30T11:18:00+10:00">
          <p>Hello, you’re chatting with W.</p>
          <p>
            I’m here to help you find your way. Tell me what you would like help with and we can work through it
            together.
          </p>
          <p>What would you like to do today?</p>
        </ChatMessage>

        <ChatMessage sender="Chat assistant" dateTime="2026-11-30T11:18:00+10:00">
          Test
        </ChatMessage>

        {messages.map(message => (
          <ChatMessage key={message.id} sender="You" direction="sent" avatar={null} status="Sent">
            {message.text}
          </ChatMessage>
        ))}
      </LiveChatMessages>
      <LiveChatComposer onSend={text => setMessages(previous => [...previous, { id: crypto.randomUUID(), text }])} />
    </LiveChat>
  );
}

/**
 * > Interactive text chat with synthetic messages. Send adds a local message; no service is contacted.
 * > Sending scrolls the transcript to the latest message without moving focus from the composer.
 */
export const Default: Story = { render: args => <ChatExample {...args} /> };

/**
 * > A two-way conversation demonstrates both bubble directions and delivery metadata.
 */
export const Conversation: Story = {
  render: args => (
    <LiveChat {...args}>
      <LiveChatMessages>
        <ChatMessage sender="Chat assistant" dateTime="2026-11-30T11:18:00+10:00">
          Hello. How can I help you today?
        </ChatMessage>
        <ChatMessage sender="You" direction="sent" avatar={null} dateTime="2026-11-30T11:19:00+10:00" status="Read">
          Where can I find the help guide?
        </ChatMessage>
        <ChatMessage sender="Chat assistant" dateTime="2026-11-30T11:19:00+10:00">
          You can find the guide in the Help section. Is there anything else I can help with?
        </ChatMessage>
      </LiveChatMessages>
      <LiveChatComposer onSend={fn()} />
    </LiveChat>
  ),
};

/**
 * > A three-dot typing status reuses the message bubble outside the transcript.
 * > Toggle the state to hear the polite announcement. Reduced motion keeps the dots still.
 */
export function Typing(args: LiveChatProps) {
  const [isTyping, setIsTyping] = useState(true);

  return (
    <div className="flex flex-col items-start gap-2">
      <Button look="faint" soft onClick={() => setIsTyping(previous => !previous)}>
        {isTyping ? 'Stop typing' : 'Start typing'}
      </Button>
      <LiveChat {...args}>
        <LiveChatMessages>
          <ChatMessage sender="Chat assistant">Hello. How can I help you today?</ChatMessage>
          <ChatMessage sender="You" direction="sent" avatar={null} status="Sent">
            Where can I find the help guide?
          </ChatMessage>
        </LiveChatMessages>
        <LiveChatTyping sender="Chat assistant" isTyping={isTyping} />
        <LiveChatComposer onSend={fn()} />
      </LiveChat>
    </div>
  );
}

/**
 * > An empty transcript can contain application-owned guidance without changing the chat shell.
 */
export const Empty: Story = {
  render: args => (
    <LiveChat {...args}>
      <LiveChatMessages>
        <p className="m-auto text-center typography-body-9 text-text-muted">
          Send a message to start the conversation.
        </p>
      </LiveChatMessages>
      <LiveChatComposer onSend={fn()} />
    </LiveChat>
  ),
};

/**
 * > Disable the composer while disconnected and explain the reason. The draft remains visible.
 */
export const Disconnected: Story = {
  render: args => (
    <LiveChat {...args}>
      <LiveChatMessages>
        <ChatMessage sender="Chat assistant">Hello. How can I help?</ChatMessage>
      </LiveChatMessages>
      <LiveChatComposer
        onSend={fn()}
        disabled
        defaultValue="I would like some help."
        hint="Chat is disconnected. Please reconnect to send your message."
      />
    </LiveChat>
  ),
};
