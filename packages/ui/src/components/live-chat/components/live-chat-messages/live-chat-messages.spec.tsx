import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LiveChatMessages } from './live-chat-messages.component.js';

describe('LiveChatMessages', () => {
  it('renders the component as a focusable polite log and preserves focus when messages arrive', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<LiveChatMessages aria-label="Conversation">First message</LiveChatMessages>);
    const log = screen.getByRole('log', { name: 'Conversation' });
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(log).toHaveAttribute('aria-atomic', 'false');
    expect(log).toHaveAttribute('aria-relevant', 'additions text');
    await user.tab();
    expect(log).toHaveFocus();
    rerender(
      <LiveChatMessages aria-label="Conversation">
        First message<p>New message</p>
      </LiveChatMessages>,
    );
    expect(within(log).getByText('New message')).toBeVisible();
    expect(log).toHaveFocus();
  });
});
