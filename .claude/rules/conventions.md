---
paths:
  - "**/*.{ts,tsx}"
---

# Code conventions

One list for humans and Claude, loaded when a `.ts`/`.tsx` file is touched. Each entry: the rule,
*why* (and the oxlint rule that can enforce it, if any), then ❌ / ✅. Synced from the owner's
dotclaude `rules/conventions.md`, with this repo's exceptions inline. `.oxlintrc.json` enables all of
those oxlint rules for TS/TSX; A1's verb check and B6's `erasableSyntaxOnly` aren't wired up here. `CLAUDE.md` and the ADRs
extend these; keep them consistent.

**Adding one:** new entry here; if an oxlint rule can check it, name it. IDs are stable, never
reused.

## A. Naming

**A1 — Functions start with a verb** (`get/set/is/has/create/build/format/parse/handle/…`);
components, `use*` hooks and `xToY` converters exempt. `to`/`from` alone aren't verbs: say what it does.
Next.js names keep the form Next's docs use: `proxy`, route handler methods (`GET`, `POST`, …),
`generateMetadata`/`generateStaticParams`, and a special file's default export (`robots`,
`sitemap`, …).
*A noun reads like a value · checked by the Claude-only `hooks/verb-prefix-guard.mjs`*
```ts
const totals = (orders: readonly Order[]) => …;    // ❌
const getTotals = (orders: readonly Order[]) => …; // ✅
const cacheKey = (userId: string) => …;            // ❌
const getCacheKey = (userId: string) => …;         // ✅
const toOrder = (row: unknown) => …;               // ❌
const parseOrder = (row: unknown) => …;            // ✅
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

**A6 — Component files PascalCase; every other file and every directory kebab-case.** A `.tsx`
file in `src/components/` is named after the component it exports (`OrderList.tsx`); hooks, utils,
types and constants are kebab-case (`use-scroll-state.ts`, `order-list.types.ts`). Stories take the
name of what they show. `src/components/ui/` keeps the shadcn CLI's kebab-case files
(`button.tsx`); Next route files keep their conventional names (`page.tsx`, `layout.tsx`,
`route.ts`).
*File name says what it exports; lowercase paths behave the same on macOS and Linux · enforced by
oxlint `unicorn/filename-case` (files only; directories by review)*
```text
❌ components/orders/order-list/orderList.tsx
❌ components/orders/order-list/useScrollState.ts
✅ components/orders/order-list/OrderList.tsx
✅ components/orders/order-list/use-scroll-state.ts
✅ lib/format-price.ts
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

**B4 — `switch` over a union handles every member.** Only for a discriminated union whose cases
read their own variant's fields; anything else is a lookup object (D13).
*A new member becomes a type error, not a silent fall-through · oxlint `typescript/switch-exhaustiveness-check`*
```ts
// ❌ forgets 'card', still compiles
switch (payment.kind) {
	case 'cash': return payment.amount;
}

// ✅
switch (payment.kind) {
	case 'cash': return payment.amount;
	case 'card': return payment.amount + payment.fee;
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
*Enums emit runtime code · tsc `erasableSyntaxOnly` can enforce it (not on here yet)*
```ts
// ❌
enum OrderStatus { Pending = 'pending', Shipped = 'shipped' }

// ✅
const ORDER_STATUSES = { PENDING: 'pending', SHIPPED: 'shipped' } as const;
type OrderStatus = (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];
```

**B7 — No `any`; `readonly` on arrays and shared data.** `readonly T[]` unless mutated in place;
`readonly` fields on store state and data shapes passed between modules. Skip props and actions:
React and stores never reassign them. Keep `T[]` where a library wants it mutable.
*An in-place `push`/`sort` on shared data is a silent bug (store refs don't change) · `any` switches the checker off · oxlint `no-explicit-any`, `no-unsafe-*`*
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

**B9 — At most 2 positional params; past that, one `XParams` object, destructured.** A function
that only forwards them takes `params` whole. Off in tests (`it.each` tuples, library-shaped mocks).
*Named at the call site, order-proof, adding one breaks no caller · enforced by oxlint `max-params` (2)*
```ts
// ❌
createOrder(userId, items, coupon, null);

