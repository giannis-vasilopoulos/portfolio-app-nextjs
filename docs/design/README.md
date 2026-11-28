# Claude Design outputs

The redesign's source of truth is the Claude Design canvas **Portfolio — visual directions**:
https://claude.ai/artifact/GhicSj7g7zHYw1w8RZyYa8 (private, owner's claude.ai account).

This folder is a read-only snapshot of it, so code work can reference the design without network access.

| Path                             | What                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| [`canvas/`](canvas/)             | Every artboard (`*.dc.html`) plus the index `canvas.json`, byte-for-byte as published |
| [`tokens.json`](tokens.json)     | GV System design tokens (DTCG format), exported earlier from the canvas               |
| [`gv-system.css`](gv-system.css) | GV System CSS variables, exported earlier from the canvas                             |

Snapshot: canvas version `1795816634-a4b7`, taken 2026-11-29.

## Decisions already made on the canvas

- Three directions were explored (A Signal, B Drafting Table, C Readout). **B · Drafting Table is locked.**
- B grew into **GV System 1.1** (tokens, code, components) and full-site page designs.
- The canvas opens on the **Audit** page (design + WCAG 2.2 AA, rev 4.1).

## Where to look

`canvas.json` maps every artboard to its page, title and size, and holds the sticky notes (motion, performance, a11y, placeholders). Artboards are self-contained HTML with inline styles. Colors per theme live in each file's `renderVals()`.

| Canvas page                  | Files                                                                 | Use it for                                                     |
| ---------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------- |
| Directions                   | `Main`, `A-*`, `B-*`, `C-*`                                           | History only; A and C are rejected                             |
| B · Drafting Table — locked  | `b/`                                                                  | Locked hero (dark/light, 1440/390), case study                 |
| GV System · Tokens           | `gv/01`–`08`                                                          | Primitives, semantic tokens, type, motion, do/don't, changelog |
| GV System · Code             | `gv/Code-CSS`, `gv/Code-Tokens-JSON`                                  | Source of `gv-system.css` and `tokens.json`                    |
| GV System · Components       | `gvc/01`–`11`                                                         | Component library, signature components, AI components         |
| Site · Home … Site · Global  | `site/<Page>-1440`, `site/<Page>-390` (`-Light` variants import dark) | Page layouts, desktop and mobile                               |
| Site · AI flows (prototypes) | `site/Proto-Chat-*`, `site/Proto-Fit-*`                               | Ask Giannis chat, JD → Fit Report                              |
| Audit · design + WCAG        | `site/Audit`                                                          | Open issues and contrast checks                                |

`[BRACKETED]` text in artboards is placeholder content, not copy to ship.

## Refreshing the snapshot

The canvas keeps changing in Claude. To update this folder, run `/refresh-design` in Claude Code (or say "refresh the design snapshot"). The steps are in [`.claude/skills/refresh-design/SKILL.md`](../../.claude/skills/refresh-design/SKILL.md): download the artifact's `project/*` files, replace `canvas/`, update the version and date above, and summarise what changed.

`canvas/` is excluded from oxfmt (`.oxfmtrc.json`) so it stays identical to the published files and diffs show only real design changes.
