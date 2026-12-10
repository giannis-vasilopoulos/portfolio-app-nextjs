---
paths:
  - "**/*.{ts,tsx}"
---

# Code conventions

One list for humans and Claude, loaded when a `.ts`/`.tsx` file is touched. Each entry: the rule,
*why* (and the oxlint rule that enforces it, if any, enabled in `.oxlintrc.json`), then ❌ / ✅.
Adopted from the owner's dotclaude `rules/conventions.md`, with this repo's exceptions inline.
`CLAUDE.md` and the ADRs extend these; keep them consistent.

Legacy Pages Router code (`.js`/`.jsx`) is out of scope: it gets deleted, not converted.

**Adding one:** new entry here; if an oxlint rule can check it, name it. IDs are stable, never
reused.

## A. Naming

**A1 — Functions start with a verb** (`get/set/is/has/create/build/format/parse/to/from/handle/…`);
components, `use*` hooks and `xToY` converters exempt.
*A noun reads like a value · guidance only, no lint rule*
```ts
const totals = (orders: readonly Order[]) => …;    // ❌
const getTotals = (orders: readonly Order[]) => …; // ✅
const cacheKey = (userId: string) => …;            // ❌
const getCacheKey = (userId: string) => …;         // ✅
```

**A2 — Booleans are `is/has/should/can`.**
*Says it's a flag, not the thing*
```ts
const [loaded, setLoaded] = useState(false);     // ❌
const [isLoaded, setIsLoaded] = useState(false); // ✅
```

**A3 — `onX` props, `handleX` implementations.**
*Prop names the event, function names the reaction · oxlint `react/jsx-handler-names`*
```tsx
<Dialog closeCallback={close} /> // ❌
<Dialog onClose={handleClose} /> // ✅
```

**A4 — `useState` pair is `[x, setX]`.** A read-once value with no setter keeps
`const [x] = useState(init)` plus a disable comment saying so.
*One predictable setter name · oxlint `react/hook-use-state`*
```ts
const [open, toggle] = useState(false);       // ❌
const [isOpen, setIsOpen] = useState(false);  // ✅
```

**A5 — No abbreviations, no typos.**
*Names get searched*
```ts
const getIntials = (usr: User) => …;    // ❌
const getInitials = (user: User) => …;  // ✅
const calcTtl = () => …;                // ❌
const getOrderTotal = () => …;          // ✅
```

**A6 — Component files PascalCase, hooks/utils camelCase, directories kebab-case.**
`src/components/ui/` keeps the shadcn CLI's kebab-case files (`button.tsx`); Next route files
keep their conventional names (`page.tsx`, `layout.tsx`, `route.ts`).
*File name says what it exports*
```text
❌ components/Orders/orderList.tsx
✅ components/orders/OrderList.tsx
✅ hooks/useScrollSync.ts
```

## B. Types

**B1 — Explicit return types** on declared functions; callbacks and inline handlers take theirs
from context. Off in tests and in `src/components/ui/` (shadcn output, edited as little as
possible, ADR-0001).
*Signature is the contract; inference lets an edit change it silently · oxlint `typescript/explicit-function-return-type`*
```ts
export const getCurrentUser = () => { … };                    // ❌
export const getCurrentUser = (): User | undefined => { … };  // ✅
```

**B2 — `interface` for object shapes; `type` for unions and mapped types.** Not enforced in
`src/components/ui/` (shadcn output).
*One style across the codebase · oxlint `typescript/consistent-type-definitions`*
```ts
type User = { readonly name: string };   // ❌
interface User { readonly name: string } // ✅
```

**B3 — `import type` for type-only imports.**
*Erased at build, keeps `import/no-cycle` honest · oxlint `typescript/consistent-type-imports`*
```ts
import { Order } from '@/types/order';      // ❌
import type { Order } from '@/types/order'; // ✅
```

**B4 — `switch` over a union handles every member.**
*A new member becomes a type error, not a silent fall-through · oxlint `typescript/switch-exhaustiveness-check`*
```ts
// ❌ forgets 'shipped', still compiles
switch (status) {
	case 'pending': return 'Waiting';
}

// ✅
switch (status) {
	case 'pending': return 'Waiting';
	case 'shipped': return 'On its way';
}
```