// ✅
interface CreateOrderParams {
	readonly userId: string;
	readonly items: readonly OrderItem[];
	readonly coupon: string | undefined;
	readonly note: string | null;
}
const createOrder = ({ userId, items, coupon, note }: CreateOrderParams): Order => …;
createOrder({ userId, items, coupon, note: null });
```

**B10 — Derive types that change with their source; don't copy them.** `Pick`/`Omit`, `T['field']`,
`(typeof X)[number]`; `interface … extends`, not `&`. A type parameter appears twice or it goes.
*A copy drifts silently · enforced by oxlint `typescript/no-unnecessary-type-parameters`*
```ts
readonly status: 'pending' | 'paid';  // ❌ copy of Order's field
readonly status: Order['status'];     // ✅
```

## C. React and modules

**C1 — Named exports only.** Exempt where a framework requires a default export: Next
`app/**` route files, the story meta (`export default meta`), and root tool
configs (`next.config.ts`, `.storybook/main.ts`, …).
*One name per thing, rename-safe · oxlint `import/no-default-export`*
```ts
export default function Sidebar() { … }            // ❌
export default (): JSX.Element => { … };           // ❌ anonymous: no name to search or import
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

**C5 — Every component has its own kebab-case folder holding `<Component>.tsx`; import that
file.** The folder is named after the component, inside a domain folder (`signature/`, `home/`,
…): `site-header/SiteHeader.tsx`. Its subcomponents, hooks, constants, types and utils sit beside
it, named for what they are (A6): `NavLinks.tsx`, `use-scroll-state.ts`, `site-header.types.ts`,
`site-header.constants.ts`, `site-header.utils.ts`. They stay in that folder while only that
component uses them. Once a second component uses one, it moves up to the nearest folder both
share: a subcomponent becomes its own component folder there, the rest a file named for what it
holds (`hooks/`, `lib/`, `types/` once domains share it). No `index.ts`/`index.tsx` in
`src/components/`: no re-export barrels, and a component's code is never in an index file
(`unicorn/filename-case` skips `index` files, so this is by review). `src/components/ui/` stays
flat (shadcn CLI output).
*Every file name says what it holds, in tabs, diffs and stack traces; go-to-definition lands on
the code; no re-export barrel to defeat tree-shaking (`vercel-react-best-practices`
`bundle-barrel-imports`); a part sits with its only user, and a shared one isn't hidden in another
component's folder*
```ts
import { SiteHeader } from '@/components/layout';                         // ❌ domain barrel
import { SiteHeader } from '@/components/layout/site-header';             // ❌ needs an index file
import { SiteHeader } from '@/components/layout/site-header/SiteHeader';  // ✅
```
```text
✅ orders/order-list/use-order-filters.ts   only OrderList uses it
❌ orders/order-list/use-order-filters.ts   OrderTable imports it too
✅ orders/use-order-filters.ts              OrderList and OrderTable share it
```

**C6 — Arrow functions / `const` over `function`.**
*One style; a `const` isn't hoisted or reassigned · enforced by oxlint `func-style` (expression)*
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

**C10 — Files ≤ 300 lines, functions ≤ 15 complexity; split by responsibility, not to hit the
number** (tests exempt). Re-rendering hot spots go in their own leaf component.
*Size is a symptom of mixed jobs · enforced by oxlint `max-lines` (300, blanks/comments skipped),
`complexity` (15)*
```tsx
// ❌ one component: fetch + parsing + three page regions + a live clock re-rendering all of it

// ✅ parsing in utils (D6), fetch in a hook, regions as siblings, <Clock /> ticks on its own
```

**C12 — Reuse before writing; extract on the second copy that changes for the same reason.** A
helper needing a flag per caller → inline it back. Vary markup with `children`, not `isX` flags. Types: B10.
*A wrong abstraction costs more than duplication*
```tsx
<Card isCheckout isCompact title="Order" />  // ❌
<Card className="p-4"><h3>Order</h3></Card>  // ✅
```

**C13 — Big client code loads when it's first needed, not with the page.** In this order:
1. Can it be a Server Component? Then it ships no JS.
2. On screen at load, or under ~20 KB gzip → import it normally. The header's menus too: loading
   them on the first tap would slow that tap.
3. Big and hidden until an action → `import()` it from a client component on that action, and
   handle a failed load. Likely to be opened → start the import on hover or focus.

*Splitting a chunk that still loads with the page saves nothing, and each extra file costs a
request · checked by the weight limits in `e2e/web-vitals.spec.ts`*
```tsx
import { AgentViewPage } from './AgentViewPage';  // ❌ every visitor downloads it
const AgentViewPage = lazy(loadAgentViewPage);    // ✅ loads on the first switch
const Hero = dynamic(() => import('./Hero'));     // ❌ on screen at load: only adds a request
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

**D10 — Comments are one line, the *why* only.** No multi-line `//` runs or `/** */` blocks
(a one-line `/** */` on a type field is fine); a `TODO(...)` stays its own line. Delete a comment
the code already says. A good one is a reason, constraint, workaround or ADR link; lint-disable
reasons stay on the disable line. Applies to TS/TSX, CSS, YAML and shell too; design-canvas exports
(`src/styles/design-system.css`) are exempt.
*Long comments rot and bury the one fact that matters*
```ts
// ❌
/**
 * Fetches the user. Retries once because the auth proxy sometimes
 * returns a 502 on the first request after a token refresh.
 */
export const fetchUserById = …;
// Sets the cache key.
const cacheKey = getCacheKey(userId);

// ✅
// Retry once: the auth proxy can 502 right after a token refresh.
export const fetchUserById = …;
const cacheKey = getCacheKey(userId);
```

**D11 — One statement, one line.** Fits on one line → no braces; wrapped or multi-statement →
braces on every branch. `??`/`??=` for maybe-undefined values, not the hinted `||`/`||=`.
*Guards read at a glance · enforced by oxlint `curly` (multi-line; multi-or-nest dangles wrapped
bodies), `no-else-return`, `no-lonely-if`, `logical-assignment-operators`, `unicorn/prefer-ternary`,
`unicorn/prefer-logical-operator-over-ternary`, `arrow-body-style`, `no-useless-return`,
`no-unused-expressions`*
```ts
// ❌
if (!user) {
	return;
}

