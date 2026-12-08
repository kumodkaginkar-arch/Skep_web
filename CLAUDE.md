# SKEP marketing website

A single-file marketing site for SKEP (a white-label platform where coaches and trainers sell courses, cohorts, memberships and community under their own brand). It is modelled on the scroll experience of premotio.com.

## Files

- `index.html`: the whole site: HTML, CSS and JS in one file. No build step. Open it in a browser.
- `assets/`: SKEP logos and icons.
- `tools/shot.js`: screenshot helper (puppeteer-core plus local Chrome). Run `node tools/shot.js 1440 900 TAG @#hero:0 @#hero:4000`. Frames are given as px, `N%`, or `@#id:offset`. Env vars: `THEME=light|dark`, `OUT=dir` (default `frames`), `CHROME=path`. It prints page height, scrollWidth and console errors. Check that scrollWidth equals the viewport width.
- `.reanimate/` (git-ignored): frame-by-frame comparison captures made with the reanimate skill.

## Tools

A Playwright MCP server is configured for this project on the user's machine (`claude mcp add playwright -- npx @playwright/mcp@latest`). Use it to drive and screenshot the page.

## Rules from the user (follow these)

1. **Every change goes to light AND dark mode**, unless the user names one mode. Product mock-ups inside the page stay light.
2. **Never change the copy or invent a story.** The hero text stays: "You teach already. / Now make it *pay*" (the word scrambles through pay, grow, last, yours), plus the foot paragraph, the CTAs, "One home for everything you teach" and "Start with what you already know". When the user says "like the reference", they mean card behaviour and visuals, not text.
3. **The hero and the "What you can sell" list must look and move like premotio.com.** Reference recordings: `c:\Users\kumod\Videos\Recording 2026-12-08 161104.mp4` (whole site) and `...163841.mp4` (hero). The user wants it smooth and calm, and the cards must look like **bent paper, not hard cards**.
4. The list uses only the reference's seven arrangements, mapped 1:1 to SKEP's words. Keep that mapping:
   - Carousels → Courses
   - Rings → Cohorts
   - Grids → Live sessions
   - Rolls → Memberships
   - Fields → Community
   - Reveals → Storefront
   - Trails → Your brand
5. Brand: SKEP blue `#3261AF`, ink `#183C66`, amber accent `#EAB032`; fonts Fraunces (display) and DM Sans; Phosphor icons. Say "learners" and "coach"; use ₹ for currency.
6. Verify every change with screenshots at 1440x900 and 390x844, in both themes, with no console errors and no horizontal overflow.

## Page structure (set by the user on 2026-12-08)

After the hero and list scene, the page uses exactly the sections of the user's SKEP site, `C:\Kumod\index.html`, with its copy and in its order:
1. marquee
2. Who it's for (`#who`)
3. The problem, Rahul's journey (`#journey`, pinned) and the three cost cards
4. One connected experience (`#connected`, "Ask once")
5. The platform (`#platform`, pinned carousel)
6. How it works (`#how`, pinned)
7. Two kinds of organisation (`#solutions`)
8. Pricing (`#pricing`)
9. FAQ (`#faq`)
10. Contact (`#contact`)
11. Final CTA, then the footer

They sit inside `<div class="kx">`. All their CSS is prefixed `.kx`, their variables are renamed `--k-*` and mapped to SKEP's light and dark tokens, and their keyframes are prefixed `k-`. Their script is the second `<script>` block and scrolls through `window.skepLenis`. Their emoji became Phosphor icons and their buttons use our `.btn-dark` / `.btn-ghost`. CTAs point to `#contact`. Do not bring back the old Earnings, Statement, Paths, Device or Stories sections.

## Hero story (asked for by the user on 2026-12-08)

The hero shows **only seven problem cards** (`PICK7` = indices into `TOOLS`: 148 unread, Who paid?, Link expired?, Fees due Friday, Module 3 final.mp4, In spam, v7_final_FINAL). They hang face-on in fixed clear spots (`SP7`, mobile `SP7M`) in the band between headline and foot copy; the user said the full scatter was "cluttered". All other cards stay hidden until the blast and only appear as SKEP cards. A counter shows "7 tabs open". The cards form the cylinder (rolodex), it spins up, and the SKEP mark (`#skepMark`) lands in the middle. The cylinder is blasted apart: each card leaves along its own spoke (`bm`, `bmG`), and the counter flips to "1 home ✓". "One home for everything you teach" appears. The cards come back as SKEP posters and widgets (`SOLVED`) into the tilted grid, then the list runs as before. Hero 1250vh; `HP=.46, EX0=.46, EX1=.53, LS=.53`. The timings below (q1, q2) were shifted to make room.

## Product UI that explains the grid and the list (user, 2026-12-08)

