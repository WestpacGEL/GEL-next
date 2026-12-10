import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';

import { FocusHandle } from '../../hook/focus-manager-ref.hook.js';

import { CheckboxGroup } from './checkbox-group.component.js';

describe('CheckboxGroup', () => {
  it('renders the component', () => {
    const { container } = render(
      <CheckboxGroup
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
        ]}
      />,
    );
    expect(container).toBeInTheDocument();
  });

  it('should render Options when passed in through checkboxes prop', () => {
    const { getByText } = render(
      <CheckboxGroup
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
        ]}
      />,
    );
    expect(getByText('Option 1')).toBeInTheDocument();
    expect(getByText('Option 2')).toBeInTheDocument();
  });

  it('should hide Options when showAmount prop is passed', async () => {
    const user = userEvent.setup();

    const { getByText } = render(
      <CheckboxGroup
        showAmount={1}
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
          { value: 'Option 3', label: 'Option 3' },
        ]}
      />,
    );
    expect(getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Option 3')).not.toBeInTheDocument();
    expect(getByText('Show 2 more items')).toBeInTheDocument();
    await act(() => user.click(getByText('Show 2 more items')));
    expect(getByText('Option 2')).toBeInTheDocument();
    expect(getByText('Option 3')).toBeInTheDocument();
  });

  it('should display correct text on button showAmount prop is passed and there is only one hidden', () => {
    const { getByText } = render(
      <CheckboxGroup
        showAmount={1}
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
        ]}
      />,
    );
    expect(getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();
    expect(getByText('Show 1 more item')).toBeInTheDocument();
  });

  it('should fire onChange when checkbox item selected', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole } = render(
      <CheckboxGroup
        onChange={onChange}
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
        ]}
      />,
    );
    await act(() => user.click(getByRole('checkbox', { name: 'Option 1' })));
    expect(onChange).toBeCalled();
  });

  it('should have multiple checkbox items checked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { getByRole, getAllByRole } = render(
      <CheckboxGroup
        onChange={onChange}
        label="test"
        checkboxes={[
          { value: 'Option 1', label: 'Option 1' },
          { value: 'Option 2', label: 'Option 2' },
          { value: 'Option 3', label: 'Option 3' },
        ]}
      />,
    );
    await act(() => user.click(getByRole('checkbox', { name: 'Option 1' })));
    await act(() => user.click(getByRole('checkbox', { name: 'Option 2' })));
    expect(getAllByRole('checkbox', { checked: true }).length).toBe(2);
  });

  describe('indeterminate', () => {
    it.each(['medium', 'large'] as const)('exposes all selection states at %s size', async size => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <CheckboxGroup
          label="Selection states"
          size={size}
          defaultValue={['checked', 'mixed', 'disabled']}
          onChange={onChange}
          checkboxes={[
            { value: 'unchecked', label: 'Unchecked', isIndeterminate: true },
            { value: 'checked', label: 'Checked' },
            { value: 'mixed', label: 'Indeterminate', isIndeterminate: true },
            { value: 'disabled', label: 'Disabled indeterminate', isIndeterminate: true, isDisabled: true },
          ]}
        />,
      );

      const unchecked = screen.getByRole('checkbox', { name: 'Unchecked' });
      const checked = screen.getByRole('checkbox', { name: /Checked$/ });
      const mixed = screen.getByRole('checkbox', { name: 'Indeterminate' });
      const disabled = screen.getByRole('checkbox', { name: 'Disabled indeterminate' });

      expect(unchecked).not.toBeChecked();
      expect(unchecked).toBePartiallyChecked();
      expect(checked).toBeChecked();
      expect(checked).not.toBePartiallyChecked();
      expect(mixed).toBeChecked();
      expect(mixed).toBePartiallyChecked();
      expect(disabled).toBeDisabled();
      expect(disabled).toBeChecked();
      expect(disabled).toBePartiallyChecked();

      await user.click(disabled);
      expect(disabled).toBeChecked();
      expect(disabled).toBePartiallyChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    it.each(['mouse', 'keyboard'])('toggles selection using %s without clearing mixed state', async method => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <CheckboxGroup
          label="Options"
          defaultValue={['other']}
          onChange={onChange}
          checkboxes={[
            { value: 'mixed', label: 'Mixed option', isIndeterminate: true },
            { value: 'other', label: 'Other option' },
          ]}
        />,
      );
      const checkbox = screen.getByRole('checkbox', { name: 'Mixed option' });
      expect(checkbox).not.toBeChecked();
      expect(checkbox).toBePartiallyChecked();

      await user.tab();
      expect(checkbox).toHaveFocus();

      if (method === 'mouse') {
        await user.click(screen.getByText('Mixed option'));
      } else {
        await user.keyboard(' ');
      }
      expect(checkbox).toBeChecked();
      expect(checkbox).toBePartiallyChecked();
      expect(checkbox).toHaveFocus();
      expect(onChange).toHaveBeenNthCalledWith(1, ['other', 'mixed']);

      if (method === 'mouse') {
        await user.click(screen.getByText('Mixed option'));
      } else {
        await user.keyboard(' ');
      }
      expect(checkbox).not.toBeChecked();
      expect(checkbox).toBePartiallyChecked();
      expect(checkbox).toHaveFocus();
      expect(screen.getByRole('checkbox', { name: /Other option$/ })).toBeChecked();
      expect(onChange).toHaveBeenNthCalledWith(2, ['other']);
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it.each([true, false])('clears mixed state on rerender without changing selection (selected: %s)', selected => {
      const onChange = vi.fn();
      const defaultValue = selected ? ['mixed'] : [];
      const { rerender } = render(
        <CheckboxGroup
          label="Options"
          defaultValue={defaultValue}
          onChange={onChange}
          checkboxes={[{ value: 'mixed', label: 'Mixed option', isIndeterminate: true }]}
        />,
      );

      expect(screen.getByRole('checkbox', { name: /Mixed option$/ })).toHaveProperty('checked', selected);
      expect(screen.getByRole('checkbox', { name: /Mixed option$/ })).toBePartiallyChecked();

      rerender(
        <CheckboxGroup
          label="Options"
          defaultValue={defaultValue}
          onChange={onChange}
          checkboxes={[{ value: 'mixed', label: 'Mixed option', isIndeterminate: false }]}
        />,
      );

      expect(screen.getByRole('checkbox', { name: /Mixed option$/ })).not.toBePartiallyChecked();
      expect(screen.getByRole('checkbox', { name: /Mixed option$/ })).toHaveProperty('checked', selected);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('ref', () => {
    it('focus() skips disabled checkboxes and focuses the first enabled one', () => {
      const ref = createRef<FocusHandle>();
      render(
        <CheckboxGroup
          ref={ref}
          label="test"
          checkboxes={[
            { value: 'Option 1', label: 'Option 1', isDisabled: true },
            { value: 'Option 2', label: 'Option 2' },
          ]}
        />,
      );
      act(() => ref.current?.focus());
      expect(screen.getByRole('checkbox', { name: 'Option 2' })).toHaveFocus();
    });

    it('focus() works when checkboxes are added after mount', () => {
      const ref = createRef<FocusHandle>();
      const { rerender } = render(<CheckboxGroup ref={ref} label="test" checkboxes={[]} />);
      rerender(<CheckboxGroup ref={ref} label="test" checkboxes={[{ value: 'Option 1', label: 'Option 1' }]} />);
      act(() => ref.current?.focus());
      expect(screen.getByRole('checkbox', { name: 'Option 1' })).toHaveFocus();
    });

    it('show more moves focus to the first revealed checkbox', async () => {
      const user = userEvent.setup();
      render(
        <CheckboxGroup
          showAmount={1}
          label="test"
          checkboxes={[
            { value: 'Option 1', label: 'Option 1' },
            { value: 'Option 2', label: 'Option 2' },
            { value: 'Option 3', label: 'Option 3' },
          ]}
        />,
      );
      await act(() => user.click(screen.getByText('Show 2 more items')));
      expect(screen.getByRole('checkbox', { name: 'Option 2' })).toHaveFocus();
    });
  });
});
