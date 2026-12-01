import { type Meta, type StoryFn, type StoryObj } from '@storybook/react-vite';

import { Link } from '../link/link.component.js';

import { ChatMessage } from './chat-message.component.js';

const meta: Meta<typeof ChatMessage> = {
  title: 'Components/ChatMessage',
  component: ChatMessage,
  tags: ['autodocs'],
  decorators: [
    (Story: StoryFn) => (
      <div className="max-w-lg bg-surface-muted-faint p-3">
        <Story />
      </div>
    ),
  ],
  args: {
    sender: 'Chat assistant',
    dateTime: '2026-11-30T11:18:00+10:00',
    children: 'Hello. How can I help you today?',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * > Received bubble with an avatar and sender metadata. The time uses the browser locale and time zone.
 * > All story content is synthetic.
 */
export const Default: Story = {};

/**
 * > The same instant formatted in three locales and time zones, including a next-day conversion in Brisbane.
 */
export const Locales: Story = {
  args: { dateTime: '2026-11-30T15:07:00Z' },
  render: args => (
    <div className="flex flex-col gap-3">
      <ChatMessage {...args} locale="en-AU" timeZone="Australia/Brisbane">
        Australian English · Brisbane
      </ChatMessage>
      <ChatMessage {...args} locale="en-GB" timeZone="Europe/London">
        British English · London
      </ChatMessage>
      <ChatMessage {...args} locale="en-US" timeZone="America/New_York">
        US English · New York
      </ChatMessage>
    </div>
  ),
};

/**
 * > Omit dateTime when the message should not display a time.
 */
export const WithoutTime: Story = { args: { dateTime: undefined } };

/**
 * > Sent messages use the opposite corner and alignment, not colour alone.
 */
export const Sent: Story = {
  args: { sender: 'You', direction: 'sent', avatar: null, status: 'Read', children: 'I would like some help, please.' },
};

/**
 * > Rich content reuses existing GEL components.
 */
export const RichContent: Story = {
  args: {
    children: (
      <>
        <p>We can work through this together.</p>
        <p>
          You can{' '}
          <Link type="inline" href="#help">
            read the help guide
          </Link>{' '}
          or ask another question here.
        </p>
      </>
    ),
  },
};

/**
 * > Long unbroken content wraps inside the bubble at narrow widths.
 */
export const LongContent: Story = {
  args: { children: `Here is a long example reference: ${'example-reference-'.repeat(18)}` },
};
