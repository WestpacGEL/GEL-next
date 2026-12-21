import { render, screen } from '@testing-library/react';

import { ProgressIndicator } from './progress-indicator.component.js';

describe('ProgressIndicator', () => {
  it('renders the component', () => {
    const { container } = render(<ProgressIndicator />);
    expect(container).toBeInTheDocument();
  });

  it('has the exact Loading status name and a decorative spinner', () => {
    render(<ProgressIndicator />);

    const status = screen.getByRole('status', { name: 'Loading' });
    expect(status).toBeInTheDocument();
    expect(status.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
