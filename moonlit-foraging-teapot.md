# Valentine's Day Website - Complete Implementation Spec

## What This Is
A Bubbu & Dudu (cute bear & cat couple) themed Valentine's Day website. It's a static site (vanilla HTML/CSS/JS, no build tools) meant to be deployed on Netlify via drag-and-drop.

## Project Directory
```
/Users/ompuriworks/Coding stuff/jhflkyfjl/
```

## Files To Create
| File | Purpose |
|------|---------|
| `index.html` | Single HTML page containing ALL sections |
| `style.css` | All styling, animations, theme |
| `script.js` | All interactivity, puzzle logic, Three.js scene, game logic |

## File That Already Exists (DO NOT modify or delete)
| File | Purpose |
|------|---------|
| `ChatGPT Image Feb 14, 2026, 12_06_16 PM.png` | The puzzle image (anime couple selfie with dog, hearts background, ~1024x1024) |

---

## CDN Dependencies (load in `<head>` or before `</body>`)
```html
<!-- Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">

<!-- Three.js (for Gift 1 only) -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
```

No other libraries. Everything else is vanilla.

---

## Visual Theme (applies to ENTIRE site)

### Colors
- Primary background: `#ffe6f0` (soft pink)
- Secondary: `#ffb6c1` (light pink)
- Accent: `#ff69b4` (hot pink)
- Light purple: `#e8d5f5`
- Text: `#4a2040` (dark plum)
- White: `#ffffff`

### Fonts
- Headings/romantic text: `'Great Vibes', cursive` (script font)
- Body/buttons: `'Poppins', sans-serif`

### General Aesthetic
- Rounded corners everywhere (buttons: 50px, cards: 16px)
- Soft box-shadows
- Background: subtle gradient from soft pink to light purple
- Floating heart particles constantly drifting upward in the background (15-20 heart emojis with CSS animation, random horizontal positions, random durations 5-12s, looping)
- Everything feels soft, cute, romantic

---

## Site Flow (4 stages, in strict order)

The site is a single page with multiple full-screen sections. Only one section is visible at a time. Transitions are smooth opacity fades (0.8s). Each `.page` section uses `position: fixed; inset: 0;` with `opacity: 0; pointer-events: none;` when inactive and `opacity: 1; pointer-events: all;` when active.

```
[Section 1: Valentine Question]
        |
    (user clicks YES)
        |
        v
[Section 2: Sliding Puzzle]
        |
    (puzzle solved)
        |
        v
[Section 3: Three Gifts]
    /       |       \
  Gift 1  Gift 2  Gift 3
  (tulip) (letter) (inventory)
```

---

## SECTION 1: "Will You Be My Valentine?"

### Layout
- Full screen, vertically + horizontally centered, flex column
- At top: a **GIF box** (250x250px, rounded corners, pink border) containing a Bubu Dudu GIF
- Below GIF: heading text `"Will you be my Valentine?"` in Great Vibes font, large (~3rem)
- Below heading: two buttons side by side — **YES** (green-tinted pill button) and **NO** (red-tinted pill button)

### Behavior: NO Button
- On `mouseenter` (desktop) AND `touchstart` (mobile): the NO button teleports to a random position on the viewport
  - Use `position: fixed`, set `left` and `top` to random values within viewport bounds (with 60px margin from edges)
  - Also increment a counter `noAttempts`
- Each time NO is dodged, TWO things happen:
  1. The GIF in the GIF box changes to the next one in this progression array (cap at last index):
  2. The YES button grows: `transform: scale(1 + noAttempts * 0.08)` (max scale 2.0)

### GIF Progression Array (Tenor direct media URLs)
These are the GIF URLs to use in order. Index 0 is the initial state shown on page load.

```javascript
const GIF_PROGRESSION = [
  'https://media1.tenor.com/m/1XuHllkjoM4AAAAC/hug-bubu.gif',           // 0: cute hugging
  'https://media1.tenor.com/m/P-VyTymrVJgAAAAC/bubu-dudu.gif',           // 1: loving
  'https://media1.tenor.com/m/n13EAU1jklAAAAAC/dudu-shocked.gif',        // 2: shocked/surprised
  'https://media1.tenor.com/m/TPoDvi7IeQ0AAAAC/bubu-sad-bubu-dudu.gif',  // 3: sad
  'https://media1.tenor.com/m/3OJLuggNiuUAAAAC/bubu-dudu-crying.gif',    // 4: crying
  'https://media1.tenor.com/m/fePwPo10y3kAAAAC/bubu-throwing-dudu-bubu-angry.gif', // 5: angry throwing
  'https://media1.tenor.com/m/nsOc6bwbdO0AAAAC/bubu-angry.gif',          // 6: very angry
  'https://media1.tenor.com/m/EgI1X4MQftEAAAAC/forgive-me-bubu-bubu-angry.gif',   // 7: pleading
];
```

