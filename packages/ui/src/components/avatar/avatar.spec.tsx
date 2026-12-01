import { act, render, screen, within } from '@testing-library/react';

import { Avatar } from './avatar.component.js';

describe('Avatar', () => {
  it('renders the component with a single accessible name', () => {
    render(<Avatar name="Chat assistant" />);
    expect(screen.getByRole('img', { name: 'Chat assistant' })).toBeVisible();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('hides decorative avatars from assistive technology', () => {
    render(<Avatar name="Chat assistant" initials="CA" decorative />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('CA')).toBeVisible();
  });

  it('falls back after an image fails and tries a replacement image', () => {
    const { rerender } = render(<Avatar name="Chat assistant" initials="CA" src="/avatar.svg" />);
    const avatar = screen.getByRole('img', { name: 'Chat assistant' });
    const image = within(avatar).getByAltText('');
    act(() => {
      image.dispatchEvent(new Event('error'));
    });
    expect(screen.getByText('CA')).toBeVisible();
    expect(within(avatar).queryByAltText('')).not.toBeInTheDocument();

    rerender(<Avatar name="Chat assistant" initials="CA" src="/replacement.svg" />);
    expect(within(avatar).getByAltText('')).toHaveAttribute('src', '/replacement.svg');
  });
});
