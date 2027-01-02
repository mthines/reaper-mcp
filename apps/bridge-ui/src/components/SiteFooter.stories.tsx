import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteFooter } from './index.js';

const meta = { title: 'Components/SiteFooter', component: SiteFooter } satisfies Meta<typeof SiteFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDocs: Story = { args: { docsHref: '/docs' } };
