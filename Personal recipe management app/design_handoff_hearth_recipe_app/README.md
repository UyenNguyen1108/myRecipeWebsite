# Handoff: Hearth — personal recipe management app

## Overview
A warm, home-cooking recipe manager with eight screens: Dashboard (two layout
variants), Recipe List, Recipe Detail, Recipe Create/Edit, Import Recipe (URL/Text
+ preview), Meal Planner (weekly grid), Shopping List, and Categories & Tags.
Dark sidebar navigation, white content, sage-green palette.

## About the design files
The files in this bundle are **design references created in HTML** — a prototype
showing the intended look and behavior, not production code to copy line-for-line.
The task is to **recreate this design in your codebase's environment** (the prompt
targets React + Ant Design v5, but use whatever your project uses) following its
established patterns.

- `CLAUDE_CODE_PROMPT.md` — the implementation prompt. Start here.
- `Hearth Recipe App (standalone preview).html` — open in any browser to see and
  click the finished design (all 8 pages, interactions work). This is the visual
  source of truth.
- `Recipe App.dc.html` — the editable source of the prototype, for reference.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, and interactions are all
decided. Recreate the UI to match, using your codebase's component library.

## Design tokens (summary — full detail in the prompt)
- Primary/accent: `#2B5748` (hover `#224639`) · secondary green `#618764` · sage `#9CB080`
- Sidebar `#273338`, text `#EAF0EC`/`#9FB1A6`, active bar `#9CB080`
- Page bg `#F1F5EC` · cards `#FFFFFF` · border `#DEE5D8` · subtle fill `#F4F7F0`
- Text: heading `#273338`, body `#48564E`, secondary `#5B6B61`, muted `#8E9D93`
- Radius: 10 (inputs/buttons), 14 (cards) · flat, minimal shadows
- Font: Montserrat · Icons: lucide
- Meal-type + cuisine chip colors and gradient photo tiles: keep as specified (functional color-coding)

## Assets
No external images — recipe photos are CSS gradient placeholder tiles. Swap in real
photography later. Icons come from the lucide set.

## Notes
All interactions in the prototype are functional (navigation, dashboard toggle,
import tabs/preview, planner add/remove cells, shopping checkboxes, inline category
edit, dynamic ingredient/step rows) — use them to confirm intended behavior.
