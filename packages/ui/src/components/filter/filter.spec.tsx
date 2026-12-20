import { act, fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { FilterButtons, FilterInput } from './components/index.js';
import { Filter } from './filter.component.js';

const UNITED_STATES = 'United States';
const ALL_INTERNATIONAL = 'All International';

const filterButtons = [
  {
    id: 'one',
    text: UNITED_STATES,
  },
  {
    id: 'two',
    text: ALL_INTERNATIONAL,
  },
];

const fiveButtons = [
  { id: 'one', text: 'One' },
  { id: 'two', text: 'Two' },
  { id: 'three', text: 'Three' },
  { id: 'four', text: 'Four' },
  { id: 'five', text: 'Five' },
];

describe('Filter', () => {
  const onChange = vi.fn();
  const onClick = vi.fn();

  const TestFilter = () => {
    const [selected, setSelected] = useState<string>('one');

    return (
      <Filter>
        <FilterInput onChange={onChange} />
        <FilterButtons
          selectedButton={selected}
          onClick={id => {
            onClick();
            setSelected(id);
          }}
          filterButtons={filterButtons}
        />
      </Filter>
    );
  };

  it('should render Filter', () => {
    const { container } = render(<TestFilter />);
    expect(container).toBeInTheDocument();
  });

  it('should render all buttons', () => {
    const { getByText } = render(<TestFilter />);
    expect(getByText(UNITED_STATES)).toBeInTheDocument();
    expect(getByText(ALL_INTERNATIONAL)).toBeInTheDocument();
  });

  it('should change selected button and call onClick when clicked', async () => {
    const user = userEvent.setup();
    const { getByRole } = render(<TestFilter />);
    const defaultSelectedButton = getByRole('button', { name: UNITED_STATES });
    const defaultNotSelectedButton = getByRole('button', { name: ALL_INTERNATIONAL });
    expect(defaultSelectedButton).toHaveClass('bg-surface-hero');
    expect(defaultNotSelectedButton).not.toHaveClass('bg-surface-hero');

    await act(() => user.click(defaultNotSelectedButton));

    expect(onClick).toBeCalled();
    expect(defaultSelectedButton).not.toHaveClass('bg-surface-hero');
    expect(defaultNotSelectedButton).toHaveClass('bg-surface-hero');
  });

  it('should call onChange when something is typed in the input', async () => {
    const user = userEvent.setup();
    const { getByRole } = render(<TestFilter />);
    const searchInput = getByRole('textbox');

    await act(() => user.type(searchInput, 'test'));
    expect(onChange).toBeCalled();
  });

  it('should not throw when filterButtons shrinks and grows', () => {
    const threeButtons = fiveButtons.slice(0, 3);

    const { getByText, queryByText, rerender } = render(
      <FilterButtons filterButtons={fiveButtons} selectedButton="one" onClick={onClick} />,
    );
    expect(getByText('Five')).toBeInTheDocument();

    expect(() => {
      rerender(<FilterButtons filterButtons={threeButtons} selectedButton="one" onClick={onClick} />);
    }).not.toThrow();
    expect(getByText('Three')).toBeInTheDocument();
    expect(queryByText('Four')).not.toBeInTheDocument();
    expect(queryByText('Five')).not.toBeInTheDocument();

    expect(() => {
      rerender(<FilterButtons filterButtons={fiveButtons} selectedButton="one" onClick={onClick} />);
    }).not.toThrow();
    expect(getByText('Five')).toBeInTheDocument();

    expect(() => {
      rerender(<FilterButtons filterButtons={[]} selectedButton="one" onClick={onClick} />);
    }).not.toThrow();
    expect(queryByText('One')).not.toBeInTheDocument();
  });

  it('should not throw when clicking scroll buttons after filterButtons shrinks past previous scrollTarget', () => {
    const { container, getByRole, rerender } = render(
      <FilterButtons filterButtons={fiveButtons} selectedButton="one" onClick={onClick} />,
    );

    const list = getByRole('list');
    const scrollTo = vi.fn();
    const scrollBy = vi.fn();
    list.scrollTo = scrollTo;
    list.scrollBy = scrollBy;
    Object.defineProperty(list, 'clientWidth', { value: 250, configurable: true });
    Object.defineProperty(list, 'scrollWidth', { value: 500, configurable: true });

    list.querySelectorAll('button').forEach((button, index) => {
      Object.defineProperty(button, 'offsetLeft', { value: index * 100, configurable: true });
      Object.defineProperty(button, 'clientWidth', { value: 100, configurable: true });
      Object.defineProperty(button, 'offsetWidth', { value: 100, configurable: true });
    });

    fireEvent.scroll(list);

    const [leftScrollButton, rightScrollButton] = container.querySelectorAll('button[aria-hidden="true"]');
    fireEvent.click(rightScrollButton);
    expect(scrollTo).toHaveBeenCalledWith({ left: 174, behavior: 'smooth' });

    rerender(<FilterButtons filterButtons={fiveButtons.slice(0, 2)} selectedButton="one" onClick={onClick} />);

    expect(() => {
      fireEvent.click(leftScrollButton);
      fireEvent.click(rightScrollButton);
    }).not.toThrow();
    expect(scrollBy).toHaveBeenCalledWith({ left: 250, behavior: 'smooth' });
  });
});