**B5 — No floating promises.**
*Unhandled rejections vanish; `void` marks fire-and-forget · oxlint `typescript/no-floating-promises`*
```ts
refreshToken();        // ❌
void refreshToken();   // ✅ fire-and-forget on purpose
await refreshToken();  // ✅
```

**B6 — No enums: `as const` object + derived union.**
*Enums emit runtime code*
```ts
// ❌
enum OrderStatus { Pending = 'pending', Shipped = 'shipped' }

// ✅
const ORDER_STATUSES = { PENDING: 'pending', SHIPPED: 'shipped' } as const;
type OrderStatus = (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];
```

**B7 — No `any`; `readonly` on immutable fields/arrays.**
*`any` switches the checker off · oxlint `no-explicit-any`, `no-unsafe-*`*
```ts
const ids: string[] = [];                      // ❌
const ids: readonly string[] = [];             // ✅
const payload: any = event.detail;             // ❌
const payload = event.detail as OrderEvent;    // ✅
```

**B8 — Types before coercion.** A library hands you `any` → declare the shape once and cast; no
`unknown` + `isRecord`/`asXOrNull` chains, no coercing values that are already typed. Runtime
narrowing only at real trust boundaries (untrusted network payloads).
*Shorter, and the checker keeps working*
```ts
const total = isRecord(row) ? asNumberOrNull(row.total) : null; // ❌
const { total } = row as OrderRow;                              // ✅
```

## C. React and modules

**C1 — Named exports only.** Exempt where a framework requires a default export: Next
`app/**` and `pages/**` route files, the story meta (`export default meta`), and root tool
configs (`next.config.ts`, `.storybook/main.ts`, …).
*One name per thing, rename-safe · oxlint `import/no-default-export`*
```ts
export default function Sidebar() { … }            // ❌
export const Sidebar = (): JSX.Element => { … };   // ✅
```

**C2 — No array index as `key`.**
*Reorders reuse the wrong state · oxlint `react/no-array-index-key`*
```tsx
orders.map((order, i) => <OrderRow key={i} order={order} />);          // ❌
orders.map((order) => <OrderRow key={order.id} order={order} />);      // ✅
```

**C3 — No component defined inside a component.**
*New type every render remounts the subtree · oxlint `react/no-unstable-nested-components`*
```tsx
// ❌
const OrderList = (): JSX.Element => {
	const Row = ({ order }: RowProps): JSX.Element => <li>{order.id}</li>;
	…
};

// ✅
const Row = ({ order }: RowProps): JSX.Element => <li>{order.id}</li>;
const OrderList = (): JSX.Element => { … };
```

**C4 — No inline object as a context value.**
*New object every render re-renders every consumer · oxlint `react/jsx-no-constructed-context-values`*
```tsx
// ❌
<ThemeContext value={{ theme, setTheme }}>

// ✅
const value = useMemo(() => ({ theme, setTheme }), [theme]);
<ThemeContext value={value}>
```

**C5 — No barrels, no folder per component: flat files named after their component.**
Folders group a domain or feature (`signature/`, `orders/`), never one component. A component's
parts sit beside it, prefixed with its name: `OrderList.tsx`, `OrderListRow.tsx`,
`useOrderList.ts`, `OrderList.types.ts`, `OrderList.constants.ts`, `OrderList.utils.ts`. Import
the file. Go-to-definition lands on the code, and every file name is unique in tabs, diffs and
stack traces. A crowded domain folder splits into feature folders, not component folders.
*No `index.ts` re-exports, no `OrderList/OrderList.tsx` stutter*
```ts
import { OrderList } from '@/components/orders';                    // ❌ index.ts barrel
import { OrderList } from '@/components/orders/order-list/OrderList'; // ❌ folder per component
import { OrderList } from '@/components/orders/OrderList';          // ✅
```

**C6 — Arrow functions / `const` over `function`.**
```ts
function formatPrice(n: number): string { … }   // ❌
const formatPrice = (n: number): string => …;   // ✅
```

**C7 — Constants and pure functions outside component bodies.**
*No re-creation per render, unit-testable*
```tsx
// ❌
const StatusBadge = (): JSX.Element => {
	const COLORS = { pending: 'gray', shipped: 'green' };
	…
};

// ✅
const STATUS_COLORS = { pending: 'gray', shipped: 'green' } as const;
const StatusBadge = (): JSX.Element => { … };
```

**C8 — `useMemo` / `useCallback` only for expensive work or a value another hook/memo child depends on.**
```tsx
const label = useMemo(() => `${count} orders`, [count]); // ❌
const label = `${count} orders`;                          // ✅
```

