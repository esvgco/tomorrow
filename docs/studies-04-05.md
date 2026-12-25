# Homepage studies 04 and 05

Working prototypes, 5 November 2026. Built from `mechanics.md`, the client direction,
founder copy in studies 02–03 and Elisey’s extended wall description. Existing study
routes remain available. Neither new route replaces the root page.

## 04 — The wall (`/wall.html`)

**Idea:** the scale of a possibility depends on where you stand.

Six chapters are printed on one white plane, each at 44% of the previous chapter’s
physical scale. Camera height and distance change together. This lets the visitor
read normally while descending toward the tiny door. Scrolling past the door moves
through the space in front of the wall. The wall and its surroundings are pure white;
there is no outline, floor grid, lighting gradient or artificial horizon.

The page’s argument: studio → possibilities → human technology → the two founders →
work in development → contact. Header links bypass exploration. Project details use
native dialogs. A normal-reading toggle removes the camera; this is also the default
for reduced motion and the no-JavaScript fallback.

### Controls and discoveries

- Wheel / vertical touch swipe: read, then move backward at the foot of the wall.
  Reverse scroll moves forward. After turning, motion follows camera orientation.
- Drag blank space / horizontal touch swipe / left and right arrow keys: turn.
  Horizontal wheel input is ignored, to avoid accidental trackpad discoveries.
- The “Look behind” button appears at the last chapter, giving touch and keyboard
  users a reliable way to discover the rear hole.
- A/D: sidestep. W/S: forward/backward at the foot. Walk beyond the white wall’s edge,
  then approach from the other side. The second hole is at x=650, z=-350; it can also
  become visible beyond the edge when backing far enough away from the front.
- The rear hole is at z=3000, behind the initial camera. Approach it or click it to
  advance a day. Holes are spatial elements, not a replacement screen on turning.
- Hover the final heading and reverse-scroll to fly into its “o”. Tap or focus/Enter
  also works. The interior has black ceiling, floor and side planes, without reflections.
  Escape / Back to the wall returns. Focus is contained while inside.
- Click an inter-word gap in the human-technology paragraph: fly through to the same
  page one day later. The URL records the day; browser Back restores it.
- The header and hero begin with “The Today Company”. First passage changes both to
  “The Tomorrow Company”, with tomorrow’s calendar date and the real local clock.
  Later passages keep advancing the date. Nothing depends on local storage.

### Coverage of mechanics.md

| Mechanic | Implementation / scope |
|---|---|
| 1.1 Whole paragraph → stack → new paragraph | Monospaced glyph columns, vertical travel, readable five-line hold, glyph changes at landing. Completes once per page load. |
| 1.2 Foreign edit | Caret, selection, deletion, typed replacement: “probably” → “certainly”. Starts after a reading pause. |
| 1.3–1.4 Edge teaser vs autonomous intervention | Edge highlight/disappearance reverses with scroll. Later edit runs independently and stays changed. |
| 1.5 Undo | Cmd/Ctrl+Z restores “probably”; Shift+Cmd/Ctrl+Z reapplies. Also available in help for phones. |
| 1.6 Top edge as an unseen passage | The teaser disappears into the upper edge, returning unchanged on reverse scroll. |
| 1.7 One-shot behavior | Once per load, not permanently once per browser. Refresh is a fresh performance. |
| 1.8 No explanations in the event | Controls and spoilers live in the optional `?` dialog. |
| 2.1 Camera breathing | Entire camera scales by at most 0.6%; effect falls away at high velocity. |
| 2.2–2.5 Scale, perspective, moving, rear hole | Shared CSS 3D coordinates. Progressively smaller wall chapters, slight camera pitch and pointer look; free movement after the last chapter. |
| 2.6 Return through the hole | Black aperture expands and collapses; returns to the first screen one day later. The rabbit sinks and its own hole flattens while leaving the hero. The literal animated hole jumping into itself is represented by aperture closure, not a rigged hole animation. |
| 2.7–2.9 Turn at any time / deliberate input | Arrow keys and blank-space drag, including touch. No horizontal-wheel navigation. |
| 3.1–3.4 Gaps, days, clock, Today/Tomorrow | Implemented, URL-addressable, with normal browser Back. Changes accumulate in the date and hole width; factual project information is never rewritten. |
| 4.1 Rotoscope | SVG tonal posterization as an illustrative stand-in for authored rotoscoping. |
| 4.2–4.3 Hold / partial reveal / mobile | A local region reveals first, then spreads; tap toggles. Small periodic mobile teaser. |
| 4.4 AI depth map | Not implemented: no source portraits or generated depth maps. Current mask is explicitly an artistic approximation. |
| 4.5 Rack focus | Blur resolves after the partial reveal, on the existing rabbit reference photographs. |

