# Claude Code implementation prompt — Hearth recipe app

Paste the block below into Claude Code. The two HTML files in this folder are the
design reference — open `Hearth Recipe App (standalone preview).html` in a browser to
see and click the finished design. `Recipe App.dc.html` is the editable source.

---

Build a personal recipe management web app called "Hearth" using React + Ant Design (antd v5) + React Router. Use Montserrat (Google Fonts) as the app font. The app is a warm, inviting home-cooking tool — not corporate software. Follow this spec precisely.

## Global theme

Configure antd's ConfigProvider theme tokens + a small CSS variable layer:

Color palette (4 greens + neutrals):
- Accent / primary (buttons, links, active states, checkboxes): #2B5748 (deep teal-green); hover/pressed: #224639
- Secondary green (stats, gradient ends): #618764
- Light sage (accent bar, gradient starts): #9CB080
- Sidebar background: #273338 (dark slate); sidebar inner panel: #20292D
- Sidebar text: #EAF0EC active / #9FB1A6 idle; sidebar muted label: #7E8C84; active item bar: #9CB080 (3px, left edge)
- Page background: #F1F5EC (sage-tinted off-white)
- Card background: #FFFFFF
- Hairline border: #DEE5D8; inner divider: #E7EDE2; subtle fill (inputs/dropzones): #F4F7F0
- Heading text: #273338; body: #48564E; secondary: #5B6B61; muted: #8E9D93; disabled/strikethrough: #AFBCB0
- Tag chip (neutral): bg #EBEFE5, text #5E6B61

antd tokens: colorPrimary #2B5748, borderRadius 10 (cards 14), fontFamily Montserrat, colorBgLayout #F1F5EC, colorBorderSecondary #DEE5D8. Keep shadows minimal/flat. Transitions 120–160ms ease-out, color-shift on hover (no opacity fades).

Functional color-coding (keep these — do NOT recolor to green):
- Meal types: Breakfast #C77A1F on #FFF1DC · Lunch #2E7D4F on #E5F1EA · Dinner #1E6FA0 on #E1F1FB · Snack #B23E6B on #FCE3EC
- Cuisine category chips: Italian #B5421F/#FBE6DC · Vietnamese #2E7D4F/#E4F0EA · Thai #B5781F/#FBEFD6 · French #7E3A66/#EEE0EB · Breakfast #C77A1F/#FDEEDA · Dessert #B23E6B/#FBE2EC
- Recipe "photos" are placeholder gradient tiles (135deg linear-gradients in warm + green tones) with a faint white utensils icon watermark — use these as image stand-ins until real photos exist.

Icons: lucide-react, ~1.8px stroke.

## App shell
Fixed 256px dark sidebar (sticky, full height) + scrollable content area (max-width 1340px, padding 38px 44px). Sidebar: brand block (rounded-square accent logo tile with a chef-hat glyph + "Hearth" / "HOME KITCHEN" eyebrow), a "MENU" label, six nav items, and a user chip pinned to the bottom (avatar with sage→green gradient, "Linh Tran", email). Nav items: Dashboard, Recipes, Import Recipe, Meal Planner, Shopping List, Categories. Active item = subtle light bg fill + bright text + 9CB080 left bar. Make sidebar tone themeable: forest (#273338, default), pine (#2B5748), sage (light #DCE6D2 with dark text).

## Pages

1. Dashboard — header greeting "Good evening, Linh" + an eyebrow date, and a segmented "Overview | Focus" toggle (top-right) switching two layouts:
   - Overview: 3 stat cards (Total Recipes 24, Today's Meals 3, This Week's Plans 12 — each with a tinted icon chip); a "Recent Recipes" 4-card grid (gradient photo, title, cook-time clock badge, category + tag chips); an "Upcoming Meals" list of 5 (date block, meal-type chip, recipe name).
   - Focus: a large featured "Tonight · Dinner" hero card (green gradient, recipe title, time + servings, "Start cooking" button) beside a column of 3 compact stat cards; below, a "Today's lineup" 3-card row.

2. Recipes — title left, primary "Add Recipe" button right. Row of search input + Category dropdown + Tag dropdown. Responsive 4-per-row card grid (200px gradient photo, title, total cook time w/ clock icon, category + tag chips, lift on hover). Pagination at bottom.

3. Recipe Detail — back link; title left, "Edit" + "Delete" (danger) buttons right; full-width 400px gradient hero; description paragraph; meta row (Prep 10 min / Cook 20 min / Servings 4, each with tinted icon chip); category + tag chips; "Ingredients" section (list, each line = polygonal accent bullet + bold quantity + name) and "Instructions" (numbered circular-badge steps), divided by hairlines; "Source" link at bottom.

4. Recipe Create/Edit ("Create Recipe") — Title input, Description textarea, 3-up number inputs (Servings/Prep/Cook), drag-and-drop image upload with preview thumbnail, multi-select Categories + Tags (chip tokens with remove ×), a dynamic Ingredients section (rows: narrow qty, narrow unit, wide name, red minus button) + dashed "Add Ingredient" button, a dynamic Steps section (numbered badge, textarea, red minus) + dashed "Add Step" button, and a full-width primary "Create Recipe" button. Add/remove rows must work.

5. Import Recipe — two tabs: "From URL" (large URL input + "Import from URL" button) and "From Text" (12-row textarea + "Attach Image" + "Parse & Preview"). Parsing reveals an Import Preview state: a success banner + an editable form (title, description, servings/prep/cook, image upload, category/tag chips, read-only parsed ingredients list, read-only parsed steps) with "Save Recipe" + "Cancel".

6. Meal Planner — title + week nav (‹ / "This Week" / ›). Calendar grid: 7 day columns (Mon–Sun w/ dates, today highlighted) × 4 meal rows (Breakfast/Lunch/Dinner/Snack, each color-coded). Cells hold recipe chips with a tiny delete ×; empty cells show a dashed "+" that opens an inline recipe search/select dropdown; picking fills the cell.

7. Shopping List — title + week date-range picker; "<n> ingredients..." subtitle; ingredients grouped alphabetically (letter headers in accent green). Each row: checkbox, bold "quantity unit", ingredient name, small recipe-source chips. Checked items get strikethrough + grayed text and a filled accent checkbox.

8. Categories & Tags — title; "Categories | Tags" tabs; an input + "Add" button; a 2-column table (Name w/ color dot, Actions). Actions: pencil (edit) + trash (delete). Edit turns the name cell into an inline input with check/cancel icon buttons.

## State & behavior
Client-side state per page: current route, dashboard variant, import active tab + preview flag, meal-planner grid (keyed by row-col → recipe) with inline-edit cell, shopping checked-items map, categories/tags lists with inline-edit row, dynamic form ingredient/step arrays. All add/remove/toggle/inline-edit interactions are functional. Wire mock data; structure it so a real API can drop in later.

Match spacing, radii, and typography to the tokens above. Prioritize a clean, warm, flat aesthetic.