The user said the abstract grid and list "don't make sense" and asked for UI that explains them. Mock-ups stay light in both themes.
- **Grid** ("Start with what you already know"): `#shapeUI`. Three raw files (Session 12.mov, Week 2 notes.pdf, Voice note) drop into a course card. The card then lights up its rows one by one: "A shape" (modules), "A price" (₹4,999), "A place to live" (learn.yourname.com). Steps run through `data-s` 0–4, driven by p .87–.99. The grid cards dim to 28% behind it.
- **List**: `#uiStage` holds one `.uip` screen per word (course player, cohort schedule, live room, membership plan, community feed, storefront with a paid toast, brand settings). `setUse` toggles `.on`/`.was`. The paper-card arrangements still run behind at 22% opacity with blur.
- `fitUI()` scales the screens (drawn at 620×390 and 560 wide) to the room available. Hero 1350vh (mobile 1280); `HP=.5, EX0=.5, EX1=.565, LS=.565`.

## How the hero and list scene works (`#hero`, 1250vh, pinned)

- **Scroll map** (`secProgress(heroSec)` = P):
  - hero 0 to `HP=.5`;
  - the grid flies off from `EX0=.5` to `EX1=.565`;
  - the list runs from `LS=.565` to 1, one seventh per word.
  - The list takes over at `P >= LS-.05`, so cards fly straight from the grid into the carousel.
  - Hero phases use p = P/HP:
    - scatter;
    - rolodex: per card `q1 = smooth(.1+.14*ord, .26+.14*ord, p)`, so cards land one after another;
    - tilted grid (`q2`).
- **Cards are WebGL2 paper** (`makePaper`, hand-written, no three.js). There are two canvases: `#glBack`, and `#glFront` for cards that pass in front of the headline.
  - Vertex shader: each card is a 24x24 sheet. `uPaper` = (bend, axis, flutter, phase). `uDrum` = (belt offset, half window, roller radius, on) rolls a card over two rollers (used by Rolls).
  - Fragment shader: rounded corners, light shading, an edge hairline, and a lens blur with a red/blue split.
  - Items are depth-sorted, with an optional `clip` scissor rect (the grid is clipped to the right column).
  - If WebGL2 is missing, the scene falls back to the CSS `.card` elements (`makeCard`).
- **Card pictures** are painted with canvas 2D:
  - `cardCanvas(i)` for hero cards: posters `P`, chaos "tool" posters `TOOLS`, and widgets `W`;
  - `picCanvas('p3' | 'w1')` for list cards.
  - `POOLS[word]` decides which pictures each list word shows (course covers for Courses, and so on). A card changes picture only while it is in flight or unseen.
- **Motion**:
  - targets are eased with time-based smoothing (`1-exp(-dt/τ)`, τ .075s in the hero and .2s in the list);
  - hero tumble angles accumulate without wrapping;
  - whole-turn offsets `K1` and `K2` are locked when a card starts to land, so nothing flips;
  - Lenis smooth scroll (lerp .09).
- `layout(li,i,t,...)` holds the seven list arrangements. `trailStep` / `trailAt` keep the trail's history, and the trail follows the pointer on the right half.

## How premotio does it (for reference)

Nuxt with three.js. The card shader uses instanced planes with bend, flutter, drum, tube and lens attributes. Hero sheets fly on a simulated air field, and the carousel uses scheduled "comes, sets, slides, lets" timing. Read their public bundle for ideas only. Do not copy their code or assets into this repo.

## Premotio style after the hero (2026-12-08)

The user asked to carry premotio's whole style through the page, keeping SKEP copy, fonts and colours. It lives in the CSS block "PREMOTIO LAYER" at the end of the first `<style>` and overrides the imported `.kx` rules:
- One continuous canvas: no section bands or borders. Headlines are huge (`.kx h2`, weight 500). `h2.arw` puts the `<em>` on its own line after a "→". Eyebrows are auto-numbered pills (CSS counter `sec`). Body text is small, in narrow columns. Cards are flat.
- Dark ink "stage" panels (`--stage` tokens, both themes): `.stg` (journey, which zooms in via `--z`), the `.ask` panel, the whole `#platform` stage (`.stagep::before`), `.wscene`, and the box-shadow frame around the solutions mock.
- `#shc` replaced the marquee: the same words in one giant line that slides with scroll, while a fan of paper cards flies through it.
- `#final`: paper cards fly in around the headline. Both use `makeFly` / `flyFrame` in the second script, with card art from `window.skepCard` (= `cardCanvas`) and motion blur from the `#ca1`–`#ca3` filters.
- Footer: dark (`--foot`) with a giant "skep" wordmark and an icon tile.
- When overriding grid columns, put desktop-only values inside `@media (min-width:1021px)`, otherwise they beat the older mobile queries and cause horizontal overflow.

## Not done yet

- The contact form opens a mailto: to support@skep.in. It is not wired to a CRM.
- The list should get one more frame-by-frame comparison pass against the reference recording (timing of the word switches).