The letter interior is a CSS 3D prototype for the “o”, not a mesh extruded from every
letter in the typeface. This version proves the navigation, camera transition and
inside/outside contrast. The whole word has one entrance hit area.

## 05 — A little ahead (`/ahead.html`)

**Idea:** tomorrow is already appearing in today’s margins.

A different hierarchy and rhythm: a large offset typographic opening; “between” as
the studio’s working territory; two founders and a photographic field note; staggered
project entrances; an invitation that edits itself; the final passage to tomorrow.
Normal document scrolling throughout, with progressively disclosed details.

- The period in “ahead” opens a small marginal note after a hold, or immediately on
  click. Its invitation goes a day ahead.
- The rabbit sinks as the first screen leaves. The three ellipses between the kinds
  of work open the corresponding project, as do the larger staggered holes below.
- Inter-word spaces in the first paragraph can be crossed.
- The edge teaser, editable invitation, undo and photographic reveal share the tested
  mechanisms from 04.
- The final hole returns to the opening with tomorrow’s name/date. Back restores the
  previous day. The footer reflects the current day as well.

## Content and assets

Headlines and short framing copy are design drafts, not client-approved positioning.
The recruiting platform and its first clients are from the brief. Physical computing
and original IP are explicitly marked as areas of exploration, not invented launches.
Founder summaries are based on the existing project documents.

The two photographs are copies of the already-collected reference images in
`docs/references/board/`. They are labeled as field notes, never as founder portraits.
They are prototype reference assets, not a new claim of production image licensing.
Courier Prime and DM Sans load from Google Fonts, with local system fallbacks. The
fonts are a free prototype pairing, not a claim to reproduce Selectric Composer.

## Files and validation

Shared: `site/experiments.css`, `site/js/experiments/shared.js`.
Wall: `site/wall.html`, `site/wall.css`, `site/js/experiments/wall.js`.
Ahead: `site/ahead.html`, `site/ahead.css`, `site/js/experiments/ahead.js`.
No build step, new runtime package or modifications to the original rabbit rig.

Run the existing static server, then the browser regression:

```sh
python3 -m http.server 8000 --directory site
# In another terminal, with Playwright installed:
node tests/experiments-browser.cjs
node tests/experiments-touch.cjs
# Or point PLAYWRIGHT_MODULE at a temporary Playwright installation.
```

The script uses installed Google Chrome through Playwright. It checks project dialogs,
chapter navigation, letter-room entry/exit, rear-hole passage, date/history, edit with
undo/redo, 390px mobile layout, photo tap and reduced-motion reading. It writes review
screenshots to `/tmp`. Existing rig, clips, journey and playground tests also pass.

Manual visual review: Chrome at 1440×1000 and 390×844. Touch gestures are additionally
checked with the browser’s touch-event emulation. Real-device Safari testing remains
necessary before treating the CSS 3D experiment as production-ready.

## Second versions — simplification

`wall2.html` and `ahead2.html` preserve the original routes as references.
Wall 2 removes per-chapter scale and eased camera segments: equal-scale chapters
form one sheet, vertical travel is linear, and a small whole-sheet perspective tilt
responds to scrolling. The shrinking journey is intentionally removed in this iteration.
Ahead 2 keeps the header and interactions, with one reading axis, smaller headings,
no staggered project composition, and fewer labels and repeated entrances.
Both have isolated CSS/JS so changes do not affect the reference versions.

### Continuous transitions in version 2

Removed the full-screen aperture, opacity-to-zero and large zoom transitions from
version 2 only. Inter-word passages scroll to the next content section and advance
the date. The final hole returns along a visible scroll/camera path. The letter
interior is now a nonmodal inset; the page remains visible. Existing DOM nodes and
interaction state stay in place throughout. Original study transitions are unchanged.

### Ahead 2 — text space

All visible main-content text supports native whitespace hit-testing (without span
wrappers). A click flies through SVG vector-text foreground into a simultaneous
distant layer, then advances the date in place. Text selection and dragging do not
trigger flight. Escape/resize cancels; reduced motion changes the day without flight.
Selecting a word or paragraph scales main content to 1.15 around the selection;
clearing selection restores it. The header stays fixed. Original routes unchanged.

Wall 2 reading tilt now only responds to scrolling (maximum 0.018 radians, about
1 degree). A time-based envelope gently returns it to exactly zero at rest; there
is no permanent reading-plane tilt. Footer exploration keeps its separate camera
orientation. Original wall study unchanged.

### Wall 2 — letter interiors

