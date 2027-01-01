'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cn } from 'lib/cn';

// GV: horizontal only, and one underline style, so shadcn's pill and vertical variants are gone.
function Tabs(props: Omit<TabsPrimitive.Root.Props, 'orientation'>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      {...props}
    />
  );
}

function TabsList({ className, children, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn('relative isolate flex flex-wrap text-label', className)}
      {...props}
    >
      {children}
      {/* GV: a border, not a fill, so the underline survives forced colors. */}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className="pointer-events-none absolute top-0 left-0 w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-[calc(var(--active-tab-top)+var(--active-tab-height)-100%)] border-b-2 border-brand-ink motion-ok:transition-transform motion-ok:duration-(--duration-base) motion-ok:ease-emphasized"
      />
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        'inline-flex h-11 items-center justify-center px-3 whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg focus-visible:z-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-fg',
        className,
      )}
      {...props}
    />
  );
}

function TabsContent(props: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
