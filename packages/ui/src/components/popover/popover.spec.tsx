import { act, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HelpIcon } from '../icon/index.js';

import { Popover } from './popover.component.js';

describe('Popover', () => {
  const panelContent = 'Test content';

  it('renders the component', () => {
    const { container } = render(<Popover content={panelContent}>Test</Popover>);
    expect(container).toBeInTheDocument();
  });

  it('should render icon for button when icon passed', () => {
    const { getByLabelText } = render(<Popover content={panelContent} icon={HelpIcon} />);
    expect(getByLabelText('Help')).toBeInTheDocument();
  });

  it('should render popover when button clicked and handle callback with native event to let parent consume event object as per needs', async () => {
    const handleParentOnClick = vi
      .fn()
      .mockImplementation((event: React.MouseEvent<HTMLElement>) => event.stopPropagation());
    const user = userEvent.setup();
    const { getByRole, getByText } = render(
      <Popover content={panelContent} onClick={e => handleParentOnClick(e)}>
        Test
      </Popover>,
    );
    act(() => {
      user.click(getByRole('button', { name: 'Test' }));
    });
    await waitFor(() => {
      expect(getByText(panelContent)).toBeInTheDocument();
    });
    await waitFor(() => expect(handleParentOnClick).toHaveReturned());
  });

  it('should render heading when heading passed as prop', () => {
    const { getByText } = render(
      <Popover content={panelContent} heading="test heading" open>
        Test
      </Popover>,
    );

    expect(getByText('test heading')).toBeInTheDocument();
  });

  it('should name the trigger with the label prop and name the dialog from the trigger', () => {
    const { getByRole } = render(
      <Popover content={panelContent} icon={HelpIcon} label="More information about ABNs" open />,
    );

    expect(getByRole('button', { name: 'More information about ABNs' })).toBeInTheDocument();
    expect(getByRole('dialog', { name: 'More information about ABNs' })).toBeInTheDocument();
  });

  it('should name the dialog from the trigger text when no label is passed', () => {
    const { getByRole } = render(
      <Popover content={panelContent} open>
        Test
      </Popover>,
    );

    expect(getByRole('dialog', { name: 'Test' })).toBeInTheDocument();
  });

  it('should show the popover by default without taking focus if open is passed as prop', () => {
    const { getByRole, getByText } = render(
      <Popover content={panelContent} open>
        Test
      </Popover>,
    );

    expect(getByText(panelContent)).toBeInTheDocument();
    expect(getByRole('dialog')).not.toHaveFocus();
  });

  it('should focus the dialog on open and tab past the static content to the close button', async () => {
    const user = userEvent.setup();
    const { getByRole } = render(
      <Popover content={panelContent} heading="test heading">
        Test
      </Popover>,
    );

    await user.click(getByRole('button', { name: 'Test' }));
    await waitFor(() => expect(getByRole('dialog', { name: 'Test' })).toHaveFocus());

    await user.tab();
    expect(getByRole('button', { name: 'Close popover' })).toHaveFocus();
  });

  it('should close popover and return focus to the trigger when close button clicked', async () => {
    const user = userEvent.setup();
    const { getByRole, getByText, queryByText } = render(<Popover content={panelContent}>Test</Popover>);
    act(() => {
      user.click(getByRole('button', { name: 'Test' }));
    });
    await waitFor(() => {
      expect(getByText(panelContent)).toBeInTheDocument();
    });
    act(() => {
      user.click(getByRole('button', { name: 'Close popover' }));
    });
    await waitFor(() => {
      expect(queryByText(panelContent)).not.toBeInTheDocument();
    });
    expect(getByRole('button', { name: 'Test' })).toHaveFocus();
  });

  it('should close popover and return focus to the trigger when Escape is pressed', async () => {
    const user = userEvent.setup();
    const { getByRole, getByText, queryByText } = render(<Popover content={panelContent}>Test</Popover>);
    act(() => {
      user.click(getByRole('button', { name: 'Test' }));
    });
    await waitFor(() => {
      expect(getByText(panelContent)).toBeInTheDocument();
    });
    act(() => {
      user.keyboard('[Escape]');
    });
    await waitFor(() => {
      expect(queryByText(panelContent)).not.toBeInTheDocument();
    });
    expect(getByRole('button', { name: 'Test' })).toHaveFocus();
  });
});
