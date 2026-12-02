/* eslint-disable no-console */
import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';

import { CheckboxGroup } from './checkbox-group.component.js';

const meta: Meta<typeof CheckboxGroup> = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  tags: ['autodocs'],
  decorators: [
    (Story: StoryFn) => (
      <div className="flex">
        <Story />
      </div>
    ),
  ],
  args: {
    label: <h2>Test</h2>,
  },
  argTypes: {
    orientation: {
      description:
        "Controls orientation of `Checkbox` components, can't be applied directly on `Checkbox` \n\n `'horizontal'` `'vertical'`",
      type: { name: 'enum', value: ['horizontal', 'vertical'] },
    },
    isDisabled: {
      description: 'Controls whether all checkbox items are disabled or not',
      type: { name: 'boolean' },
    },
    label: {
      description:
        'Not part of original GEL component but added for compatability with React Aria and accessibility. Styling can be done by passing tag with className as value.',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * > Default usage example
 */
export const Default: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
  },
};

/**
 * > Default usage example
 */
export const LongLines: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      {
        value: 'Option 3',
        label:
          'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Et odit labore illo sint tempora magnam modi nesciunt consectetur vitae maiores itaque reiciendis sunt nisi ullam officiis, provident fugiat, esse iste adipisci repellat! Incidunt delectus, pariatur quaerat vitae aspernatur eveniet libero.',
      },
    ],
  },
};

/**
 * > CheckboxGroup with default value
 */
export const DefaultValue: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
    defaultValue: ['Option 1'],
  },
};

/**
 * > Unchecked, checked, and indeterminate checkboxes with both underlying selection values.
 * > The labels describe the initial selection. The consumer sets isIndeterminate per option.
 * > Click or press Space to toggle selection without automatic three-state cycling.
 */
export const SelectionStates: Story = {
  args: {
    label: 'Selection states (medium)',
    size: 'medium',
    defaultValue: ['checked', 'mixed'],
    checkboxes: [
      { value: 'unchecked', label: 'Unchecked' },
      { value: 'checked', label: 'Checked' },
      { value: 'mixed-unselected', label: 'Indeterminate (unselected)', isIndeterminate: true },
      { value: 'mixed', label: 'Indeterminate (selected)', isIndeterminate: true },
    ],
    onChange: fn(),
  },
};

/**
 * > The same four selection states at large size. The centred dash scales with the checkbox width.
 */
export const SelectionStatesLarge: Story = {
  args: {
    ...SelectionStates.args,
    label: 'Selection states (large)',
    size: 'large',
    onChange: fn(),
  },
};

const SELECT_ALL_OPTIONS = [
  { value: 'Option 1', label: 'Option 1' },
  { value: 'Option 2', label: 'Option 2' },
  { value: 'Option 3', label: 'Option 3' },
];

/**
 * > Select all derives its checked and indeterminate states from the selected options.
 * > Click or press Space to select all from a partial selection, or clear all when everything is selected.
 */
export const SelectAll = () => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>(['Option 1']);
  const allSelected = selectedOptions.length === SELECT_ALL_OPTIONS.length;
  const isIndeterminate = selectedOptions.length > 0 && !allSelected;

  return (
    <div className="flex flex-col gap-4">
      <CheckboxGroup
        aria-label="Select all options"
        checkboxes={[{ value: 'all', label: 'Select all', isIndeterminate }]}
        value={allSelected ? ['all'] : []}
        onChange={() => setSelectedOptions(allSelected ? [] : SELECT_ALL_OPTIONS.map(option => option.value))}
      />
      <CheckboxGroup
        label="Options"
        hintMessage="Select individual options or use Select all."
        checkboxes={SELECT_ALL_OPTIONS}
        value={selectedOptions}
        onChange={setSelectedOptions}
      />
    </div>
  );
};

/**
 * > CheckboxGroup with checkboxes aligned horizontally
 */
export const Inline: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
    orientation: 'horizontal',
  },
};

/**
 * > Horizontal long lines
 */
export const InlineLongLines: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      {
        value: 'Option 3',
        label:
          'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Et odit labore illo sint tempora magnam modi nesciunt consectetur vitae maiores itaque reiciendis sunt nisi ullam officiis, provident fugiat, esse iste adipisci repellat! Incidunt delectus, pariatur quaerat vitae aspernatur eveniet libero.',
      },
    ],
    orientation: 'horizontal',
  },
};

/**
 * > Disabled checkboxes, including an indeterminate checkbox.
 */
export const Disabled: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
      { value: 'disabled', label: 'Disabled indeterminate', isIndeterminate: true },
    ],
    isDisabled: true,
    defaultValue: ['Option 1', 'disabled'],
  },
};

/**
 * > CheckboxGroup with large checkboxes
 */
export const Large: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
    size: 'large',
  },
};

/**
 * > CheckboxGroup that has hidden checkboxes that will be revealed on clicking on button
 */
export const HiddenItems: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
    showAmount: 1,
  },
};

/**
 * > Hint text
 */
export const HintText: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1', hint: 'This is hint text 1' },
      { value: 'Option 2', label: 'Option 2', hint: 'This is hint text 2' },
      { value: 'Option 3', label: 'Option 3', hint: 'This is hint text 3' },
    ],
  },
};

/**
 * > On change (check console log)
 */
export const OnChange: Story = {
  args: {
    checkboxes: [
      { value: 'Option 1', label: 'Option 1', hint: 'This is hint text 1' },
      { value: 'Option 2', label: 'Option 2', hint: 'This is hint text 2' },
      { value: 'Option 3', label: 'Option 3', hint: 'This is hint text 3' },
    ],
    onChange: e => console.log(e),
  },
};

/**
 * Error message and label
 */
export const ErrorMessageAndLabel: Story = {
  args: {
    label: 'Are you an existing customer?',
    errorMessage: 'This is an inline error message',
    validationState: 'invalid',
    hintMessage: 'Hint: choose from one of the following options',
    checkboxes: [
      { value: 'Option 1', label: 'Option 1' },
      { value: 'Option 2', label: 'Option 2' },
      { value: 'Option 3', label: 'Option 3' },
    ],
  },
};