The last heading now has individual CSS 3D glyph depth layers. Hover exposes their
depth; click/tap a letter or reverse-scroll over the heading to enter. The room grows
from that letter’s screen position and contains actual CSS 3D side, floor, ceiling
and rear planes with matte near-black surfaces. Copy is on the rear plane. Escape
or Back reverses the entrance. This replaces the previous inset for wall2 only;
rooms share a rectangular interior rather than font-outline-derived mesh geometry.
Validated glyph click, room rendering, keyboard exit and return in Chrome.

### Motion tuning

Ahead 2’s distant text layer starts transparent before its first rendered frame.
Opacity follows projected scale (distance), easing from zero near scale .045 to
full opacity at .365; nearby text stays opaque. No blur is applied to vector text.
Wall 2’s scrolling tilt ceiling increased from .018 to .030 radians (~1.7 degrees);
its timing, stationary zero angle and separate footer camera remain unchanged.

### Stronger wall motion and completed-selection focus

Wall 2 now caps scroll pitch at .09 radians (~5.2°), with a lower response threshold
(60px event delta). It still returns to zero. Initial camera transforms are applied
before revealing the sheet, after font readiness (bounded wait); native no-JS
reading remains available. Ahead 2 waits until pointer release and 350ms without
selection changes before zooming; pointer drag cancels pending focus. Selection
clearing restores scale immediately. Browser regression covers held selection,
release delay, initial/first-scroll scale, moving pitch and return to zero.

### Real open glyph volumes (local iteration)

Replaced the wall2 room overlay with a persistent WebGL renderer. Each glyph uses
extruded Helvetiker font contours (including counters), with front-cap triangles
removed, inward-facing matte side walls and the back cap retained. Raycasting picks
a point inside the glyph stroke. Camera position approaches that point inside the
extrusion; vector copy is geometry on its back wall. Scroll back / Escape exits.
The final heading uses Helvetiker geometry fitted to the existing heading layout;
it is not yet an outline conversion of DM Sans. Three.js and font assets are local.
Scrolling upward now reverses wall pitch. Local preview: http://localhost:8000/wall2.html.

### Cavities versus solid type — local iteration

Wall 2 uses a stencil aperture in a depth-writing white-wall plane. Only glyph
openings admit a view of the extruded interior; external surfaces are occluded.
The back wall has a localized grey emission-like shader around its vector lettering,
which becomes visible as the camera approaches. Geometry and camera remain in one scene.

Ahead 2 uses the actual local font outlines, parsed by OpenType.js, and per-character
DOM Range positions to preserve tracking. Local static OFL font instances: DM Sans
400 / optical size 14, Courier Prime Regular, a static Lora-derived italic renamed TomorrowSerif under OFL (the serif accents now
use Lora instead of system Georgia so their outlines are available consistently).
Native HTML remains the document; WebGL is a temporary presentation of its visible
text. First frame is orthographic; perspective FOV opens to 65°, then 75° as the
camera traverses solid glyphs toward flat text 2000 units behind them. The remote
text retains the atmospheric fade. Escape/resize cancels without changing the day.

Font geometry is cached in a bounded 320-glyph CPU cache and warmed in idle slices
for visible content. Only the visible viewport is batched into foreground caps,
sides and flat distant text; GPU resources are disposed after each flight. Existing
photographs/rabbit remain flat planes. Chrome desktop measurements for tested body,
italic and project sections: approximately 53–163ms preparation on first/warm paths,
82k–234k submitted triangles, tested at 1440px and 390px. These are local desktop
measurements, not a guarantee for physical mobile GPUs. Real-device profiling remains.

### One perspective for the whole wall

Scroll tilt now rotates the whole world around the document origin before camera
translation. Camera Y follows the projected reading position; accumulated Z depth
is deliberately retained. Later sections therefore continue the same converging
edges and become smaller while moving, rather than resetting their width at each
viewport. When tilt relaxes to zero, all sections recover their ordinary scale.
Reverse scroll reverses the same global angle. Footer exploration keeps its own
camera pitch. `tests/wall-sheet.cjs` verifies progressively narrower sections during
motion and recovery of normal size at rest.

## 04.15 — The wall, the rabbit keeps the hole (`/wall-menu.html`)

A copy of 04.14 (`wall-edge.html`) with another order and a tuning panel.
Script: `js/experiments/wall-menu.js`; panel: `js/experiments/wall-tune.js`; styles: `wall-menu.css`.

- The walk ends on "Tomorrow depends on what we make today". "Different worlds" is no longer on
  the wall; its content (the two founders, the field note) is the About space, without its heading.
- The rabbit and its hole stay at the foot of the window the whole way; the rabbit never goes
  down by itself. Under the pointer it leans toward the hole and floats up and down.
- Click the rabbit: it goes in, the wall steps a little back and away, and out of the hole come
  the three projects, upward, squeezed through it (the funnel of 04.11, now pointing up:
  `glw.funnel` takes a negative radius for that), and above them About and Contact.
  Scroll, Esc or a click on the hole puts them back.
