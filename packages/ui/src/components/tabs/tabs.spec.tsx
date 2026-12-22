import { act, render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { Tabs, TabsPanel } from './tabs.component.js';
import { styles } from './tabs.styles.js';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(current => current + 1)}>
      Count: {count}
    </button>
  );
}

describe('Tabs', () => {
  const user = userEvent.setup();

  it('renders the component', () => {
    const { container } = render(
      <Tabs justify>
        <TabsPanel key="FoR" title="Founding of Rome">
          Arma virumque cano, Troiae qui primus ab oris.
        </TabsPanel>
        <TabsPanel key="MaR" title="Monarchy and Republic">
          Senatus Populusque Romanus.
        </TabsPanel>
        <TabsPanel key="Emp" title="Empire">
          Alea jacta est.
        </TabsPanel>
      </Tabs>,
    );
    expect(container).toBeInTheDocument();
  });

  it('preserves each kept panel’s content and state with unique, stable IDs', async () => {
    const { getByRole, getAllByRole } = render(
      <Tabs justify>
        <TabsPanel key="counter" title="Counter" keepMounted>
          <Counter />
        </TabsPanel>
        <TabsPanel key="notes" title="Notes" keepMounted>
          <label>
            Notes to preserve
            <textarea />
          </label>
        </TabsPanel>
        <TabsPanel key="temporary" title="Temporary">
          Temporary content
        </TabsPanel>
      </Tabs>,
    );

    const panels = getAllByRole('tabpanel', { hidden: true });
    expect(panels).toHaveLength(2);
    const [counterPanel, notesPanel] = panels;
    const counterPanelId = counterPanel.id;
    const notesPanelId = notesPanel.id;
    expect(counterPanelId).not.toBe('');
    expect(notesPanelId).not.toBe('');
    expect(counterPanelId).not.toBe(notesPanelId);
    expect(counterPanel).toBeVisible();
    expect(notesPanel).not.toBeVisible();
    expect(counterPanel).toHaveAttribute('aria-labelledby', getByRole('tab', { name: 'Counter' }).id);
    expect(notesPanel).not.toHaveAttribute('aria-labelledby');
    expect(within(notesPanel).getByLabelText('Notes to preserve')).toHaveValue('');

    await user.click(getByRole('button', { name: 'Count: 0' }));
    await user.click(getByRole('tab', { name: 'Notes' }));
    expect(counterPanel).toBeInTheDocument();
    expect(counterPanel).not.toBeVisible();
    expect(counterPanel).not.toHaveAttribute('aria-labelledby');
    expect(notesPanel).toHaveAttribute('aria-labelledby', getByRole('tab', { name: 'Notes' }).id);
    expect(within(counterPanel).getByText('Count: 1')).toBeInTheDocument();
    await user.type(getByRole('textbox', { name: 'Notes to preserve' }), 'Remember this note');

    await user.click(getByRole('tab', { name: 'Temporary' }));
    expect(getAllByRole('tabpanel', { hidden: true })).toHaveLength(3);
    expect(getByRole('tabpanel')).toHaveTextContent('Temporary content');

    await user.click(getByRole('tab', { name: 'Counter' }));
    expect(getByRole('button', { name: 'Count: 1' })).toBeVisible();
    expect(getByRole('tabpanel')).toHaveAttribute('id', counterPanelId);
    expect(getByRole('tabpanel')).toHaveAttribute('aria-labelledby', getByRole('tab', { name: 'Counter' }).id);
    expect(getByRole('tab', { name: 'Counter' })).toHaveAttribute('aria-controls', counterPanelId);
    expect(getAllByRole('tabpanel', { hidden: true })).toHaveLength(2);

    await user.click(getByRole('tab', { name: 'Notes' }));
    expect(getByRole('textbox', { name: 'Notes to preserve' })).toHaveValue('Remember this note');
    expect(getByRole('tabpanel')).toHaveAttribute('id', notesPanelId);
    expect(getByRole('tabpanel')).toHaveAttribute('aria-labelledby', getByRole('tab', { name: 'Notes' }).id);
  });
  it('shows the content of the tab that has been clicked', async () => {
    const { getByText } = render(
      <Tabs>
        <TabsPanel key="FoR" title="Founding of Rome">
          Arma virumque cano, Troiae qui primus ab oris.
        </TabsPanel>
        <TabsPanel key="MaR" title="Monarchy and Republic">
          Senatus Populusque Romanus.
        </TabsPanel>
        <TabsPanel key="Emp" title="Empire">
          Alea jacta est.
        </TabsPanel>
      </Tabs>,
    );
    await act(async () => {
      await user.click(getByText('Founding of Rome'));
    });
    expect(getByText('Arma virumque cano, Troiae qui primus ab oris.')).toBeVisible();

    await act(async () => {
      await user.click(getByText('Monarchy and Republic'));
    });
    expect(getByText('Senatus Populusque Romanus.')).toBeVisible();
  });
  it('shows the content according to the selectedKey', () => {
    const { getByText } = render(
      <Tabs selectedKey="MaR">
        <TabsPanel key="FoR" title="Founding of Rome">
          Arma virumque cano, Troiae qui primus ab oris.
        </TabsPanel>
        <TabsPanel key="MaR" title="Monarchy and Republic">
          Senatus Populusque Romanus.
        </TabsPanel>
        <TabsPanel key="Emp" title="Empire">
          Alea jacta est.
        </TabsPanel>
      </Tabs>,
    );
    expect(getByText('Senatus Populusque Romanus.')).toBeVisible();
  });
  it('renders the style correctly', () => {
    const { base, tabList } = styles({ look: 'default', orientation: 'horizontal' });
    // TODO: use some variants for test
    expect(base()).toBe('flex flex-col');
    expect(tabList()).toBe('relative z-10 flex mb-[-1px] flex-row gap-[2px]');
  });
});