**C9 — Conditional JSX is `cond && <X />`; a ternary only when both branches render.** Use
`!!cond` when `cond` can be a number. Existing `? … : null` is converted when a change touches
its file.
*Shorter; `!!` stops a `0` from rendering as "0"*
```tsx
{isOpen ? <Panel /> : null}             // ❌
{isOpen && <Panel />}                   // ✅
{count && <Badge count={count} />}      // ❌ renders "0" when count is 0
{!!count && <Badge count={count} />}    // ✅
{isLoading ? <Spinner /> : <List />}    // ✅ both branches render
```

## D. Behaviour

**D1 — Blank line around `if` blocks.**
*Control flow stands out*
```ts
// ❌
const order = getOrder(id);
if (!order) return;
markShipped(order);

// ✅
const order = getOrder(id);

if (!order) return;

markShipped(order);
```

**D2 — A failed fetch shows an error, never an empty state.**
*"No orders" ≠ "couldn't load orders"*
```tsx
// ❌ an error renders <Empty />
const orders = data ?? [];
return orders.length === 0 ? <Empty /> : <List items={orders} />;

// ✅
if (isError) return <ErrorState onRetry={refetch} />;
if (data.length === 0) return <Empty />;
return <List items={data} />;
```

**D3 — Never read a library's private fields** (`_state`, `_loaded`); use the public method or event.
*They change in minor bumps*
```ts
if (table._state.sorting.length) resetSort();  // ❌
if (table.getState().sorting.length) resetSort(); // ✅
```

**D4 — `aria-disabled` doesn't block clicks;** use `disabled`, or guard the handler if it must
stay focusable.
*`aria-disabled` only informs assistive tech; the click still runs*
```tsx
<button aria-disabled={!hasFilters} onClick={clearAll}>Clear</button> // ❌
<button disabled={!hasFilters} onClick={clearAll}>Clear</button>      // ✅
```

**D5 — `Promise.allSettled` when partial results are fine.**
*`Promise.all` drops everything if one fails*
```ts
// ❌ one failed request loses all of them
const users = await Promise.all(ids.map(fetchUserById));

// ✅
const results = await Promise.allSettled(ids.map(fetchUserById));
const users = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
```

**D6 — Pure logic out of components into a sibling or `lib/` file, with a unit test.**
*Testable without rendering*
```text
❌ formatPrice() inside OrderSummary.tsx, untested
✅ lib/formatPrice.ts + lib/__tests__/formatPrice.test.ts   (tests in __tests__/, ADR-0007)
```

**D7 — No `useEffect` for derived state or event logic;** compute in render, act in the handler.
*Extra render + a stale frame*
```tsx
// ❌
const [count, setCount] = useState(0);
useEffect(() => setCount(orders.length), [orders]);

// ✅
const count = orders.length;
```

**D8 — Early returns over nested `if`.**
```ts
// ❌
if (order) {
	if (order.id) select(order.id);
}

// ✅
if (!order?.id) return;

select(order.id);
```

**D9 — Array methods over loops.**
```ts
// ❌
const ids: string[] = [];
for (const order of orders) if (order.isPaid) ids.push(order.id);

// ✅
const ids = orders.filter((o) => o.isPaid).map((o) => o.id);
```

## E. Comments

**E1 — Comment only what the code can't say, in one line.** A reason, constraint, workaround or
ADR link; never a restatement of the code, a title, a step name or a glob. Lint-disable reasons
stay on the disable line. Applies to TS/TSX, CSS, YAML and shell; design-canvas exports
(`src/styles/design-system.css`) are exempt.
*Comments that repeat the code rot and bury the ones that matter · guidance only, no lint rule*
```ts
// Markdown negotiation                                       ❌ the condition says it
if (accept?.includes('text/markdown')) …

// Docs pages run no decorators, so they follow GLOBALS_UPDATED   ✅ the why
channel.on(GLOBALS_UPDATED, …);

// Device chrome takes space from the viewport; the story        ❌ multi-line
// scrolls in what is left. Not in docs: a fixed frame …
// Device chrome shrinks the viewport; off in docs (fixed frame covers the page)   ✅
```

Styling (Tailwind utilities + `cva` variants) and component splitting: see "React component size
& splitting" in `CLAUDE.md`.