- A project opens as before, by stepping back into its page; Esc or any scroll returns to the
  open menu.
- About: the camera steps back, we pass through the About content that stood behind us and it
  settles in the window. "← Back" passes through it forward and returns to the open menu.

### The tuning panel (top right)

- **Заголовки** (`--sans`) and **Текст** (`--mono`): face, weight, letter spacing, and each face's
  own axis — Areal: MONO 0–100; GT Pressura: the mono cut (a separate variable file) and width
  100–125; Publisher Rounded Sans / Slab / Mix: width 75–100; Grow A and AB are static.
- **Экран**: for each screen, and for what comes out of the hole, and for About: size, and a shift
  across and up/down from its base point, in the screen's own pixels. "Показать" brings it into view.
- Settings live in this browser (localStorage); "Скопировать настройки" copies them as JSON.
- How it reaches WebGL: a 2D canvas takes a font only by name and weight, so every setting is a new
  `@font-face` with the axes fixed in `font-variation-settings` descriptors. Canvas and CSS then draw
  the same thing.

Fonts for the web are copied into `site/assets/fonts/{pressura,publisher,grow}` (the variable files,
Publisher and Grow converted to woff2); the full trial packages stay in the repository root.

### 04.15, second pass (19 Nov)

- Elisey's tuning is the default: headings GT Pressura Mono 300, −0.04 em; text Areal Mono;
  screens 1 and 2–3 larger (1.75×, 1.55×), the first and last raised.
- Over the hole the rabbit is drawn white wherever it covers the black, so the muzzle is not lost
  while it floats. The look of Exclusion with a white rabbit; done by drawing, because the WebGL
  canvas is clear and a blend mode would have nothing under it to blend with.
- With the menu open, a small arrow over the hole points back in (a click on it, or the hole, closes).
- "Not everything fits a category": the rules between the projects are drawn apart from the screen
  and grow from nothing to the whole window's width as the screen comes up, faster toward the end
  (cube of the progress). `glw.sprite().set()` takes a sixth argument, `sx`, for that.
- A consent bar for cookies and personal data (`js/experiments/cookie-bar.js`): on the foot of the
  window at the left, black hairline on three sides, Areal Mono. The answer is kept in
  localStorage; `?cookies` shows it again. While it is up, `--consent-h` lifts the About "Back".

### 04.15, third pass (19 Nov)

- The rules on "Not everything fits a category" are at full width by the time the list is in the
  middle of the window: the camera comes at a screen along a straight line, so its heading crosses
  the middle at about 30% of its reading size (40% on a phone), not at 100%.
- The second screen's falling paragraph is new: `js/experiments/letter-rain.js` (the older
  `mountFall` in shared.js, used by the other walls, is unchanged). No letter ever turns into
  another. The letters that make five words (technologies / companies / products / stories /
  original ip) drop out of the first paragraph, which keeps its holes; the words hold; then
  everything falls into "New companies, meaningful products…" where the words were. Each column
  has its own moment and pace. The few letters the second paragraph needs that the first one does
  not have fade in; the few left over fall on and fade.
- Strict Matrix columns (letters moving only straight down) cannot spell words: a word of ten
  letters would need the right letters in ten adjacent columns of the paragraph. So the letters
  drift sideways as they fall. "Experiences" became "stories": with it the paragraph is one "c" short.
- It runs on the second screen's own size (0.09–0.42 of its reading size, 0.13–0.46 on a phone).
- The tuning panel is hidden and in English; add `?tune` to the address to show it.

### 04.15, the tail above the wall (19 Nov)