groups[key] = groups[key] || [];

const label = name ? name : id;

if (a === b) return true;
return false;

isOpen && close();

// ✅
if (!user) return;

groups[key] ??= [];

const label = name ?? id;

return a === b;

if (isOpen) close();
```

**D12 — `.filter(Boolean)` to drop falsy values;** an explicit predicate when `0`/`''` must stay
or the type must narrow (`Boolean` doesn't narrow `(T | undefined)[]`).
*Shortest form of the common case · oxlint `unicorn/prefer-native-coercion-functions` (catches `(x) => Boolean(x)`, not `!!x`)*
```ts
parts.filter((p) => !!p);                 // ❌
parts.filter(Boolean);                    // ✅
ids.filter((id) => id !== undefined);     // ✅ narrows to string[], keeps ''
```

**D13 — Map a union member to a value or a handler with a typed lookup object, not a `switch`.**
`Record<Union, V>` (`V` may be a function) fails to compile when a member is missing. Keep `switch`
(B4) when a case reads fields only its variant has: `HANDLERS[p.kind](p)` needs a cast there, since TS
can't tie the key to the argument.
*Data, not control flow: shorter and reusable*
```ts
// ❌
switch (status) {
	case 'pending': return 'Waiting';
	case 'shipped': return 'On its way';
}

// ✅
const STATUS_LABELS: Record<OrderStatus, string> = { pending: 'Waiting', shipped: 'On its way' };
const label = STATUS_LABELS[status];

// ✅ logic too
const FORMAT_PRICE: Record<Currency, (cents: number) => string> = {
	eur: (cents) => `€${(cents / 100).toFixed(2)}`,
	jpy: (cents) => `¥${Math.round(cents / 100)}`,
};
```

## E. Modern syntax

**E1 — Destructure where possible:** props and params in the signature, objects, tuples, defaults,
and rest to omit a key. Keep `obj.field` when destructuring breaks something: a method that needs its
`this`, a discriminated union not narrowed yet, a clashing name that reads better qualified, or
`process.env.NEXT_PUBLIC_*`: Next inlines only the literal access, and the pre-commit `oxlint --fix`
destructures a same-name const, so give it a camelCase name. One item by position: `.at()`, not `[, , x]`.
*Names the fields used once, up front · oxlint `prefer-destructuring` (same-name object
fields only; the rest by review)*
```ts
const status = order.status;                          // ❌
const total = order.total;                            // ❌
const { status, total } = order;                      // ✅
const Row = (props: RowProps): JSX.Element => …;      // ❌
const Row = ({ order }: RowProps): JSX.Element => …;  // ✅
const { NEXT_PUBLIC_KEY } = process.env;              // ❌ undefined in the browser
const NEXT_PUBLIC_KEY = process.env.NEXT_PUBLIC_KEY;  // ❌ --fix turns it into the line above
const key = process.env.NEXT_PUBLIC_KEY;              // ✅
```

**E2 — Prefer the modern ESNext form when it's safe where the code runs.** Next compiles new
*syntax* but polyfills few new *methods*, and `lib: esnext` lets `tsc` accept them all, so check
MDN for a method not listed here:
- **Everywhere:** `?.`, `??`, `??=`, `.at()`, `findLast`, `Object.hasOwn`, `structuredClone`,
  `replaceAll`, `Error` `cause`; `toSorted`/`toReversed`/`toSpliced`/`with` too (missing only in
  Firefox 111–114, accepted).
- **Server, build scripts and tests only** (Node 24): `Object.groupBy`, `Promise.withResolvers`,
  `Promise.try`, `Array.fromAsync`, `Set` methods (`union`, …), iterator helpers, `RegExp.escape`.
  Client components, and `lib/` files they import, must run on Next's browser floor (Chrome/Edge/Firefox
  111, Safari 16.4).
- **Nowhere:** proposals below stage 4, or a polyfill added only for nicer syntax.

*Shorter and non-mutating, but a missing method crashes at runtime with every check green · oxlint
`unicorn/no-array-sort`, `unicorn/no-array-reverse`, `unicorn/prefer-at`, `prefer-object-has-own`,
`unicorn/prefer-structured-clone`, `unicorn/prefer-string-replace-all`, `preserve-caught-error`; browser
safety by review*
```ts
const last = orders[orders.length - 1];                   // ❌
const last = orders.at(-1);                               // ✅
const sorted = [...orders].sort(compareByDate);           // ❌
const sorted = orders.toSorted(compareByDate);            // ✅
const copy = JSON.parse(JSON.stringify(order)) as Order;  // ❌
const copy = structuredClone(order);                      // ✅
Object.groupBy(orders, ({ status }) => status);           // ❌ in a client component, ✅ in a route handler
```

Styling (Tailwind utilities + `cva` variants) and component splitting: see "React component size
& splitting" in `CLAUDE.md`.
