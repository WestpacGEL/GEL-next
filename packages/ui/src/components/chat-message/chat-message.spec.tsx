import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { Link } from '../link/link.component.js';

import { ChatMessage } from './chat-message.component.js';

describe('ChatMessage', () => {
  it('renders the component with its sender, timestamp and rich content', () => {
    render(
      <ChatMessage
        sender="Chat assistant"
        dateTime="2026-11-30T11:18:00+10:00"
        locale="en-AU"
        timeZone="Australia/Brisbane"
      >
        <p>Hello. How can I help?</p>
        <Link type="inline" href="#help">
          View help
        </Link>
      </ChatMessage>,
    );
    const message = screen.getByRole('article', { name: 'Chat assistant' });
    expect(within(message).getByText('Hello. How can I help?')).toBeVisible();
    expect(within(message).getByRole('link', { name: 'View help' })).toHaveAttribute('href', '#help');
    expect(within(message).getByText('11:18 am')).toHaveAttribute('datetime', '2026-11-30T11:18:00+10:00');
    expect(within(message).queryByRole('img')).not.toBeInTheDocument();
  });

  it.each([
    ['en-AU', 'Australia/Brisbane', '1:07 am'],
    ['en-GB', 'Europe/London', '15:07'],
    ['en-US', 'America/New_York', '10:07 AM'],
  ])('formats dateTime using %s and %s', (locale, timeZone, expected) => {
    render(
      <ChatMessage sender="Chat assistant" dateTime="2026-11-30T15:07:00Z" locale={locale} timeZone={timeZone}>
        Hello.
      </ChatMessage>,
    );
    expect(screen.getByText(expected)).toHaveAttribute('datetime', '2026-11-30T15:07:00Z');
  });

  it('updates the time from dateTime and omits it for invalid or missing date values', () => {
    const { container, rerender } = render(
      <ChatMessage sender="Chat assistant" dateTime="2026-11-30T15:07:00Z" locale="en-GB" timeZone="Europe/London">
        Hello.
      </ChatMessage>,
    );
    expect(screen.getByText('15:07')).toHaveAttribute('datetime', '2026-11-30T15:07:00Z');

    rerender(
      <ChatMessage sender="Chat assistant" dateTime="2026-11-30T16:42:00Z" locale="en-GB" timeZone="Europe/London">
        Hello.
      </ChatMessage>,
    );
    expect(screen.getByText('16:42')).toHaveAttribute('datetime', '2026-11-30T16:42:00Z');
    expect(screen.queryByText('15:07')).not.toBeInTheDocument();

    rerender(
      <ChatMessage sender="Chat assistant" dateTime="invalid-date">
        Hello.
      </ChatMessage>,
    );
    expect(container.querySelector('time')).not.toBeInTheDocument();

    rerender(<ChatMessage sender="Chat assistant">Hello.</ChatMessage>);
    expect(container.querySelector('time')).not.toBeInTheDocument();
    expect(screen.getByText('Hello.')).toBeVisible();
  });

  it('resolves automatic times after hydration instead of using the server locale or time zone', () => {
    const message = (
      <ChatMessage sender="Chat assistant" dateTime="2026-11-30T15:07:00Z" locale="en-AU" timeZone="Australia/Brisbane">
        Hello.
      </ChatMessage>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(message);
    expect(container.querySelector('time')).not.toBeInTheDocument();

    render(message, { container, hydrate: true });
    expect(within(container).getByText('1:07 am')).toHaveAttribute('datetime', '2026-11-30T15:07:00Z');
  });

  it('supports sent messages without an avatar and exposes delivery information', () => {
    render(
      <ChatMessage sender="You" direction="sent" avatar={null} status="Not sent">
        Please help me get started.
      </ChatMessage>,
    );
    const message = screen.getByRole('article', { name: 'You' });
    expect(within(message).getByText('Not sent')).toBeVisible();
    expect(within(message).getByText('Please help me get started.')).toBeVisible();
    expect(within(message).queryByRole('img', { hidden: true })).not.toBeInTheDocument();
  });
});
