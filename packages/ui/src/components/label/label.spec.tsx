import { render, screen } from '@testing-library/react';

import { Label } from './label.component.js';

describe('Label', () => {
  it.each([false, true])('preserves label associations and custom classes with srOnly=%s', srOnly => {
    render(
      <>
        <Label className="text-text-muted" htmlFor="search" id="search-label" srOnly={srOnly}>
          Search
        </Label>
        <input id="search" />
        <input aria-labelledby="search-label" />
      </>,
    );

    const inputs = screen.getAllByRole('textbox', { name: 'Search' });
    expect(inputs).toHaveLength(2);
    expect(screen.getByLabelText('Search', { selector: '#search' })).toBe(inputs[0]);
    expect(screen.getByText('Search')).toHaveClass('text-text-muted');
    if (srOnly) expect(screen.getByText('Search')).toHaveClass('sr-only');
  });

  it.each([false, true])('names its fieldset when rendered as a legend with srOnly=%s', srOnly => {
    render(
      <fieldset>
        <Label srOnly={srOnly} tag="legend">
          Search options
        </Label>
        <input aria-label="Search" />
      </fieldset>,
    );

    expect(screen.getByRole('group', { name: 'Search options' })).toContainElement(
      screen.getByRole('textbox', { name: 'Search' }),
    );
  });
});
