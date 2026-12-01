import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { vi } from 'vitest';

import { ChatWidget } from './chat-widget.component.js';

describe('ChatWidget', () => {
  it('renders a minimised launcher without loading the iframe', () => {
    render(<ChatWidget src="about:blank" />);
    const launcher = screen.getByRole('button', { name: 'Open chat' });
    expect(launcher).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(launcher.getAttribute('aria-controls') ?? '')).not.toBeVisible();
    expect(screen.queryByTitle('Chat with us')).not.toBeInTheDocument();
    expect(launcher).not.toHaveFocus();
  });

  it('opens from the keyboard, minimises and retains the same iframe when reopened', async () => {
    const user = userEvent.setup();
    render(<ChatWidget src="about:blank" />);
    const launcher = screen.getByRole('button', { name: 'Open chat' });
    await user.tab();
    expect(launcher).toHaveFocus();
    await user.keyboard('{Enter}');
    const panel = screen.getByRole('region', { name: 'Chat with us' });
    const minimise = within(panel).getByRole('button', { name: 'Minimise chat' });
    const frame = screen.getByTitle('Chat with us');
    expect(frame).toHaveAttribute('src', 'about:blank');
    expect(minimise).toHaveFocus();
    expect(launcher).toHaveAttribute('aria-expanded', 'true');
    await user.click(minimise);
    expect(panel).not.toBeVisible();
    expect(launcher).toHaveFocus();
    expect(screen.getByTitle('Chat with us')).toBe(frame);
    await user.click(launcher);
    expect(panel).toBeVisible();
    expect(screen.getByTitle('Chat with us')).toBe(frame);
  });

  it('supports controlled state without opening or closing before the parent accepts the change', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(<ChatWidget src="about:blank" isOpen={false} onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Open chat' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('region', { name: 'Chat with us' })).not.toBeInTheDocument();
    expect(screen.queryByTitle('Chat with us')).not.toBeInTheDocument();
    rerender(<ChatWidget src="about:blank" isOpen onOpenChange={onOpenChange} />);
    const panel = screen.getByRole('region', { name: 'Chat with us' });
    await user.click(within(panel).getByRole('button', { name: 'Minimise chat' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(panel).toBeVisible();
    rerender(<ChatWidget src="about:blank" isOpen={false} onOpenChange={onOpenChange} />);
    expect(panel).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'Open chat' })).toHaveFocus();
  });

  it('supports initially open, translated labels and native iframe policies', () => {
    render(
      <ChatWidget
        src="about:blank"
        defaultOpen
        title="チャット"
        headingTag="h3"
        openLabel="チャットを開く"
        minimiseLabel="最小化"
        iframeProps={{ sandbox: 'allow-scripts', referrerPolicy: 'no-referrer' }}
      />,
    );
    const panel = screen.getByRole('region', { name: 'チャット' });
    expect(within(panel).getByRole('heading', { level: 3, name: 'チャット' })).toBeVisible();
    expect(within(panel).getByRole('button', { name: '最小化' })).toHaveFocus();
    const frame = screen.getByTitle('チャット');
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts');
    expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
    expect(panel).not.toHaveAttribute('aria-modal');
  });

  it('leaves the page interactive and only handles Escape within the widget controls', async () => {
    const user = userEvent.setup();
    const onPageClick = vi.fn();
    render(
      <>
        <button onClick={onPageClick}>Page action</button>
        <ChatWidget src="about:blank" defaultOpen />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Page action' }));
    expect(onPageClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Page action' })).toHaveFocus();
    await user.keyboard('{Escape}');
    const panel = screen.getByRole('region', { name: 'Chat with us' });
    await user.click(within(panel).getByRole('heading', { name: 'Chat with us' }));
    within(panel).getByRole('button', { name: 'Minimise chat' }).focus();
    await user.keyboard('{Escape}');
    expect(panel).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'Open chat' })).toHaveFocus();
  });

  it('can render on the server without accessing the document', () => {
    expect(() => renderToString(<ChatWidget src="about:blank" defaultOpen />)).not.toThrow();
  });
});
