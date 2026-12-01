import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { ChatMessage } from '../chat-message/chat-message.component.js';

import { LiveChatMessages } from './components/live-chat-messages/live-chat-messages.component.js';
import { LiveChat } from './live-chat.component.js';

describe('LiveChat', () => {
  it('renders the component as a named non-modal region', () => {
    render(
      <LiveChat title="Chat with W" subtitle="AI assistant">
        <LiveChatMessages>
          <ChatMessage sender="Chat assistant">How can I help?</ChatMessage>
        </LiveChatMessages>
      </LiveChat>,
    );
    const chat = screen.getByRole('region', { name: 'Chat with W' });
    expect(within(chat).getByRole('heading', { name: 'Chat with W', level: 2 })).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('offers keyboard-operable close and minimise controls when supplied', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onMinimise = vi.fn();
    render(<LiveChat title="Chat" onClose={onClose} onMinimise={onMinimise} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClose).toHaveBeenCalledOnce();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Minimise chat' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onMinimise).toHaveBeenCalledOnce();
  });
});
