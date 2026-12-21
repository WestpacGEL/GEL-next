import { act, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';

import { Switch } from './switch.component.js';

describe('Switch', () => {
  it('renders the component', () => {
    const { container } = render(<Switch label="test switch" />);
    expect(container).toBeInTheDocument();
  });

  it('should render with switch role', () => {
    const { getByRole } = render(<Switch label="test switch" />);
    expect(getByRole('switch', { name: 'test switch' })).toBeInTheDocument();
  });

  it('should use defaultSelected for the initial state', () => {
    const { getByRole } = render(<Switch label="default selected" defaultSelected checked={false} />);
    expect(getByRole('switch', { name: 'default selected' })).toBeChecked();
  });

  it('should be checked when clicked', async () => {
    const user = userEvent.setup();
    const { getByLabelText } = render(<Switch label="checked" />);
    await act(() => user.click(getByLabelText('checked')));
    expect(getByLabelText('checked')).toBeChecked();
  });

  it('should be disabled when isDisabled prop passed', () => {
    const { getByLabelText } = render(<Switch label="disabled" isDisabled />);
    expect(getByLabelText('disabled')).toBeDisabled();
  });

  it('should fire onChange when switch is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { getByLabelText } = render(<Switch label="onChange" onChange={onChange} />);
    await act(() => user.click(getByLabelText('onChange')));
    expect(onChange).toBeCalled();
  });

  describe('ref', () => {
    it('points at the switch input', () => {
      const ref = createRef<HTMLInputElement>();
      const { getByLabelText } = render(<Switch ref={ref} label="test switch" />);
      expect(ref.current).toBe(getByLabelText('test switch'));
    });

    it('focus() moves focus to the switch input', () => {
      const ref = createRef<HTMLInputElement>();
      const { getByLabelText } = render(<Switch ref={ref} label="test switch" />);
      act(() => ref.current?.focus());
      expect(getByLabelText('test switch')).toHaveFocus();
    });
  });
});