**IMPORTANT**: These Tenor URLs may break over time. If any don't load, search Tenor for "bubu dudu" + the emotion keyword and replace with a working direct media URL. The format is `https://media1.tenor.com/m/[ID]/[slug].gif`.

### Behavior: YES Button
- On click: fade out Section 1, fade in Section 2
- Also trigger YouTube music playback via postMessage (fallback for autoplay): `iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*')`

---

## SECTION 2: 3x3 Sliding Puzzle

### Layout
- Full screen, centered, flex column
- Heading: `"Solve Our Puzzle"` in Great Vibes
- Move counter: `"Moves: 0"` text
- Puzzle grid: square container, `min(80vw, 450px)` wide, CSS Grid `grid-template-columns: repeat(3, 1fr)`, `gap: 2px`, pink background showing through gaps
- Below grid (hidden until solved): congratulations message + "See Your Gifts" button

### How the Puzzle Works
This is a standard 8-puzzle (3x3 grid, 8 tiles + 1 empty space).

**Image splitting approach (use CSS, no canvas):**
Each tile is a `<div>` with:
- `background-image: url("ChatGPT Image Feb 14, 2026, 12_06_16 PM.png")`
- `background-size: [gridWidth]px [gridHeight]px` (300% of tile size)
- `background-position: -[col * tileWidth]px -[row * tileHeight]px`
- This makes each tile show only its portion of the full image

**State representation:**
Array of 9 values `[0,1,2,3,4,5,6,7,8]` where value = which tile is in that position, and `8` = empty space. Index 0 = top-left, index 8 = bottom-right. The solved state is `[0,1,2,3,4,5,6,7,8]`.

**Tile-to-image mapping:**
Tile value `n` shows the image region at row `Math.floor(n/3)`, col `n % 3`.

**Shuffling (MUST be solvable):**
1. Start with `[0,1,2,3,4,5,6,7,8]`
2. Fisher-Yates shuffle the array
3. Count inversions: for every pair `(i, j)` where `i < j`, count if `arr[i] > arr[j]` (exclude the empty tile value `8` from counting)
4. If inversion count is **odd**, the puzzle is unsolvable — reshuffle
5. If inversion count is **even**, it's solvable — use it
6. Also make sure the shuffle isn't already solved (all in order)

**Click handling:**
1. User clicks a tile at position `clickedPos`
2. Find position of empty space (`emptyPos`)
3. Check adjacency: `Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1` (Manhattan distance must equal 1)
4. If adjacent: swap the two values in the state array, increment move counter, re-render grid
5. After each move, check if solved: `tiles.every((val, idx) => val === idx)`

**On solved:**
1. Show all 9 tiles (including the previously empty slot, now showing the bottom-right piece)
2. Show congratulations message with a Bubu Dudu celebration GIF
3. After 2-3 seconds, auto-transition to Section 3 (or let user click "See Your Gifts")

---

## SECTION 3: Three Gifts

### Layout
- Full screen, centered
- Heading: `"Your Valentine's Gifts"` in Great Vibes
- Three gift boxes in a row (flexbox, centered, gap: 2rem)
- Each gift box: ~200px wide card, white background, rounded corners, hover scale effect, contains:
  - A gift emoji `🎁` (large, ~4rem)
  - A small Bubu Dudu GIF sticker as decoration
  - Label: "Gift 1", "Gift 2", "Gift 3"

### Gift Click Behavior
Clicking a gift hides the gift selection container and shows that gift's full-screen sub-view. Each sub-view has a **"Back to Gifts"** button (top-left, fixed position) that returns to the gift selection.

---

### GIFT 1: Infinite Tulip Field (Three.js)

**What it looks like:** A 3D scene the user can look around in. Green grass field stretching to the horizon in all directions, covered in colorful tulips, with a blue sky overhead.

