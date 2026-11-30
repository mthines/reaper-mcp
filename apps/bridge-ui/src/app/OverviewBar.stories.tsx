import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { OverviewBar } from './OverviewBar.js';

function Harness({ errors = 31, startOpen = false }: { errors?: number; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div style={{ width: 640 }}>
      <OverviewBar commands={766} errors={errors} open={open} onToggle={() => setOpen(!open)}>
        <div style={{ padding: 16 }}>Stats and timeline drawn here</div>
      </OverviewBar>
    </div>
  );
}

const meta = { title: 'App/OverviewBar', component: Harness } satisfies Meta<typeof Harness>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Closed: one line */
export const Default: Story = {};
export const Playground: Story = { args: { errors: 0, startOpen: true } };
