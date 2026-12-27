# ADR-0001: UI component strategy, shadcn/ui on Base UI with custom signature components

- **Status:** Accepted
- **Date:** 2026-11-26
- **Related:** [docs/redesign/README.md](../redesign/README.md)

## Context

The portfolio is being redesigned and moved from the Pages Router to the App Router. The current UI stack has several problems:

- **Bootstrap / react-bootstrap:** global CSS, a generic look, and markup that fights a custom design system.
- **Emotion:** runtime CSS-in-JS. The Next.js 16 docs list it as not supporting Server Components, so every styled component forces client rendering.
- **No tokens:** colors and spacing are hard-coded per component.

The redesign introduces a token-based design system ("GV System", authored in Claude Design and exported as Tailwind v4 `@theme` variables). It also needs two kinds of components:

1. **Commodity UI:** dialog, menu, popover, tooltip, toast, tabs, sheet, and a command palette (⌘K). These need correct accessibility, focus management and keyboard behaviour, but have no differentiating value.
2. **Signature UI:** ChatDock (AI chat), JD Fit Report, Human ⇄ Agent ⇄ Code view toggle, the "Under the hood" Code view ([ADR-0015](0015-under-the-hood-code-view.md)), case-study hero, MetricStat and timeline. These are the portfolio's proof of craft.

The site is a showcase for a senior frontend engineer and architect, so two failure modes matter:

- spending weeks hand-building commodity widgets;
- shipping a site that visibly looks like a default component kit.

### Options considered

| Option                                                                                  | Pros                                                                                                                                                                                                                     | Cons                                                                                                                                |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **A. Raw Base UI (`@base-ui/react`) for everything**                                    | Full control. One dependency. Accessible headless primitives from the Radix, Floating UI and MUI teams.                                                                                                                  | Styling, animation and state wiring are hand-written for about 15 commodity components. High effort with low signal.                |
| **B. shadcn/ui on Base UI (`shadcn init -b base`) for commodity, custom for signature** | Commodity components arrive as owned source on Base UI and are re-themed through tokens. shadcn has recommended Base UI for new projects since July 2026 (Radix remains supported). Effort goes to signature components. | The default shadcn look is ubiquitous, so it must be re-themed deliberately. The CLI adds generated code that has to be maintained. |
| **C. shadcn/ui on Radix**                                                               | Most mature and battle-tested.                                                                                                                                                                                           | shadcn's default is now Base UI, and new components may land there first. No benefit for a greenfield rebuild.                      |
| **D. React Aria Components (`-b aria`)**                                                | Best-in-class a11y and i18n behaviour.                                                                                                                                                                                   | Heavier API and a smaller shadcn ecosystem on this base. Its strengths (complex i18n, date and grid widgets) are not needed here.   |
| **E. Keep Emotion or another CSS-in-JS library**                                        | No migration.                                                                                                                                                                                                            | Incompatible with Server Components. Rejected outright.                                                                             |

## Decision

Adopt **option B**.

- **Styling:** use Tailwind CSS v4 with GV System tokens defined via `@theme`. No runtime CSS-in-JS. Remove Bootstrap, react-bootstrap, Emotion and facepaint as routes migrate.
- **Commodity UI:**
  - Initialise shadcn with `npx shadcn@latest init -b base` and add components into `components/ui/*`.
  - Re-theme them by mapping GV semantic tokens onto shadcn's CSS variables (`--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--border`, `--ring`, `--radius`, and so on) in a single tokens file.
  - Default shadcn styling must not reach production: radius, borders, shadows, focus ring, motion and type all come from GV tokens.
- **Signature UI:** build in `components/signature/*` directly on `@base-ui/react` primitives, or from scratch where no primitive fits. These do not go through the shadcn registry.
- **State styling:**
  - Use Base UI's data attributes (`data-highlighted`, `data-open`, `data-disabled`, `data-starting-style`, `data-ending-style`) and its CSS variables (`--transform-origin`, `--anchor-width`) through Tailwind variants.
  - Every motion rule has a `prefers-reduced-motion` fallback.
- **Client boundaries:** Server Components by default. `"use client"` only in interactive leaf components (Base UI parts, ChatDock, ⌘K, ThemeSwitcher, the Code view).
- **PR workflow:** shadcn CLI output lands in its own PR with the `size/override` label, because generated code can't be split meaningfully. Re-theming and usage follow in separate PRs of ≤200 changed lines.

## Consequences

**Positive**

- Accessible, keyboard-correct commodity components with little effort. The time saved goes into signature components and AI features.
- No runtime CSS-in-JS, so the whole site can be Server Components with small client islands. That means less JS and better LCP and INP.
- One token source feeds Tailwind, the shadcn variables, the public `/system` page and Claude Design (via `/design-sync`).
- The `/system` page can tell a clear story: "shadcn registry on Base UI, re-themed through GV tokens; custom primitives where it matters."

**Negative / risks**

- **Maintenance:** generated shadcn source is ours to maintain. Upstream fixes need `shadcn add --overwrite` or a diff review.
  - _Mitigation:_ keep local edits to the shadcn files minimal and do the customisation through tokens and variants.
- **Generic look:** if re-theming is skipped, the site looks like a template.
  - _Mitigation:_ the visual review checklist explicitly checks that no default shadcn styling remains.
- **Two component tiers** (`ui/` and `signature/`) need a clear rule for contributors and agents.
  - _Mitigation:_ document the rule in `AGENTS.md` when `components/` is created.
- **Base UI maturity:** it is younger than Radix. If a blocking Base UI bug appears in a commodity component, that component can be swapped to its Radix variant without changing the token layer.

**Follow-ups**

- Remove Bootstrap and Emotion once the last Pages Router route is migrated.
- Add the `ui/` vs `signature/` rule to `AGENTS.md`.
- Add axe a11y checks in CI to cover both tiers.
