# Claude Design outputs

The redesign's source of truth is the Claude Design canvas **Portfolio — visual directions**, a private artifact in the owner's claude.ai account.

This folder is a read-only snapshot of it, so code work can reference the design without network access.

| Path                             | What                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| [`canvas/`](canvas/)             | Every artboard (`*.dc.html`) plus the index `canvas.json`, byte-for-byte as published |
| [`tokens.json`](tokens.json)     | GV System design tokens (DTCG format), exported earlier from the canvas               |
| [`gv-system.css`](gv-system.css) | GV System CSS variables, exported earlier from the canvas                             |

Snapshot: canvas version `1798582668-183f`, taken 2026-12-30.

## Decisions already made on the canvas

- Three directions were explored (A Signal, B Drafting Table, C Readout). **B · Drafting Table is locked.**
- B grew into **GV System 1.3.3** (tokens, code, components, signature motion) and full-site page designs.
- The canvas opens on the **Audit** page (design + WCAG 2.2 AA, rev 4.6).

## Where to look

`canvas.json` maps every artboard to its page, title and size, and holds the sticky notes (motion, performance, a11y, placeholders). Artboards are self-contained HTML with inline styles. Colors per theme live in each file's `renderVals()`.

| Canvas page                           | Files                                                                          | Use it for                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Directions                            | `Main`, `A-*`, `B-*`, `C-*`                                                    | History only; A and C are rejected                                                                                          |
| B · Drafting Table — locked           | `b/`                                                                           | Locked hero (dark/light, 1440/390), case study                                                                              |
| GV System · Tokens                    | `gv/01`–`09`                                                                   | Primitives, semantic tokens, type, motion, do/don't, changelog; `09` = signature motion spec + budget                       |
| GV System · Code                      | `gv/Code-CSS`, `gv/Code-Tokens-JSON`                                           | Source of `gv-system.css` and `tokens.json`                                                                                 |
| GV System · Components                | `gvc/01`–`13b`                                                                 | Component library, signature, AI, guards, MCP App, data & backend                                                           |
| Site · Home … Site · Global           | `site/<Page>-1440`, `site/<Page>-390` (`-Light` variants import dark)          | Page layouts, desktop and mobile                                                                                            |
| Site · AI flows (prototypes)          | `site/Proto-Chat-*`, `site/Proto-Fit-*`                                        | Ask Giannis chat, JD → Fit Report                                                                                           |
| Audit · design + WCAG                 | `site/Audit`, `site/Audit-2`, `site/Audit-3`                                   | Open issues and contrast checks; `Audit-2` covers the Code view, `Audit-3` the Workflow page and its Home section           |
| Site · Light (evidence engine + data) | `site/<Page>-Light` for the pages added with the evidence engine and data work | Light-theme variants of those pages                                                                                         |
| Site · API docs · Case study (data)   | `site/Api-*`, `site/Case-DB-*`                                                 | API docs page, case study "One database, three jobs"                                                                        |
| Site · Work · Labs (geospatial)       | `site/Case-Geo-*`, `site/Lab-Geo-*`                                            | Case study "real-time 3D geospatial" (fig. 02), lab "Earthquakes in 3D" (interactive state rail)                            |
| Motion · signature (GV 1.3)           | `site/Motion-Proto-*`, `site/Motion-Components-*`, `site/Motion-Storyboard-*`  | Interactive motion prototypes (M1–M7), component micro-motion, 3-frame storyboards                                          |
| Under the hood · Code view (+ light)  | `site/Code-*`                                                                  | Labelled page, workbench, states; `-A`/`-B` are earlier takes. Final choices: redesign Prompt 10                            |
| Site · Workflow (+ light)             | `site/Workflow-*`                                                              | The page, loop states, all four check choices, motion prototype; `-Later-*` is not in v1. Final choices: redesign Prompt 11 |

`[BRACKETED]` text in artboards is placeholder content, not copy to ship.

For UI that is already live, the code wins over the canvas. Known old drawings: the header, hero agent log, 404 figure, agents section and the wire log's `initialize`, also where the `Code-*` artboards repeat them.

The Home fold is specified by `site/Motion-Proto-*`, not only `site/Home-*`: the static Home artboards show the agent log ("what an agent sees") but omit the Fig. 0 drawing ("this site, drawn to scale") that sits above it in the prototype. Build the fold from both.

## Refreshing the snapshot

The canvas keeps changing in Claude. To update this folder, run `/refresh-design` in Claude Code (or say "refresh the design snapshot"). The steps are in [`.claude/skills/refresh-design/SKILL.md`](../../.claude/skills/refresh-design/SKILL.md): download the artifact's `project/*` files, replace `canvas/`, update the version and date above, and summarise what changed.

## Reviewing a design before it is final

`/design-review` works on the live canvas, not on this snapshot: it measures the artboards (text, contrast, click areas, overflow, motion), then edits them or writes a prompt for Claude Design. See [`.claude/skills/design-review/SKILL.md`](../../.claude/skills/design-review/SKILL.md).

`canvas/` is excluded from oxfmt (`.oxfmtrc.json`) so it stays identical to the published files and diffs show only real design changes.
