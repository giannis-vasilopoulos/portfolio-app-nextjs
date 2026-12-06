// The manager bundles with the classic JSX transform, so React must be in scope.
import React, { useCallback, useMemo, type ChangeEvent, type JSX } from 'react';
import { AddonPanel, Form } from 'storybook/internal/components';
import { addons, types, useGlobalTypes, useGlobals, useParameter } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import type { ViewportMap } from 'storybook/viewport';

// The option lists live in globalTypes (design-kit.tsx); this only groups them.
const groups = {
  Mode: ['theme', 'frame'],
  Simulate: ['textSize', 'textSpacing', 'motion', 'vision'],
};

interface Item {
  value: string;
  title: string;
}
const noItems: Item[] = [];
// design-kit.tsx puts `items` beside `name`, not in `toolbar`; Storybook 11 types only `toolbar`.
interface PanelGlobalType {
  name?: string;
  items?: Item[];
}
// Globals are `Record<string, any>`: the shapes this panel reads, declared once (B8).
interface ViewportGlobal {
  value?: string;
  isRotated?: boolean;
}

const Group = styled.fieldset(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  margin: 0,
  padding: '12px 16px',
  border: 0,
  borderBlockEnd: `1px solid ${theme.appBorderColor}`,
}));

// Floated so it sits inside the fieldset's flex row, on a line of its own.
const Legend = styled.legend({ float: 'left', width: '100%', padding: 0, fontWeight: 700 });
const Field = styled.label({ display: 'grid', gap: 4 });

interface SelectProps {
  name: string;
  label: string;
  value: string;
  items: Item[];
  disabled: boolean;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}

const Select = ({ name, label, value, items, disabled, onChange }: SelectProps): JSX.Element => (
  <Field>
    {label}
    <Form.Select
      name={name}
      value={value}
      disabled={disabled}
      onChange={onChange}
    >
      {items.map((item) => (
        <option
          key={item.value}
          value={item.value}
        >
          {item.title}
        </option>
      ))}
    </Form.Select>
  </Field>
);

const DesignKitPanel = (): JSX.Element => {
  // A story can lock globals (its `globals`); those controls are disabled, as in the toolbar.
  const [anyGlobals, updateGlobals, storyGlobals] = useGlobals();
  const globals = anyGlobals as Record<string, string | undefined>;
  const { viewport: viewportGlobal } = anyGlobals as { viewport?: ViewportGlobal };
  const globalTypes: Record<string, PanelGlobalType | undefined> = useGlobalTypes();
  const { options = {} } = useParameter<{ options?: ViewportMap }>('viewport', {});
  // The built-in viewport global: no value means responsive (drag to any size).
  const viewport = { value: undefined, isRotated: false, ...viewportGlobal };

  // One handler for every select: its name is the global it sets; '' clears it.
  const setGlobal = useCallback(
    ({ target }: ChangeEvent<HTMLSelectElement>) =>
      updateGlobals({ [target.name]: target.value || undefined }),
    [updateGlobals],
  );
  const setSize = useCallback(
    ({ target }: ChangeEvent<HTMLSelectElement>) =>
      updateGlobals({ viewport: { ...viewportGlobal, value: target.value || undefined } }),
    [updateGlobals, viewportGlobal],
  );
  const setRotated = useCallback(
    ({ target }: ChangeEvent<HTMLInputElement>) =>
      updateGlobals({ viewport: { ...viewportGlobal, isRotated: target.checked } }),
    [updateGlobals, viewportGlobal],
  );

  const sizes = useMemo(
    () =>
      [{ value: '', title: 'Responsive' }].concat(
        Object.entries(options).map(([value, { name }]) => ({ value, title: name })),
      ),
    [options],
  );

  return (
    <>
      <Group>
        <Legend>Screen size</Legend>
        <Select
          name="viewport"
          label="Size"
          value={viewport.value ?? ''}
          items={sizes}
          disabled={'viewport' in storyGlobals}
          onChange={setSize}
        />
        <Field>
          Landscape
          <Form.Checkbox
            checked={viewport.isRotated}
            disabled={'viewport' in storyGlobals}
            onChange={setRotated}
          />
        </Field>
      </Group>
      {Object.entries(groups).map(([title, keys]) => (
        <Group key={title}>
          <Legend>{title}</Legend>
          {keys.map((key) => (
            <Select
              key={key}
              name={key}
              label={globalTypes[key]?.name ?? key}
              value={globals[key] ?? ''}
              items={globalTypes[key]?.items ?? noItems}
              disabled={key in storyGlobals}
              onChange={setGlobal}
            />
          ))}
        </Group>
      ))}
    </>
  );
};

addons.register('gv/design-kit', () => {
  addons.add('gv/design-kit/panel', {
    type: types.PANEL,
    title: 'Design kit',
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <DesignKitPanel />
      </AddonPanel>
    ),
  });
});