**Three.js setup:**
```
Scene:
  - background color: 0x87ceeb (sky blue)
  - fog: THREE.FogExp2(0x87ceeb, 0.015) — makes distant objects fade into sky, creating "infinite" illusion

Camera:
  - PerspectiveCamera(60, aspect, 0.1, 1000)
  - position: (0, 3, 10) — slightly above ground, looking forward

Controls:
  - THREE.OrbitControls
  - enableDamping: true
  - maxPolarAngle: Math.PI / 2.1 — prevents looking underground

Renderer:
  - WebGLRenderer with antialias
  - fills the #tulip-canvas-container div

Ground:
  - PlaneGeometry(200, 200)
  - MeshLambertMaterial color 0x4a8c3f (grass green)
  - rotated -90deg on X axis (flat on ground)

Lighting:
  - AmbientLight(0xffffff, 0.6)
  - DirectionalLight(0xffffff, 0.8) at position (10, 20, 10)

Tulips (500 of them):
  For each tulip:
  - Random X position: (Math.random() - 0.5) * 180
  - Random Z position: (Math.random() - 0.5) * 180
  - Random height: 0.8 + Math.random() * 0.6
  - Random color from: [0xff0000, 0xff69b4, 0xffff00, 0xff4500, 0xffffff, 0xff1493]
  - Stem: CylinderGeometry(0.03, 0.03, height, 4), MeshLambertMaterial color 0x228b22, position (x, height/2, z)
  - Flower head: SphereGeometry(0.15, 6, 6), MeshLambertMaterial with chosen color, position (x, height+0.1, z)

Animation loop:
  - requestAnimationFrame
  - controls.update()
  - renderer.render(scene, camera)

Resize handler:
  - update camera aspect ratio and renderer size on window resize
```

**Performance note:** 500 individual meshes (1000 objects total) should work fine on modern devices. If it's slow, use `THREE.InstancedMesh` to batch all stems into one draw call and all flower heads into another.

**Container:** `#tulip-canvas-container` should be `width: 100%; height: 100vh;` and the renderer canvas fills it.

---

### GIFT 2: Love Letter

**What it looks like:** An envelope that the user clicks to open, then a letter unfolds on a parchment background.

