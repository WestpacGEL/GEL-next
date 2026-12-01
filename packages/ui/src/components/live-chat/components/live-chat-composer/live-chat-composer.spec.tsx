import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';

import { LiveChatComposer } from './live-chat-composer.component.js';

describe('LiveChatComposer', () => {
  it('renders the component with a labelled field and keyboard instructions', () => {
    render(<LiveChatComposer onSend={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveAccessibleDescription(
      'Enter to send. Shift+Enter for a new line.',
    );
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  it('sends trimmed multiline text with Enter, then clears and keeps focus in the field', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<LiveChatComposer onSend={onSend} />);
    const input = screen.getByRole('textbox', { name: 'Message' });
    await user.type(input, '  First line{Shift>}{Enter}{/Shift}Second line  ');
    expect(input).toHaveValue('  First line\nSecond line  ');
    expect(onSend).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledExactlyOnceWith('First line\nSecond line');
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('does not send whitespace-only drafts or Enter used to compose characters', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<LiveChatComposer onSend={onSend} defaultValue="   " />);
    const input = screen.getByRole('textbox', { name: 'Message' });
    await user.click(input);
    await user.keyboard('{Enter}');
    expect(onSend).not.toHaveBeenCalled();
    await user.type(input, 'こんにちは');
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    });
    expect(onSend).not.toHaveBeenCalled();
    expect(input).toHaveValue('   こんにちは');
  });

  it('supports a controlled draft and sending through the button', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    function ControlledComposer() {
      const [value, setValue] = useState('Draft');
      return <LiveChatComposer value={value} onValueChange={setValue} onSend={onSend} />;
    }
    render(<ControlledComposer />);
    await user.type(screen.getByRole('textbox', { name: 'Message' }), ' reply');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalledExactlyOnceWith('Draft reply');
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
  });

  it('prevents editing and submission when disabled, including a nonempty draft', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<LiveChatComposer onSend={onSend} defaultValue="Unsent draft" disabled />);
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeDisabled();
    const button = screen.getByRole('button', { name: 'Send' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onSend).not.toHaveBeenCalled();
  });
});
