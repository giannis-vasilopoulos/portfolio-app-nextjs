---
name: visual-qa
description: Compare a component's Storybook story with its design-canvas artboard at 1440/390 in light and dark, by screenshot and computed styles. Use for /visual-qa, "check it against the design", "is it pixel perfect", and after every step that adds or changes UI, before handing it over for review.
---

# Visual QA

Required for every step that adds or changes UI, after `/ponytail-review` and `/code-review`, before stopping for review. Passing tests don't count as a visual check.

Refactor with no intended visual change: screenshot the built page before and after instead (1440/390, light/dark, reduced motion, plus open menus) and expect identical images. Take "before" twice to spot noise. The canvas comparison only repeats old differences.

1. **Spec.** Find or write `.claude/skills/visual-qa/specs/<component>.json`:
   - `views`: one per width, each with `width`, `artboard` (path under `docs/design/canvas/`, from `canvas.json`), `story` (Storybook id) or `path` (a page, served by `pnpm start -p 3100` after `pnpm build`; pass `http://localhost:3100` as the URL) and `pairs`.
   - `pairs`: `{ name, design, impl }` CSS selectors for matching elements. The first pair is the component root, which is also screenshotted. For a story, start `impl` with `#storybook-root`, or a bare `ul` matches Storybook's own markup.
   - One view per width: two with the same width overwrite each other's screenshots. Another state (open, hover) gets its own spec file.
   - `themes` is optional (default `["light", "dark"]`).
   - `gvc/` sheets have fixed colours and no palette, so the script fails on them: compare with a one-off Playwright script (first match = light, second = dark).
2. **Storybook.** The script needs a dev server. Storybook may not pick up a file created after it started (Tailwind skips its classes), so after adding files start a fresh one on a free port: `pnpm exec storybook dev -p 6017 --ci` in the background. Don't stop a server you didn't start. Before reusing a running one, check it serves this checkout (`lsof -p <pid> | grep cwd`): another worktree's Storybook times out waiting for the story's elements.
3. **Run.** `node .claude/skills/visual-qa/visual-qa.mjs <spec> <scratchpad>/visual-qa/<component> http://localhost:6017`. It writes `<width>-<theme>-design.png`, `<width>-<theme>-impl.png` and `report.md`: every computed-style difference (size, type, colour, spacing, borders, underline) beyond 0.5px or 3 colour levels. For motion work, run it again with a 4th argument of Design kit globals (`motion:reduce`) into `<component>-reduce`: the reports should match and every final state show.
   For scroll-linked motion (`scroll()`/`view()` timelines), screenshots at rest don't show timing: also scroll through the page in steps and log each animated element's state (opacity, transform) against the scroll progress, and check it matches what the design says should happen together (e.g. a ruler mark lights as the fill reaches it).
   For any new or changed animation, screenshots show only the end, so one that never plays looks right. Pause it midway (`element.getAnimations()`, set `currentTime`) and check the computed value is partway. Wipes need an explicit `to { clip-path: inset(0 0 0 0) }`, and stepped ones `steps(n, jump-none)`: iOS Safari doesn't paint the end of `steps(n, end)`.
   For motion that plays on first view, check on the built page whether the element is already on screen at load (1440×900 and 390×844): a scroll or observer trigger never fires there.
   When the diff adds or changes an `md:`, `max-md:` or `lg:` class, also screenshot the built page at 768 (and 1024 for `lg:`). The canvas has no artboard there: look for overflow, wrapping and overlap.
4. **Look.** Open each design/impl screenshot pair yourself. The table catches numbers; the screenshots catch wrapping, alignment and overlap. When `pnpm e2e:safari` ran, open its `test-results/devices/` screenshots of the changed part too: it passes without comparing them. Do it, or copy them, before the next Playwright run, which empties `test-results/`.
5. **Diagnose** with the Chrome DevTools CLI (`cdt` below means `npx -y -p chrome-devtools-mcp@1.16.0 chrome-devtools`; type it out in full, the allow rule matches only the full command) only when the source can't explain a "Fix" row:
   - **Run it when:**
     - the impl value is the browser default (`0px` padding, `normal` gap, 16px text) although the element has a class for it
     - the value differs from what its class or token should give (`text-[1.625rem]` but 22px)
     - a row appears at only one width or one theme, and the source doesn't explain why
     - a mismatch survives a fix and a re-run.
   - **Skip it when:** the row is "Expected", or reading the component shows the cause (wrong class or token chosen): fix it and re-run step 3.
   - **How** (one shared browser; `new_page` prints the page id):
     - `cdt start --idleTimeout=10m`
     - `cdt new_page "<story iframe.html URL>"`
     - `cdt emulate <pageId> --viewport <width>x900x1 --colorScheme <light|dark>`
     - `cdt take_snapshot <pageId>` for the element's uid
     - `cdt get_css_styles <pageId> <uid>`: the winning rule, its source, and each `var()` resolved to its token value. No rule matching a class means Storybook missed the file (step 2).
     - `cdt stop` when done.
6. **Triage** each row:
   - **Fix:** a real miss (wrong size, weight, colour, gap, padding, wrap).
   - **Expected:** content the design has and this phase doesn't (more links, CV, rows from a later phase), placeholder text, or the same box drawn another way (`min-h-11` for `padding: 12px 0`). Say why in one line.
   - **Ask:** a deliberate deviation from the design. Ask the owner before keeping it.
7. **Report** in the handoff: fixes made, expected differences with their reason, open questions, and the screenshot folder's full path.