- Scrolling up from the start no longer shows the word "possible": the rabbit's tail is there,
  a video (`assets/video/rabbit-tail.webm`, Elisey's source). Under the pointer it plays; when the
  pointer leaves, it plays back to the start from where it was. Browsers do not play backwards,
  so a reversed copy is taken up at the mirrored moment: `rabbit-tail-forward.*` and
  `rabbit-tail-reverse.*` (WebM VP9 and MP4 H.264, a keyframe every 6 frames so the jump is
  instant; made with ffmpeg from the source). On a touch screen it plays while the finger is down.
- The tail is rubbed out, not drawn on: under it is a door, a black frame and a handle. Once more
  than half of the door is uncovered, the handle opens it, as before (`js/experiments/door-tail.js`;
  the older `door-ink.js` is unchanged for the other walls).
- The video's square background never shows: each frame is cut to the round of the tail.
- The lowest 17% of the window still scrolls on a phone instead of rubbing.

## 07.3 — The hole, from the logo (`/hole-logo.html`, 9 Dec)

After the client's notes on 07 (`/hole.html`, their favourite). Script `js/experiments/hole-logo.js`,
styles `hole-logo.css` on top of `hole.css`. 07 itself is unchanged.

- **Starts as the full logo.** The rabbit over its own drawn hole, larger and in the middle of the
  first screen. By scroll, in stages: (1, 0–14% of the range) the logo settles to where the disc
  will be and its drawn hole gives way to a plain ellipse of the same size; (2, to 38%) the
  ellipse opens into a circle, growing down under the rabbit until its chin sits on the edge;
  (3, at 38%) it clicks in (a small dip) and starts turning like a record, as in 07. Scrolling
  back above the click turns the rabbit upright first. A tap on the rabbit scrolls to the click.
  The rabbit's size and place never change; only the hole does.
- **Opaque rabbit.** The rabbit is white inside its outline wherever it is over the hole (the
  white is clipped to the current ellipse or disc). The white is `assets/rabbit-fill.png`, made
  once from the mark's outline with its three gaps closed (between the ears, and where each ear
  meets the head) and filled from inside; it sits in the mark's own SVG, in the mark's units, so
  it lies exactly under the outline (an earlier version, placed as a separate image and filled
  from the border, leaked through the gaps and sat offset). Elsewhere it stays an
  outline, so text scrolling under it can still be read.
- **Copy** from the Figma copy deck (Tomorrow Company — IN, node 145-192): hero line "A home for
  ideas worth building." (it bends round the disc as the sentence did in 07); About Us;
  01 / What Becomes Possible; 02 / In the Making with the three projects; the ending; "Our Team"
  at the top right of every screen opens the three bios (Cyan Banister, Stephen Hamel, Kasey
  Kirkham) over the page, with ← Return, Esc or Back to close. The About Us copy follows the
  landing page staging site (the.tomorrowcompany.com) as the client asked; their PR team's draft
  is still to come. No ▸ markers before the leads and titles.
- **The line goes into the hole as into a black hole** (second pass). The bent mesh of 07 is
  replaced by the method of the walls' lens (wall-gl.js): the line is one texture and every pixel
  of the window works out which point of it it shows. Round the hole that mapping pulls (near
  the edge a pixel shows the line from further out, so letters are drawn out toward the hole,
  longer and thinner) and swirls (nearer the hole it looks further round, so the letters wind
  onto the disc, the inner part faster). Both grow with the scroll; at the edge the letters thin
  to nothing. Four samples per pixel keep the thinnest strokes whole.
