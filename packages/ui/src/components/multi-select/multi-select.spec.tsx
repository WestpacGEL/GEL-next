import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';

import { MultiSelect, MultiSelectItem, MultiSelectSection } from './multi-select.component.js';

import type { MultiSelectProps, MultiSelectValue } from './multi-select.types.js';

const mockOptions = [
  { key: '1', textValue: 'Option 1' },
  { key: '2', textValue: 'Option 2' },
  { key: '3', textValue: 'Option 3' },
];

const mockSectionOptions = [
  { key: '4', textValue: 'Section Option 1' },
  { key: '5', textValue: 'Section Option 2' },
];

describe('MultiSelect', () => {
  it('renders the component', () => {
    const { container } = render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );
    expect(container).toBeInTheDocument();
  });

  it('renders with placeholder text', () => {
    render(
      <MultiSelect
        items={mockOptions}
        placeholder="Choose options"
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    expect(screen.getByText('Choose options')).toBeInTheDocument();
  });

  it('renders with default placeholder when none provided', () => {
    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    expect(screen.getByText('Select')).toBeInTheDocument();
  });

  it('opens dropdown when trigger button is clicked', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('allows single item selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <MultiSelect
        items={mockOptions}
        onSelectionChange={onSelectionChange}
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const option1 = screen.getByText('Option 1');
    await user.click(option1);

    expect(onSelectionChange).toHaveBeenCalled();
  });

  it('allows multiple item selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <MultiSelect
        items={mockOptions}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const option1 = screen.getByText('Option 1');
    const option2 = screen.getByText('Option 2');

    await user.click(option1);
    await user.click(option2);

    expect(onSelectionChange).toHaveBeenCalledTimes(2);
  });

  it('displays selected items correctly', async () => {
    const user = userEvent.setup();
    const selectedKeys = new Set(['1']);

    render(
      <MultiSelect
        items={mockOptions}
        selectedKeys={selectedKeys}
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const listbox = screen.getByRole('listbox');
    const selectedOption = within(listbox).getByRole('option', { name: /Option 1/ });
    expect(selectedOption).toHaveAttribute('aria-checked', 'true');
  });

  it('filters options when typing in search input', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const searchInput = screen.getByRole('textbox');
    await user.type(searchInput, 'Option 1');

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Option 3')).not.toBeInTheDocument();
  });

  it('shows "Select All" functionality for multiple selection mode', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <MultiSelect
        items={mockOptions}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const selectAllButton = screen.getByText('Select all');
    expect(selectAllButton).toBeInTheDocument();

    await user.click(selectAllButton);
    expect(onSelectionChange).toHaveBeenCalled();
  });

  it('renders sections correctly', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect listBoxProps={{ 'aria-label': 'multiselect options' }}>
        <MultiSelectSection key="section1" title="Section 1" items={mockOptions}>
          {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
        </MultiSelectSection>
        <MultiSelectSection key="section2" title="Section 2" items={mockSectionOptions}>
          {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
        </MultiSelectSection>
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    expect(screen.getByText('Section 1')).toBeInTheDocument();
    expect(screen.getByText('Section 2')).toBeInTheDocument();
    expect(screen.getByText('Section Option 1')).toBeInTheDocument();
    expect(screen.getByText('Section Option 2')).toBeInTheDocument();
  });

  it('supports different sizes', () => {
    render(
      <MultiSelect items={mockOptions} size="small" listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('can toggle dropdown open and closed', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');

    // Open dropdown
    await user.click(triggerButton);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Close dropdown by clicking trigger again
    await user.click(triggerButton);

    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('supports keyboard navigation', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');

    // Open dropdown with click (more reliable than Enter)
    await user.click(triggerButton);

    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    // Focus lands on the filter input when the dropdown opens
    await waitFor(() => {
      expect(screen.getByLabelText('Filter options')).toHaveFocus();
    });

    // ArrowDown: filter input -> "Select all" -> first option
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Select all options' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    const option1 = screen.getByRole('option', { name: 'Option 1' });
    expect(option1).toHaveFocus();

    // Space / Enter toggle the focused option
    await user.keyboard(' ');
    expect(option1).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('option', { name: 'Select all options' })).toHaveAttribute('aria-checked', 'mixed');
    await user.keyboard('{Enter}');
    expect(option1).toHaveAttribute('aria-checked', 'false');

    // ArrowUp from the first option goes back to "Select all"
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('option', { name: 'Select all options' })).toHaveFocus();

    // Escape closes and returns focus to the trigger
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
    expect(triggerButton).toHaveFocus();
  });

  it('stays open when the page scrolls while focus is inside the dropdown', async () => {
    const user = userEvent.setup();

    render(
      <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    await user.click(screen.getByRole('combobox'));
    await waitFor(() => {
      expect(screen.getByLabelText('Filter options')).toHaveFocus();
    });

    // Browsers scroll the page when focus moves (or the layout shifts); react-aria's default non-modal
    // popover behaviour would dismiss the dropdown here, mid keyboard navigation.
    fireEvent.scroll(document);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    fireEvent.scroll(document);
    await user.keyboard(' ');

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Option 1' })).toHaveAttribute('aria-checked', 'true');
  });

  it('handles empty items array', () => {
    render(
      <MultiSelect items={[]} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Select')).toBeInTheDocument();
  });

  it('shows item descriptions when provided', async () => {
    const user = userEvent.setup();
    const optionsWithDescriptions = [
      { key: '1', textValue: 'Option 1', description: 'First option description' },
      { key: '2', textValue: 'Option 2', description: 'Second option description' },
    ];

    render(
      <MultiSelect items={optionsWithDescriptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
        {option => (
          <MultiSelectItem key={option.key} description={option.description}>
            {option.textValue}
          </MultiSelectItem>
        )}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    expect(screen.getByText('First option description')).toBeInTheDocument();
    expect(screen.getByText('Second option description')).toBeInTheDocument();
  });

  it('supports controlled selected keys', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const selectedKeys = new Set(['1', '2']);

    render(
      <MultiSelect
        items={mockOptions}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        listBoxProps={{ 'aria-label': 'multiselect options' }}
      >
        {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
      </MultiSelect>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const listbox = screen.getByRole('listbox');
    const option1 = within(listbox).getByRole('option', { name: /Option 1/ });
    const option2 = within(listbox).getByRole('option', { name: /Option 2/ });

    expect(option1).toHaveAttribute('aria-checked', 'true');
    expect(option2).toHaveAttribute('aria-checked', 'true');
  });

  it('maintains search text when dropdown is closed and reopened', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <MultiSelect items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
          {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
        </MultiSelect>
        <div data-testid="outside-element">Outside</div>
      </div>,
    );

    const triggerButton = screen.getByRole('combobox');
    await user.click(triggerButton);

    const searchInput = screen.getByRole('textbox');
    await user.type(searchInput, 'Option 1');

    // Verify filtering worked
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();

    // Close dropdown by clicking outside
    const outsideElement = screen.getByTestId('outside-element');
    await user.click(outsideElement);

    // Reopen dropdown
    await user.click(triggerButton);

    // The search text should be maintained, showing only filtered results
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Option 3')).not.toBeInTheDocument();
  });

  describe('displayValue', () => {
    const countryOptions = [
      { key: 'AU', textValue: 'Australia +61', displayValue: 'AU +61' },
      { key: 'NZ', textValue: 'New Zealand +64', displayValue: 'NZ +64' },
      { key: 'GB', textValue: 'United Kingdom +44' },
    ];

    function CountrySelect({
      items = countryOptions,
      initialKeys = [],
      selectionMode = 'single',
      renderTriggerContent,
    }: {
      items?: MultiSelectValue[];
      initialKeys?: string[];
      selectionMode?: 'single' | 'multiple';
      renderTriggerContent?: MultiSelectProps<MultiSelectValue>['renderTriggerContent'];
    }) {
      const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set(initialKeys));
      return (
        <MultiSelect
          items={items}
          selectionMode={selectionMode}
          selectedKeys={selectedKeys}
          onSelectionChange={keys => setSelectedKeys(keys as Set<string>)}
          listBoxProps={{ 'aria-label': 'country options' }}
          renderTriggerContent={renderTriggerContent}
        >
          {option => (
            <MultiSelectItem key={option.key} textValue={option.textValue} displayValue={option.displayValue}>
              {option.textValue}
            </MultiSelectItem>
          )}
        </MultiSelect>
      );
    }

    // Visible text is hidden from screen readers, which get the textValue from a visually hidden span instead
    const getDisplayedText = () => screen.getByRole('combobox').querySelector('span[aria-hidden="true"]')?.textContent;
    const getScreenReaderText = () => screen.getByRole('combobox').querySelector('.sr-only')?.textContent;

    it('displays the displayValue in the textbox for a controlled selected item', () => {
      render(<CountrySelect initialKeys={['AU']} />);

      expect(getDisplayedText()).toBe('AU +61');
    });

    it('displays the displayValue in the textbox when an item is selected from the dropdown', async () => {
      const user = userEvent.setup();
      render(<CountrySelect />);

      await user.click(screen.getByRole('combobox'));

      const listbox = screen.getByRole('listbox');
      await user.click(within(listbox).getByRole('option', { name: /Australia \+61/ }));

      expect(getDisplayedText()).toBe('AU +61');
    });

    it('provides the textValue to screen readers when displayValue is provided', () => {
      render(<CountrySelect initialKeys={['AU']} />);

      expect(getScreenReaderText()).toBe('Australia +61');
    });

    it('still shows the textValue in the dropdown list', async () => {
      const user = userEvent.setup();
      render(<CountrySelect initialKeys={['AU']} />);

      await user.click(screen.getByRole('combobox'));

      const listbox = screen.getByRole('listbox');
      expect(within(listbox).getByRole('option', { name: /Australia \+61/ })).toBeInTheDocument();
      expect(within(listbox).queryByText('AU +61')).not.toBeInTheDocument();
    });

    it('falls back to textValue when displayValue is not provided', () => {
      render(<CountrySelect initialKeys={['GB']} />);

      expect(getDisplayedText()).toBe('United Kingdom +44');
      expect(getScreenReaderText()).toBe('United Kingdom +44');
    });

    it('displays the displayValue for each selected item in multiple selection mode', () => {
      render(<CountrySelect selectionMode="multiple" initialKeys={['AU', 'NZ', 'GB']} />);

      expect(getDisplayedText()).toBe('AU +61, NZ +64, United Kingdom +44');
      expect(getScreenReaderText()).toBe('Australia +61, New Zealand +64, United Kingdom +44');
    });

    it('shows the textValue in the tooltip when displayValue is provided', async () => {
      const user = userEvent.setup();
      render(<CountrySelect initialKeys={['AU']} />);

      // Keyboard focus opens the tooltip immediately, without the hover delay
      await user.tab();

      expect(screen.getByRole('tooltip')).toHaveTextContent('Australia +61');
    });

    it.each([false, true])('preserves the single-selection section label with custom rendering: %s', async custom => {
      const user = userEvent.setup();
      render(
        <MultiSelect
          selectionMode="single"
          showSingleSectionTitle
          selectedKeys={new Set(['AU'])}
          listBoxProps={{ 'aria-label': 'country options' }}
          renderTriggerContent={custom ? items => `Choice: ${items[0].displayValue}` : undefined}
        >
          <MultiSelectSection key="oceania" title="Oceania" items={countryOptions}>
            {option => (
              <MultiSelectItem key={option.key} textValue={option.textValue} displayValue={option.displayValue}>
                {option.textValue}
              </MultiSelectItem>
            )}
          </MultiSelectSection>
        </MultiSelect>,
      );

      expect(getDisplayedText()).toBe(custom ? 'Choice: AU +61' : 'Oceania: AU +61');
      expect(getScreenReaderText()).toBe('Oceania: Australia +61');
      await user.tab();
      expect(screen.getByRole('tooltip')).toHaveTextContent('Oceania: Australia +61');

      await user.click(screen.getByRole('combobox'));
      await user.type(screen.getByRole('textbox'), 'New');
      expect(getDisplayedText()).toBe(custom ? 'Choice: AU +61' : 'Oceania: AU +61');
      expect(getScreenReaderText()).toBe('Oceania: Australia +61');
    });

    it('keeps the displayValue and screen reader text for previously selected items that are filtered out', async () => {
      const user = userEvent.setup();
      render(<CountrySelect selectionMode="multiple" />);

      await user.click(screen.getByRole('combobox'));
      await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: /Australia \+61/ }));

      await user.type(screen.getByRole('textbox'), 'New');
      await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: /New Zealand \+64/ }));

      expect(getDisplayedText()).toBe('AU +61, NZ +64');
      expect(getScreenReaderText()).toBe('Australia +61, New Zealand +64');
    });

    it.each([false, true])(
      'refreshes selected labels while preserving filtered selections, custom: %s',
      async custom => {
        const user = userEvent.setup();
        const renderTriggerContent: MultiSelectProps<MultiSelectValue>['renderTriggerContent'] = custom
          ? items => items.map(item => `${item.key}: ${item.displayValue ?? item.textValue}`).join(', ')
          : undefined;
        const selection = { initialKeys: ['AU'], renderTriggerContent };
        const { rerender } = render(<CountrySelect {...selection} />);
        expect(getDisplayedText()).toBe(custom ? 'AU: AU +61' : 'AU +61');

        const updatedOptions = [
          { key: 'AU', textValue: 'Australia revised', displayValue: 'AUS' },
          ...countryOptions.slice(1),
        ];
        // CountrySelect retains its selection Set: only the item data changes.
        rerender(<CountrySelect {...selection} items={updatedOptions} />);
        expect(getDisplayedText()).toBe(custom ? 'AU: AUS' : 'AUS');
        expect(getScreenReaderText()).toBe('Australia revised');
        await user.tab();
        expect(screen.getByRole('tooltip')).toHaveTextContent('Australia revised');

        await user.click(screen.getByRole('combobox'));
        await user.type(screen.getByRole('textbox'), 'New');
        expect(within(screen.getByRole('listbox')).queryByRole('option', { name: 'Australia revised' })).toBeNull();
        expect(getDisplayedText()).toBe(custom ? 'AU: AUS' : 'AUS');
        expect(getScreenReaderText()).toBe('Australia revised');

        // A filtered-out item keeps its last known label until it returns to the collection.
        const withoutDisplayValue = [{ key: 'AU', textValue: 'Australia latest' }, ...countryOptions.slice(1)];
        rerender(<CountrySelect {...selection} items={withoutDisplayValue} />);
        expect(getDisplayedText()).toBe(custom ? 'AU: AUS' : 'AUS');
        await user.clear(screen.getByRole('textbox'));
        expect(getDisplayedText()).toBe(custom ? 'AU: Australia latest' : 'Australia latest');
        expect(getScreenReaderText()).toBe('Australia latest');
      },
    );

    it.each([false, true])('resolves selected labels when options arrive later, custom: %s', custom => {
      const renderTriggerContent: MultiSelectProps<MultiSelectValue>['renderTriggerContent'] = custom
        ? items => items.map(item => `${item.key}: ${item.displayValue ?? item.textValue ?? 'Loading'}`).join(', ')
        : undefined;
      const selection = { initialKeys: ['AU'], renderTriggerContent };
      const { rerender } = render(<CountrySelect {...selection} items={[]} />);
      expect(getDisplayedText()).toBe(custom ? 'AU: Loading' : '');

      rerender(<CountrySelect {...selection} items={countryOptions} />);
      expect(getDisplayedText()).toBe(custom ? 'AU: AU +61' : 'AU +61');
      expect(getScreenReaderText()).toBe('Australia +61');
    });

    it('renders custom ordering while preserving list order, filtered selections and clearing', async () => {
      const user = userEvent.setup();
      render(
        <CountrySelect
          selectionMode="multiple"
          initialKeys={['AU', 'GB']}
          renderTriggerContent={items => (
            <strong>
              {[...items]
                .sort((a, b) => String(b.key).localeCompare(String(a.key)))
                .map(item => `${item.key}:${item.displayValue ?? item.textValue}`)
                .join(' | ')}
            </strong>
          )}
        />,
      );

      const trigger = screen.getByRole('combobox');
      expect(within(trigger).getByText('GB:United Kingdom +44 | AU:AU +61')).toBeVisible();
      expect(getScreenReaderText()).toBe('Australia +61, United Kingdom +44');
      await user.tab();
      expect(screen.getByRole('tooltip')).toHaveTextContent('Australia +61, United Kingdom +44');
      await user.click(trigger);
      const listbox = within(screen.getByRole('listbox'));
      expect(listbox.getAllByRole('option')).toEqual([
        listbox.getByRole('option', { name: 'Australia +61' }),
        listbox.getByRole('option', { name: 'New Zealand +64' }),
        listbox.getByRole('option', { name: 'United Kingdom +44' }),
      ]);

      await user.type(screen.getByRole('textbox'), 'New');
      await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'New Zealand +64' }));
      expect(within(trigger).getByText('NZ:NZ +64 | GB:United Kingdom +44 | AU:AU +61')).toBeVisible();
      expect(getScreenReaderText()).toBe('Australia +61, United Kingdom +44, New Zealand +64');

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      await user.click(screen.getByRole('button'));
      expect(trigger).toHaveTextContent('Select');
      expect(getScreenReaderText()).toBeUndefined();
      expect(screen.queryByText(/items selected/)).not.toBeInTheDocument();
    });

    it('respects an empty custom result instead of restoring the default selected text', () => {
      render(<CountrySelect initialKeys={['AU']} renderTriggerContent={() => null} />);

      expect(getDisplayedText()).toBe('');
      expect(getScreenReaderText()).toBe('Australia +61');
    });

    it('updates custom content when the parent changes selection or replaces and removes the callback', () => {
      function renderSelection(
        selectedKeys: Set<string>,
        renderTriggerContent?: MultiSelectProps<MultiSelectValue>['renderTriggerContent'],
      ) {
        return (
          <MultiSelect
            items={countryOptions}
            selectedKeys={selectedKeys}
            renderTriggerContent={renderTriggerContent}
            placeholder="Choose countries"
            listBoxProps={{ 'aria-label': 'country options' }}
          >
            {option => (
              <MultiSelectItem key={option.key} textValue={option.textValue} displayValue={option.displayValue}>
                {option.textValue}
              </MultiSelectItem>
            )}
          </MultiSelect>
        );
      }

      const selectedKeys = new Set(['AU']);
      const { rerender } = render(renderSelection(selectedKeys, items => `Code: ${items[0].key}`));
      expect(getDisplayedText()).toBe('Code: AU');

      // Keep the same selection object: a new renderer must not depend on a selection change.
      rerender(renderSelection(selectedKeys, items => `Country: ${items[0].textValue}`));
      expect(getDisplayedText()).toBe('Country: Australia +61');

      rerender(renderSelection(new Set(['NZ']), items => `Country: ${items[0].textValue}`));
      expect(getDisplayedText()).toBe('Country: New Zealand +64');
      expect(getScreenReaderText()).toBe('New Zealand +64');

      rerender(renderSelection(new Set(['NZ'])));
      expect(getDisplayedText()).toBe('NZ +64');

      rerender(renderSelection(new Set(), () => 'Must not replace the placeholder'));
      expect(screen.getByRole('combobox')).toHaveTextContent('Choose countries');
      expect(screen.queryByText('Must not replace the placeholder')).not.toBeInTheDocument();
      expect(screen.queryByText(/items? selected/)).not.toBeInTheDocument();
    });

    it('updates custom content and the selected count when Select all is toggled', async () => {
      const user = userEvent.setup();
      render(
        <CountrySelect
          selectionMode="multiple"
          initialKeys={['AU']}
          renderTriggerContent={items =>
            items
              .map(item => item.key)
              .sort((a, b) => String(a).localeCompare(String(b)))
              .join(' / ')
          }
        />,
      );

      expect(getDisplayedText()).toBe('AU');
      await user.click(screen.getByRole('combobox'));
      const selectAll = screen.getByRole('option', { name: 'Select all options' });
      expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
      await user.click(selectAll);
      expect(getDisplayedText()).toBe('AU / GB / NZ');
      expect(screen.getByText('3 items selected')).toBeVisible();
      expect(selectAll).toHaveAttribute('aria-checked', 'true');

      await user.click(selectAll);
      expect(screen.getByRole('combobox')).toHaveTextContent('Select');
      expect(screen.queryByText(/items? selected/)).not.toBeInTheDocument();
      expect(selectAll).toHaveAttribute('aria-checked', 'false');
    });
  });

  describe('ref', () => {
    it('points at the trigger button', () => {
      const ref = createRef<HTMLButtonElement>();
      render(
        <MultiSelect ref={ref} items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
          {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
        </MultiSelect>,
      );
      expect(ref.current).toBe(screen.getByRole('combobox'));
    });

    it('focus() moves focus to the trigger button', () => {
      const ref = createRef<HTMLButtonElement>();
      render(
        <MultiSelect ref={ref} items={mockOptions} listBoxProps={{ 'aria-label': 'multiselect options' }}>
          {option => <MultiSelectItem key={option.key}>{option.textValue}</MultiSelectItem>}
        </MultiSelect>,
      );
      act(() => ref.current?.focus());
      expect(screen.getByRole('combobox')).toHaveFocus();
    });
  });
});