**Envelope animation:**
1. Show a centered envelope graphic (CSS-drawn or emoji-based)
   - Envelope body: rectangle, warm beige (#f5e6c8), border
   - Envelope flap: triangle/trapezoid on top, `transform-origin: top center`
   - A small heart seal in the center
2. On click: add `.open` class
   - Flap rotates: `transform: rotateX(180deg)` with `transition: transform 1s ease`
3. After 1s delay: envelope fades out, letter content fades in

**Letter content styling:**
- Container: max-width 700px, centered, padding 3rem
- Background: `linear-gradient(#f5e6c8, #e8d5a3)` (parchment look)
- Inner shadow: `box-shadow: inset 0 0 40px rgba(139,90,43,0.15)`
- Border: subtle darker edge or dashed border
- Font: `'Great Vibes', cursive` for the heading, a readable serif or the same for body (if legible at smaller sizes; otherwise use Poppins at smaller weight)
- Line-height: 1.8-2.0 for readability
- Fade-in animation: `@keyframes fadeInUp { from { opacity:0; transform:translateY(30px) } to { opacity:1; transform:translateY(0) } }`

**The letter text (EXACT, do not modify):**

```
My Fairest Love,

If ever there were a truth writ in the stars, it is this — that my heart was fashioned to find its home in thee.

We have known both tempest and calm, both shadow and golden dawn. Aye, our path hath not been without its trials, yet never — not for a single breath — hath my love for thee faltered. Storms may rise and winds may rage, yet my devotion standeth firm as stone against the tide.

Know this, my love: I have resolved within my soul that thou art the one whom I shall cherish above all others. And I am not a man who wavers in his choosing. When I set my heart upon a truth, I bind myself to it wholly. And choosing thee — sweet, radiant thee — is the wisest and most blessed decision mine life hath ever known.

Thou art the light that guideth me through darkest hours.
The warmth that softeneth my weary spirit.
The joy that setteth my very soul aflame.

I love thee not only in thy brightest hours, when laughter adorneth thy lips, but also in thy quiet moments, in thy doubts, in thy storms. I love thee entire — fiercely, faithfully, without condition.

So hear me now: until my final breath doth leave my mortal body, I shall cherish thee. I shall stand beside thee in fortune and in hardship. I shall guard thy heart as sacred treasure. I shall choose thee — again and again — though the world itself should turn.

For my heart, once given, is given eternal.

And it is thine.

Forever bound to thee,
Thy devoted love.
```

---

### GIFT 3: Inventory Game

**What it looks like:** Items appear one at a time in the center. User clicks "Take it" and the item slides down to an inventory bar at the bottom. After the third take, chaos ensues.

**Inventory bar:**
- `position: fixed; bottom: 0; left: 0; width: 100%; height: 60px;`
- Flexbox row, centered, gap
- Semi-transparent white background, top border in pink
- Items slide in with animation when added

**Step-by-step flow:**

**Step 1:**
- Center of screen: 🌹 emoji (large, ~4rem) with bounce-in animation
- Text below: (none, just the rose)
- Button: `"Take it"` (pill button, pink)
- On click: rose slides down to inventory bar, then show Step 2

**Step 2:**
- Center: 🧸 emoji (large, ~4rem) with bounce-in
- Text: `"This one's for you too!"`
- Button: `"Take it!"`
- On click: teddy slides to inventory bar, then show Step 3

**Step 3:**
- Center: 🌹🌹 two rose emojis
- Text: `"You deserve more! Take it!"`
- Button: `"Take it!"`
- On click: TRIGGER THE FINALE

**The Finale sequence (timed):**

```
0ms      — Screen starts shaking (CSS animation on <body>)
           @keyframes shake {
             0%, 100% { transform: translateX(0) }
             25% { transform: translateX(-10px) }
             75% { transform: translateX(10px) }
           }
           Duration: 500ms

0-4000ms — Emoji rain begins: create 80+ emoji elements
           - Each is a <span> with position:fixed, random emoji from ['🌹','🧸','💕','❤️','💐']
           - Random left position (0-100vw)
           - Random font-size (1.5-3.5rem)
           - CSS animation: fall from top:-50px to translateY(100vh) over 2-5s (random duration)
           - Stagger creation: one every 50ms
           - Remove each element after its animation ends (animationend event)

4000ms   — Begin fade to black:
           Create a full-screen overlay div (position:fixed, inset:0, z-index:999)
           - background: black, opacity: 0
           - transition: opacity 3s
           - After a frame, set opacity to 1 (triggers 3s fade)

7000ms   — Message appears on the black screen:
           Inside the overlay, centered text:
           - "too much love to handle?" in Great Vibes font, ~3rem, white
           - Hearts below: "💕💕💕"
           - The text itself fades in with transition: opacity 2s (delayed 2s after overlay appears)
```

---

## BACKGROUND MUSIC

**Implementation:**
- Hidden YouTube iframe in the HTML body:
```html
<iframe id="yt-music"
  src="https://www.youtube.com/embed/wPV8eGbbcIA?autoplay=1&loop=1&playlist=wPV8eGbbcIA&controls=0&showinfo=0&autohide=1&enablejsapi=1"
  allow="autoplay"
  style="position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;">
</iframe>
```
- On first user click anywhere (YES button, NO button dodge), also send a postMessage to the iframe to force playback: `document.getElementById('yt-music').contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*')`
- This is a fallback since browsers block autoplay audio without user gesture

**Mute toggle button:**
- Fixed position, top-right corner (top: 20px, right: 20px)
- Small circular button, z-index above everything (z-index: 10000)
- Shows 🔊 when playing, 🔇 when muted
- On click: toggle mute via postMessage `"mute"` / `"unMute"` commands to the YouTube iframe

---

## BACKGROUND FLOATING HEARTS

**On page load**, create 15-20 `<span>` elements appended to a `#bg-particles` container (position: fixed, inset: 0, pointer-events: none, z-index: 0, overflow: hidden):

Each heart:
- Content: random from `['❤️', '💕', '💗', '💖']`
- `position: absolute`
- `left`: random 0-100%
- `bottom: -50px` (start below viewport)
- `font-size`: random 0.8-2rem
- `opacity`: random 0.3-0.7
- CSS animation: float upward from `translateY(0)` to `translateY(-110vh)` over random 6-15s, infinite loop, linear
- Random `animation-delay`: 0 to -15s (negative so they start at different positions)

```css
@keyframes float-heart {
  0% { transform: translateY(0) rotate(0deg); opacity: 0.6; }
  100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
}
```

---

## HTML STRUCTURE (skeleton)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Happy Valentine's Day</title>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- Background hearts -->
  <div id="bg-particles"></div>

  <!-- Music toggle -->
  <button id="music-toggle">🔊</button>

  <!-- Hidden YouTube music -->
  <iframe id="yt-music" ...></iframe>

  <!-- SECTION 1: Valentine Question -->
  <section id="section-valentine" class="page active">
    <div class="valentine-content">
      <div id="gif-box">
        <img id="bubu-gif" alt="Bubu & Dudu">
      </div>
      <h1>Will you be my Valentine?</h1>
      <div class="button-row">
        <button id="btn-yes">YES! ❤️</button>
        <button id="btn-no">No</button>
      </div>
    </div>
  </section>

  <!-- SECTION 2: Sliding Puzzle -->
  <section id="section-puzzle" class="page">
    <h2>Solve Our Puzzle 💕</h2>
    <p id="move-counter">Moves: 0</p>
    <div id="puzzle-grid">
      <!-- 9 tile divs generated by JS -->
    </div>
    <div id="puzzle-complete" class="hidden">
      <!-- congratulations + "See Your Gifts" button -->
    </div>
  </section>

  <!-- SECTION 3: Gifts -->
  <section id="section-gifts" class="page">
    <h2>Your Valentine's Gifts 🎁</h2>

    <!-- Gift selection (3 boxes) -->
    <div id="gifts-container">
      <div class="gift-box" data-gift="1">🎁<br>Gift 1</div>
      <div class="gift-box" data-gift="2">🎁<br>Gift 2</div>
      <div class="gift-box" data-gift="3">🎁<br>Gift 3</div>
    </div>

    <!-- Gift 1 sub-view: Tulip Field -->
    <div id="gift1-view" class="gift-view hidden">
      <button class="btn-back">← Back to Gifts</button>
      <div id="tulip-canvas-container"></div>
    </div>

    <!-- Gift 2 sub-view: Love Letter -->
    <div id="gift2-view" class="gift-view hidden">
      <button class="btn-back">← Back to Gifts</button>
      <div id="envelope">...</div>
      <div id="letter-content" class="hidden">...</div>
    </div>

    <!-- Gift 3 sub-view: Inventory Game -->
    <div id="gift3-view" class="gift-view hidden">
      <button class="btn-back">← Back to Gifts</button>
      <div id="game-stage"></div>
      <div id="inventory-bar"></div>
    </div>
  </section>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="script.js"></script>
</body>
</html>
```

---

## KEY ALGORITHMS (copy-paste ready pseudocode)

### Puzzle Solvability Check
```javascript
function isSolvable(tiles) {
  // tiles = array of 9 values [0-8], where 8 = empty
  const filtered = tiles.filter(t => t !== 8);
  let inversions = 0;
  for (let i = 0; i < filtered.length; i++) {
    for (let j = i + 1; j < filtered.length; j++) {
      if (filtered[i] > filtered[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
}
```

### Fisher-Yates Shuffle (retry until solvable and not already solved)
```javascript
function shuffleSolvable() {
  let arr;
  do {
    arr = [0,1,2,3,4,5,6,7,8];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (!isSolvable(arr) || arr.every((v, i) => v === i));
  return arr;
}
```

### NO Button Dodge
```javascript
function dodgeNoButton(btn) {
  const margin = 60;
  const maxX = window.innerWidth - btn.offsetWidth - margin;
  const maxY = window.innerHeight - btn.offsetHeight - margin;
  btn.style.position = 'fixed';
  btn.style.left = (margin + Math.random() * maxX) + 'px';
  btn.style.top = (margin + Math.random() * maxY) + 'px';
}
```

---

## POTENTIAL ISSUES & HOW TO HANDLE THEM

| Issue | Solution |
|-------|----------|
| Tenor GIF URLs break over time | Download GIFs locally as fallback, or replace URLs by searching tenor.com/search/bubu-dudu-gifs |
| YouTube autoplay blocked by browser | On first user click (YES/NO), send `playVideo` postMessage to iframe. Music may not start until user interacts — this is acceptable. |
| Image filename has spaces | In CSS use `url("ChatGPT%20Image%20Feb%2014,%202026,%2012_06_16%20PM.png")`. In JS, use the raw string in `new Image().src` — it handles spaces fine. |
| Three.js slow on old phones | 500 tulips with simple geometry should be fine. If needed, reduce to 200 or use InstancedMesh. |
| Mobile touch for NO button | Listen to BOTH `mouseenter` and `touchstart` events on the NO button. |
| Puzzle might shuffle to already-solved | The shuffle loop explicitly checks and retries. |

---

## VERIFICATION CHECKLIST
1. Open `index.html` in a browser
2. See Section 1: GIF shows cute Bubu Dudu, buttons visible, hearts floating
3. Hover/tap NO: button dodges, GIF changes, YES grows — test 7+ times through all GIFs
4. Click YES: smooth fade to puzzle section
5. Puzzle shows shuffled image tiles with one empty space, move counter at 0
6. Click tiles adjacent to empty space — they swap. Non-adjacent tiles do nothing.
7. Solve the puzzle — congratulations appears, transitions to gifts
8. See 3 gift boxes. Click Gift 1: 3D tulip field loads, can look around with mouse drag
9. Back to gifts. Click Gift 2: envelope appears, click it, letter unfolds on parchment
10. Back to gifts. Click Gift 3: rose appears → take it → teddy appears → take it → two roses → take them → screen shakes, emoji rain, fade to black, "too much love to handle?" message
11. Music toggle works (mute/unmute)
12. Deploy folder to Netlify — all assets load correctly
