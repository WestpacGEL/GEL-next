import { type Meta, type StoryFn, type StoryObj } from '@storybook/react-vite';

import { Avatar } from './avatar.component.js';

const meta: Meta<typeof Avatar> = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
  args: { name: 'Chat assistant' },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * > Default person avatar, reusing Circle and PersonIcon.
 */
export const Default: Story = {};

/**
 * > Initials can identify an assistant without an image.
 */
export const Initials: Story = { args: { initials: 'CA' } };

/**
 * > All sizes, including a responsive avatar.
 */
export const Sizes: Story = {
  render: args => (
    <div className="flex items-center gap-2 bg-surface-muted-faint p-2">
      <Avatar {...args} size="small" />
      <Avatar {...args} size="medium" />
      <Avatar {...args} size="large" />
      <Avatar {...args} initials="CA" size={{ initial: 'small', md: 'large' }} />
    </div>
  ),
};