- **Type as in 04.15** (Elisey's settings): headings and leads GT Pressura Mono 300, −0.04 em;
  text Areal Mono (MONO 100).
- **The content is drawn into the hole** (third pass). The screens no longer scroll away upward
  under the rabbit: each screen is drawn once into a texture, letter by letter where the browser
  puts it, and laid on a mesh of ~9px cells; as its text rises past a line just under the disc
  every point of the mesh is pulled toward the hole and swirled round it (sooner the nearer the
  disc), and is gone into the black. The page's own text stays in place, invisible, for reading
  aloud, selecting and the links. The ending sits low enough to be read before it is taken.
- **The rabbit and its white are over everything, always** (no clip to the hole any more: its
  edge showed as a line through the head), and the click no longer dips the rabbit into the disc
  (a piece of black showed); the disc alone gives a small pulse.
- **Three versions** (same script and styles; `data-flow` on the body):
  `hole-logo-over.html` (07.3a) the screens scroll up over the hole as a page does, the rabbit's
  white only over the hole (clipped 4px wider than it, so no edge of the disc shows through);
  `hole-logo.html` (07.3b) the screens are drawn into the hole; `hole-logo-around.html` (07.3c)
  they are bent round it and go on up: a gravitational lens worked out per pixel, a point of the
  page at r from the middle seen at (r + sqrt(r² + 4E²))/2 with E = 1.12 R, so each pixel at r'
  shows the page at r' − E²/r' and nothing ever goes in.
- **Fourth pass (9 Dec).** The first line is no longer held while the hole opens: it scrolls
  as the page does and the hole opens at the same time (the stages now end at 8% and 24% of the
  range). In *around* the first line is bent round the hole like the rest (the lens is as strong
  as the hole is open, and centred where it is); in *over* and *into* it is still drawn in, the
  pull growing as it nears the hole. The disc and the rabbit are smaller and higher (R ≈ 0.065 of
  the width, its middle at 28% of the height), so the text is read before it reaches them. A
  header as in 07: "The Tomorrow Company", today's date and the time (no dot between them), and
  About, Projects, Our Team, Say hello ↗; on a phone, the name and the links only.
- **07.3d** (`hole-logo-classic.html`): *around*, laid out as 07 itself — a small line on the
  first screen; large headings set left with the text in a column; the projects as a table
  (number, title and text, field); a large ending.
- **Fifth pass (9 Dec).** Header name on one line, in the header's own face. The logo settles more
  slowly, drifting with the first line (stage 1 to 20% of the range, the click at 36%). *Into*:
  everything goes in at one point, the edge of the hole under the rabbit's head, which turns with
  the rabbit; on the way each point swings round to it; what is in fades, and the seam opposite
  the rabbit (where the page parts to go round both ways) is not drawn. *Over*: the rabbit and its
  white are over everything, as in the other versions.

### 07.3e — over, with a door above (`/hole-logo-door.html`)

07.3a with a screen above the first (body class `door`): the page opens a screen down; scrolling
up from the start the page and the hole go down and the screen above comes into view (the fixed
layers are moved by how far we are above the first screen). On it the rabbit's tail as in 04.15
(`js/experiments/door-video.js`): it plays under the pointer and back when the pointer leaves;
a copy that has just been asked to jump is not drawn until it has got there, the last frame stays
meanwhile (the tail used to jump or vanish for a moment). Rubbed out, it uncovers a door: Elisey's
video (`assets/video/door-opening.mp4`, and a WebM copy), drawn on white so its near-white ground
leaves no square, and moved so the door, which is right of the middle of its frame (426 of 768 px),
stands in the middle of the window. With more than half of it uncovered, a click plays the video
(the door opens) and we fly into the black doorway. Behind it the rooms of 04.11–04.15
(`js/experiments/beyond-rooms.js`, styles in `hole-door.css`) in the new copy; past the last, a white
point becomes the window and we are back on the first screen. Pulling back at the first room, Esc
or "back through the door" leave by the door. On a phone the header drops "Say hello" so the name
stays on one line (all 07.3 versions).
- **Sixth pass (9 Dec).** *Our Team* is reached as on the client's site: the whole page is one
  plane, the team page lies far up and to the right on it (143vmax along the diagonal), and the
  camera travels there in 1.5s, drawing back to 0.7 of the size halfway (their curve); Return goes
  back the same way. All 07.3 versions. In 07.3d and 07.3e, once the disc has clicked in, a click
  on it takes the camera down into it until it is all black, and the rooms begin ("You went down
  the rabbit hole."); 07.3d has the rooms too now. The lens of the *around* versions reaches about
  27% less far (r = r' − E^2.1/r'^1.1 instead of E²/r'), and in the versions where the first line
  is drawn into the hole its pull and swirl stay closer to the hole and run over a longer scroll.
- **Down the hole on a phone.** iOS Safari sends no click for a tap on plain text or a section, so
  the listener on the window never heard a tap on the disc. A round, transparent button now lies
  over the disc once it has clicked in (under the rabbit, over the page), and it is what is tapped.
- **Text over the hole and the rabbit** (all 07.3 versions). The text layers (the page's own text
  and the canvases that draw it) lie above the disc and the rabbit, inverted and laid on by
  difference: black on the paper and on the rabbit's white, white on the disc, greys unchanged.
  The page's text lets taps through to the rabbit and the disc; only its links take them.

### 07.3f — broken up (`/hole-logo-shatter.html`)

07.3b with the screens broken up on their way in (`contentShatter` in hole-logo.js). Each screen is
still drawn once into a texture; every word is a quad taking its own part of it, and in the
paragraphs one word in three (and any word broken over two lines) is a quad per letter. In the
vertex shader each piece sets off at its own moment (a random offset on when it rises past the
line), shrinks, turns its own way, is drawn out along its way in, and goes in at the point under
the rabbit's head. Headings marked `data-around` (About Us, Not everything fits a category, the
ending) are drawn apart and bent round the hole by the lens of 07.3c instead, and go on up.

### 07.3g — rings (`/hole-logo-ring.html`)

07.3f's pieces (`contentShatter(true)`), but they do not wind in. Once per screen the pieces are
laid out in reading order on rings round the hole (from 1.5 R out, each ring filled to its
circumference at 0.46 of their size, then spread evenly over its whole circle, so each ring is
symmetric). As a piece rises past the line it goes round the hole the short way to its place,
turning to lie along the ring. When the foot of the screen has risen well past the line, all its
rings close in on the hole together and fade.

## 08 — after the notes of 16 Dec (`/hole-8a.html`, `/hole-8b-*.html`)

Two lines, one per set of notes, on the machinery of 07.3 (`js/experiments/hole8.js`, a copy of
hole-logo.js; styles `hole8.css` over hole-logo.css). What both keep from the shared notes: the
rabbit is the logo's, unchanged; motion is simple and symmetric; text moves only once it has been
read; everything is reachable on the page and from the menu without the hole; the hole leads on.

**08A, the client's line** (`hole-8a.html`, body `data-v8="a"`). Text blocks where 7e has them, sizes
and faces from 07 (`/hole`: ABC Areal, 104px headings, 19px mono text; 46/16px on a phone). The logo
becomes the rabbit on the disc, which then goes round like the hand of a clock: a step of 6° each
second. The first line rises, holds under the disc, wraps softly round it into a ring (the bent mesh
of 07) and fades; after it no text is touched. A click (or tap) on the hole: the clock stops, the
rabbit goes down into the hole, the camera follows it in, and the eyes open on a dark room
(`js/experiments/burrow-light.js`): four links on the inside of a sphere (about, projects, contact,
exit), all but invisible, shown dark on warm light under a torch that follows the pointer or the
finger and starts on "about". The room turns a little toward the torch. A link blinks the eyes shut
and opens them again on the page at that section. No rubbing out, no walking forward by scroll.
Research: of the two directions, the rabbit going in and the camera following it to see through its
eyes is built; the room full of rabbits is left for the next round.

**08B, the PR team's line** (`hole-8b-fall.html`, `-emerge.html`, `-escape.html`; `data-v8="b"`,
`data-hero`). Text set left as in 07.3d, the gaps between sections closed. As soon as the first line
has gone, the rabbit and the hole sink behind the text and get smaller (to 42%), as if going away.
The first line holds under the hole, then: *fall* — letter by letter in reading order each falls
straight into the hole, smaller as it goes down; *emerge* — the letters come up out of the hole to
their places and the line goes on up with the page; *escape* — as fall, but "ideas" and "building."
jump clear and stay at the left and right margins. A click on the hole goes through a tunnel of light
(rings of warm light going by, then all light) to Projects. Header: a countdown to tomorrow (local
midnight). Projects: a small rabbit (the logo's head, no hole) with a dotted path to each project's
number; the one under the pointer is drawn whole.

**08A.2** (`hole-8a-rabbits.html`, `data-rabbits`): the dark room is full of rabbits' heads, the
logo's (`<use href="#tc-bun">`), black outlines only: about 130 on the same sphere as the links, all
round them (a clear field round each link) and on past the window's edges, denser toward the middle
of the view, never on top of one another. In the dark they are exactly the colour of the dark; only
the torch shows them. **08A.3** (`hole-8a-dive.html`, also `data-dive="jump"`): the same room, and on
the way in the rabbit plainly goes first: a hop up off the rim, a turn head first, down into the
middle of the hole, smaller and gone; the hole pulses as it takes it, and a beat later the camera
follows.

**08A.4** (`hole-8a-light.html`, `data-room="light"`, `js/experiments/light-room.js`): the hole is a
way through. After the rabbit and the camera have gone in, a circle of light opens in the middle of
the black onto a light room: About, Projects, Contact, Back, each over a hole of its own (the logo's
oval, `<use>` of the page's logo hole). A link: the camera goes into its oval until all is black,
and a circle of light opens onto the page at that section. The black is only passed through.

**Fixes for all 08A (and 07.3)**: on iOS the logo's own hole on the first screen was missing —
Safari gives a zero bounding box for an element that is not displayed, and hole.css hides the hole
inside the rabbit; the measured box is now the fallback. On a phone the links of the dark room stand
in one column, one above the other, only a little turned; rabbits that would sit on that column are
left out on a phone.

**08B, second pass.** As the hole goes back behind the text it also goes up, so that, small, it sits
just under the header instead of far below it. The rabbit's paths to the projects are gone (to be
thought out again). In 08B.3 the two words that got away stay at the margins for the rest of the
page, and as each screen comes they are rewritten, as if decoded letter by letter through random
letters, into that screen's pair: ideas / building., curious / human, small / big., people / worlds,
today / tomorrow.

## 08, revised (16 Dec, later)

- Studies table: round 08 grouped into 08A (client) and 08B (PR); each group states what its versions share, each row only what differs.
- 08B.1–3: the click on the hole no longer runs a tunnel of light. The text fades, the camera flies into the hole's black, and an iris opens onto a white page of sections (About Us, What Becomes Possible, In the Making, Our Team, Contact). A button fades it and lands on that section (Our Team opens the bios); "Back" or Escape returns.
- 08A–08A.4: the rabbit is no longer scaled down on its way in; it slides down and is hidden by the hole's rim (a mask). The text fades instead of flying off.
- 08A.5 `hole-8a-rabbits-white.html`: 08A.2's room of rabbits on white (`data-room="white"`, `mountBurrow(...,{light:true})`): heads filled white as the logo's, links black, no torch, no eyelids; in through the black (iris), out toward the link through the black onto the page.
- 08A/08B: the rabbit's clock hand steps on the real clock's seconds (Date), as does the header clock/countdown (timer aligned to the second).
- 08B.3: the runaway words sit on the line of the hole's middle and follow it as it recedes; desktop at the margins, phone right beside the hole (size fitted to the longest pair word).
- 08A.4: text over the hole is grey instead of inverted white: a disc over the text (`.hole-dim`, `data-dim`), turning with the rabbit, `mix-blend-mode:darken` with #8a8a8a, the rabbit's fill cut out of it by mask (circle minus rabbit-fill.png).
- All 08 pages: Kasey Kirkham removed from Our Team (two bios now).

## 09 (21 Dec): one front page on the v2 copy

After the call of 19 Dec: the third text option, new copy (v2), the hole ideas only as an option.
`hole9.js` + `hole9.css` (08 untouched). Pages: `hole-9.html` (header with time), `hole-9-plain.html`
(`data-header="plain"` — not `data-clock`: shared.js writes the time into every `[data-clock]`),
`hole-9-hole.html` (`data-stop`, `data-egg`). `?hero=1|2|3`, `?contact=1|2|3`; a switch at the bottom left.

- Structure: first screen → About (short intro) → 01 What Becomes Possible → closing line + contact.
  In the Making moved to Works.
- Type: Areal (sans) for headings and the first line, Areal Mono for text, sizes from 07 (/hole).
  Note: 07.3x and 08B headings are GT Pressura Mono (trial), via hole-logo.css `--sans`; 08A and 09 are Areal.
- Mechanics, all scroll-driven (reversible, no holds): the first line melts into the hole letter by
  letter as it scrolls past; the first two words of the About heading come out of the hole into
  reserved gaps; `h2.sort` headings arrive scrambled within each word (punctuation fixed) and sort
  word by word between 74% and 38% of the window; at the page end everything is forced complete.
- Hole: logo → disc in the first 30% of a window; then recedes (smaller, up) as in 08B; rabbit turns
  like a record (07), no ticking; not clickable.
- Panels: About Us (team bios, Kasey removed) up-right, Works (three projects) down-left, camera flight
  1.5s as Our Team; hash #about-us / #works.
- Option 09.2: the hole shrinks into the full stop of "today." over the last half window of scroll
  (rabbit sinks first; anchor = zero-height mark on the baseline); click on the hole → rabbit slides
  in, text fades, camera into the hole, burrow (torch, rabbits) with one link "back".
- 09 type switch (`?font=areal|pressura-mono|pressura`, page `data-font`); 09.3 `hole-9-pressura.html` = Pressura Mono headings + Areal Mono text (as 08B). `pressura` = GT Pressura headings + GT Pressura Mono text. Trial files.

## 10 (23 Dec): the calm one

Client notes: smooth scroll and a clean page first; no text animation. Base 09.1 + the ending of 09.2.
`hole-10.html` + `hole10.css` + `js/hole10.js`, standalone (no shared.js, no older CSS). `?hero=rotating|static`.

- No scroll handler and no blend modes. Two IntersectionObservers set the wanted state
  (`logo → small → stop`); each step is one timed animation (0.6s), one at a time, reversible.
  logo→small starts when the first line is under the header; small→stop when the last line's end
  is a quarter up the window. The only per-frame JS is the rabbit's dive (0.32s).
- `data-mark` = shape, `.top` = where it stands. The mark flies at its larger size and the full stop
  is drawn 4x, so neither is scaled up from a small raster.
- The first line passes behind the logo. The rabbit does not shrink when it goes in.
- Assets: a Latin subset of the Areal web font (99 KB), the rabbit's white at half size.
- Scroll at 4x CPU slowdown, Chromium, 1440x900: frame median 16.7 ms, max 17 (09.1: 33.3, max 67);
  script 13 ms/s (61); JS+CSS 13 KB in 2 files (87 KB). Not checked on real devices or in Safari.

After the team's notes (same day):
- The type switch is back: `?font=areal|pressura-mono|pressura`, changed in place, fixed at the foot of
  the window. Pressura is Grilli Type's trial, fetched only when chosen; its é is blank, so é comes from Areal.
- The ending starts earlier, in two steps (`logo → small → empty → stop`): the rabbit goes in as the last
  heading arrives, the hole flies once the end of that heading is in the window (was a quarter up it).
  The flight is worked out per frame for its 0.6s, so it holds if the reader is still scrolling.

After the PR team's notes (25 Dec):
- The last paragraph of About is new ("Too many good ideas…"); the static line is now "Tomorrow depends on
  what we make today.", the same as the closing one.
- Third first line, `?hero=word`: only the first word changes, once round, back to "Tomorrow", then stops
  (2.2s a word). The word has a line of its own, so the rest does not shift with its width.
