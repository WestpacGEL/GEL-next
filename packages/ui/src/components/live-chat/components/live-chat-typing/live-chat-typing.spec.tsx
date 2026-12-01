import { render, screen } from '@testing-library/react';

import { LiveChatTyping } from './live-chat-typing.component.js';

describe('LiveChatTyping', () => {
  it('renders the component with a persistent, initially empty status that follows the typing state', () => {
    const { rerender } = render(<LiveChatTyping sender="Chat assistant" />);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    rerender(<LiveChatTyping sender="Chat assistant" isTyping />);
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveAttribute('aria-atomic', 'true');
    expect(status).toHaveTextContent('Chat assistant is typing…');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    rerender(<LiveChatTyping sender="Chat assistant" isTyping={false} />);
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toBeEmptyDOMElement();
  });

  it('supports a localised announcement without exposing duplicate bubble content', () => {
    render(<LiveChatTyping sender="Asistente" isTyping label="El asistente está escribiendo…" avatar={null} />);
    expect(screen.getByRole('status')).toHaveTextContent('El asistente está escribiendo…');
    expect(screen.queryByText('Asistente is typing…')).not.toBeInTheDocument();
    expect(screen.getByText('Asistente').closest('article')).toHaveAttribute('aria-hidden', 'true');
  });
});
