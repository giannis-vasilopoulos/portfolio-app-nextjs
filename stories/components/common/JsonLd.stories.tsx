import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { JsonLd } from 'components/common/json-ld/JsonLd';

const data = { '@context': 'https://schema.org', '@type': 'Person', name: 'Ada </script> Example' };

const meta = {
  title: 'Components/Common/JsonLd',
  component: JsonLd,
  args: { data },
} satisfies Meta<typeof JsonLd>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const script = canvasElement.querySelector('script[type="application/ld+json"]');
    await expect(script?.innerHTML).not.toContain('</script>');
    await expect(JSON.parse(script?.textContent ?? '')).toEqual(data);
  },
};
