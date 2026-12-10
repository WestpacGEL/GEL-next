import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type OverlayProps } from 'react-aria';
import { useOverlayTriggerState } from 'react-stately';
import { vi } from 'vitest';

import { BottomSheet } from '../bottom-sheet/bottom-sheet.component.js';
import { Flyout } from '../flyout/flyout.component.js';

import { Modal } from './modal.component.js';

vi.mock('react-aria', async importOriginal => {
  const actual = await importOriginal<typeof import('react-aria')>();
  const { useState } = await import('react');

  return {
    ...actual,
    Overlay({ children, ...props }: OverlayProps) {
      const [container, setContainer] = useState<HTMLDivElement | null>(null);

      // Give useDialog a separate containment context, as duplicated React Aria modules do.
      // Keep its portal inside the real focus scope, without adding another focus manager.
      return (
        <actual.Overlay {...props}>
          <div ref={setContainer}>
            {container && (
              <actual.Overlay portalContainer={container} disableFocusManagement>
                {children}
              </actual.Overlay>
            )}
          </div>
        </actual.Overlay>
      );
    },
  };
});

function TriggeredDialog({ Component }: { Component: typeof Modal | typeof Flyout | typeof BottomSheet }) {
  const state = useOverlayTriggerState({});

  return (
    <>
      <button onClick={state.open}>Open dialog</button>
      <Component state={state} title="Example" aria-label="Example" isDismissable={false}>
        <button>First control</button>
        <button>Last control</button>
      </Component>
      <button>Outside control</button>
    </>
  );
}

describe.each([
  ['Modal', Modal],
  ['Flyout', Flyout],
  ['BottomSheet', BottomSheet],
] as const)('%s focus containment', (_, Component) => {
  it('wraps focus and restores the trigger after Escape without a shared containment context', async () => {
    const user = userEvent.setup();
    render(<TriggeredDialog Component={Component} />);
    const trigger = screen.getByRole('button', { name: 'Open dialog' });

    await act(() => user.click(trigger));
    const dialog = screen.getByRole('dialog', { name: 'Example' });
    await waitFor(() => expect(dialog).toHaveFocus());

    await act(() => user.tab());
    expect(screen.getByRole('button', { name: 'First control' })).toHaveFocus();

    await act(() => user.tab());
    expect(screen.getByRole('button', { name: 'Last control' })).toHaveFocus();

    await act(() => user.tab());
    expect(screen.getByRole('button', { name: 'First control' })).toHaveFocus();

    await act(() => user.tab({ shift: true }));
    expect(screen.getByRole('button', { name: 'Last control' })).toHaveFocus();

    await act(() => user.keyboard('{Escape}'));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
