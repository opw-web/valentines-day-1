// ============================================================
// VALENTINE'S DAY WEBSITE — script.js
// ============================================================

(function () {
  'use strict';

  // ===== GIF PROGRESSION =====
  const GIF_PROGRESSION = [
    'https://media1.tenor.com/m/1XuHllkjoM4AAAAC/hug-bubu.gif',
    'https://media1.tenor.com/m/P-VyTymrVJgAAAAC/bubu-dudu.gif',
    'https://media1.tenor.com/m/n13EAU1jklAAAAAC/dudu-shocked.gif',
    'https://media1.tenor.com/m/TPoDvi7IeQ0AAAAC/bubu-sad-bubu-dudu.gif',
    'https://media1.tenor.com/m/3OJLuggNiuUAAAAC/bubu-dudu-crying.gif',
    'https://media1.tenor.com/m/fePwPo10y3kAAAAC/bubu-throwing-dudu-bubu-angry.gif',
    'https://media1.tenor.com/m/nsOc6bwbdO0AAAAC/bubu-angry.gif',
    'https://media1.tenor.com/m/EgI1X4MQftEAAAAC/forgive-me-bubu-bubu-angry.gif',
  ];

  const PUZZLE_IMAGE = 'ChatGPT Image Feb 14, 2026, 12_06_16 PM.png';

  // ===== STATE =====
  let noAttempts = 0;
  let musicMuted = false;
  let ytIframe = null;
  let puzzleTiles = [];
  let moveCount = 0;
  let puzzleSolved = false;
  let tulipSceneInitialized = false;
  let gameStep = 0;

  // ===== DOM REFS =====
  const bubuGif = document.getElementById('bubu-gif');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const musicToggle = document.getElementById('music-toggle');
  const puzzleGrid = document.getElementById('puzzle-grid');
  const moveCounter = document.getElementById('move-counter');
  const puzzleComplete = document.getElementById('puzzle-complete');
  const btnSeeGifts = document.getElementById('btn-see-gifts');
  const giftsContainer = document.getElementById('gifts-container');
  const gameStage = document.getElementById('game-stage');
  const inventoryBar = document.getElementById('inventory-bar');

  // ===== INIT =====
  bubuGif.src = GIF_PROGRESSION[0];
  createFloatingHearts();

  // ===== FLOATING HEARTS =====
  function createFloatingHearts() {
    const container = document.getElementById('bg-particles');
    const hearts = ['❤️', '💕', '💗', '💖'];
    for (let i = 0; i < 18; i++) {
      const span = document.createElement('span');
      span.className = 'floating-heart';
      span.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      span.style.left = Math.random() * 100 + '%';
      span.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
      span.style.opacity = 0.3 + Math.random() * 0.4;
      const dur = 6 + Math.random() * 9;
      span.style.animationDuration = dur + 's';
      span.style.animationDelay = -(Math.random() * 15) + 's';
      container.appendChild(span);
    }
  }

  // ===== PAGE TRANSITIONS =====
  function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  // ===== MUSIC (plain YouTube iframe, created on user click) =====
  function startMusic() {
    if (ytIframe) return; // already started
    ytIframe = document.createElement('iframe');
    ytIframe.id = 'yt-music';
    ytIframe.src = 'https://www.youtube.com/embed/wPV8eGbbcIA?autoplay=1&loop=1&playlist=wPV8eGbbcIA&controls=0&showinfo=0&enablejsapi=1';
    ytIframe.allow = 'autoplay';
    ytIframe.style.cssText = 'position:fixed;width:1px;height:1px;border:0;opacity:0;pointer-events:none;';
    document.body.appendChild(ytIframe);
  }

  function sendYTCommand(func) {
    if (!ytIframe) return;
    try {
      ytIframe.contentWindow.postMessage(JSON.stringify({
        event: 'command', func: func, args: []
      }), '*');
    } catch (e) { /* ignore */ }
  }

  musicToggle.addEventListener('click', () => {
    musicMuted = !musicMuted;
    sendYTCommand(musicMuted ? 'mute' : 'unMute');
    musicToggle.textContent = musicMuted ? '🔇' : '🔊';
  });

  // ===== SECTION 0: SPLASH ENTRY =====
  const btnEnter = document.getElementById('btn-enter');
  btnEnter.addEventListener('click', () => {
    // This click is the user gesture that unlocks audio autoplay
    startMusic();
    showPage('section-valentine');
  });

  // ===== SECTION 1: NO BUTTON DODGE =====
  function dodgeNoButton() {
    const margin = 60;
    const maxX = window.innerWidth - btnNo.offsetWidth - margin;
    const maxY = window.innerHeight - btnNo.offsetHeight - margin;
    btnNo.style.position = 'fixed';
    btnNo.style.left = (margin + Math.random() * Math.max(maxX, 0)) + 'px';
    btnNo.style.top = (margin + Math.random() * Math.max(maxY, 0)) + 'px';
    btnNo.style.zIndex = '100';

    noAttempts++;

    // Update GIF
    const gifIndex = Math.min(noAttempts, GIF_PROGRESSION.length - 1);
    bubuGif.src = GIF_PROGRESSION[gifIndex];

    // Grow YES button
    const scale = Math.min(1 + noAttempts * 0.08, 2.0);
    btnYes.style.transform = `scale(${scale})`;
  }

  btnNo.addEventListener('mouseenter', dodgeNoButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    dodgeNoButton();
  });

  // ===== SECTION 1: YES BUTTON =====
  btnYes.addEventListener('click', () => {
    showPage('section-puzzle');
    initPuzzle();
  });

  // ===== SECTION 2: PUZZLE =====
  function isSolvable(tiles) {
    const filtered = tiles.filter(t => t !== 8);
    let inversions = 0;
    for (let i = 0; i < filtered.length; i++) {
      for (let j = i + 1; j < filtered.length; j++) {
        if (filtered[i] > filtered[j]) inversions++;
      }
    }
    return inversions % 2 === 0;
  }

  function shuffleSolvable() {
    let arr;
    do {
      arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    } while (!isSolvable(arr) || arr.every((v, i) => v === i));
    return arr;
  }

  function initPuzzle() {
    if (puzzleSolved) return;
    puzzleTiles = shuffleSolvable();
    moveCount = 0;
    moveCounter.textContent = 'Moves: 0';
    renderPuzzle();
  }

  function renderPuzzle() {
    puzzleGrid.innerHTML = '';
    const gridSize = puzzleGrid.offsetWidth || 450;
    const tileSize = (gridSize - 6) / 3; // account for 3px gaps

    puzzleTiles.forEach((val, pos) => {
      const tile = document.createElement('div');
      tile.className = 'puzzle-tile';

      if (val === 8 && !puzzleSolved) {
        tile.classList.add('empty-tile');
      } else {
        const col = val % 3;
        const row = Math.floor(val / 3);
        tile.style.backgroundImage = `url("${PUZZLE_IMAGE}")`;
        tile.style.backgroundSize = `${gridSize}px ${gridSize}px`;
        tile.style.backgroundPosition = `-${col * tileSize}px -${row * tileSize}px`;
      }

      tile.addEventListener('click', () => handleTileClick(pos));
      puzzleGrid.appendChild(tile);
    });
  }

  function handleTileClick(clickedPos) {
    if (puzzleSolved) return;

    const emptyPos = puzzleTiles.indexOf(8);
    const clickedRow = Math.floor(clickedPos / 3);
    const clickedCol = clickedPos % 3;
    const emptyRow = Math.floor(emptyPos / 3);
    const emptyCol = emptyPos % 3;

    const manhattan = Math.abs(clickedRow - emptyRow) + Math.abs(clickedCol - emptyCol);
    if (manhattan !== 1) return;

    // Swap
    [puzzleTiles[clickedPos], puzzleTiles[emptyPos]] = [puzzleTiles[emptyPos], puzzleTiles[clickedPos]];
    moveCount++;
    moveCounter.textContent = `Moves: ${moveCount}`;
    renderPuzzle();

    // Check solved
    if (puzzleTiles.every((v, i) => v === i)) {
      puzzleSolved = true;
      renderPuzzle(); // show all tiles including bottom-right
      puzzleComplete.classList.remove('hidden');
    }
  }

  btnSeeGifts.addEventListener('click', () => {
    showPage('section-gifts');
  });

  // ===== SECTION 3: GIFTS =====
  document.querySelectorAll('.gift-box').forEach(box => {
    box.addEventListener('click', () => {
      const giftNum = box.getAttribute('data-gift');
      giftsContainer.classList.add('hidden');
      document.querySelector('#section-gifts h2').classList.add('hidden');

      if (giftNum === '1') {
        document.getElementById('gift1-view').classList.remove('hidden');
        if (!tulipSceneInitialized) {
          tulipSceneInitialized = true;
          initTulipField();
        }
      } else if (giftNum === '2') {
        document.getElementById('gift2-view').classList.remove('hidden');
      } else if (giftNum === '3') {
        document.getElementById('gift3-view').classList.remove('hidden');
        inventoryBar.classList.remove('hidden');
        startInventoryGame();
      }
    });
  });

  // Back buttons
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gift-view').forEach(v => v.classList.add('hidden'));
      giftsContainer.classList.remove('hidden');
      document.querySelector('#section-gifts h2').classList.remove('hidden');
      inventoryBar.innerHTML = '';
      gameStep = 0;
    });
  });

  // ===== GIFT 1: TULIP FIELD (Three.js) =====
  function initTulipField() {
    const container = document.getElementById('tulip-canvas-container');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7ec8e3);
    scene.fog = new THREE.FogExp2(0x7ec8e3, 0.012);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 2.5, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minDistance = 2;
    controls.maxDistance = 40;

    // Lighting
    scene.add(new THREE.AmbientLight(0xfff5e6, 0.5));
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.9);
    sunLight.position.set(15, 30, 10);
    sunLight.castShadow = true;
    scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0xffe0f0, 0.3);
    fillLight.position.set(-10, 10, -10);
    scene.add(fillLight);

    // Ground with vertex color variation
    const groundGeo = new THREE.PlaneGeometry(200, 200, 80, 80);
    const groundColors = [];
    for (let i = 0; i < groundGeo.attributes.position.count; i++) {
      const shade = 0.28 + Math.random() * 0.18;
      groundColors.push(shade * 0.6, shade * 1.0, shade * 0.35);
    }
    groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(groundColors, 3));
    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // --- GRASS (InstancedMesh for performance) ---
    const grassBladeGeo = new THREE.ConeGeometry(0.015, 0.35, 4);
    grassBladeGeo.translate(0, 0.175, 0);
    const grassMat = new THREE.MeshLambertMaterial({ color: 0x3a7d2c });
    const grassCount = 3000;
    const grassMesh = new THREE.InstancedMesh(grassBladeGeo, grassMat, grassCount);
    const grassDummy = new THREE.Object3D();
    for (let i = 0; i < grassCount; i++) {
      const gx = (Math.random() - 0.5) * 140;
      const gz = (Math.random() - 0.5) * 140;
      grassDummy.position.set(gx, 0, gz);
      grassDummy.rotation.set(
        (Math.random() - 0.5) * 0.4,
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 0.4
      );
      const s = 0.6 + Math.random() * 1.0;
      grassDummy.scale.set(s, 0.5 + Math.random() * 1.2, s);
      grassDummy.updateMatrix();
      grassMesh.setMatrixAt(i, grassDummy.matrix);
      // Vary grass color per instance
      const g = 0.3 + Math.random() * 0.25;
      grassMesh.setColorAt(i, new THREE.Color(g * 0.5, g, g * 0.3));
    }
    grassMesh.instanceColor.needsUpdate = true;
    scene.add(grassMesh);

    // --- TULIP BUILDER ---
    function createTulipCupGeometry() {
      // Lathe a tulip petal profile: narrow base, bulge out, narrow at top
      const pts = [];
      pts.push(new THREE.Vector2(0, 0));
      pts.push(new THREE.Vector2(0.06, 0.02));
      pts.push(new THREE.Vector2(0.12, 0.08));
      pts.push(new THREE.Vector2(0.15, 0.16));
      pts.push(new THREE.Vector2(0.14, 0.24));
      pts.push(new THREE.Vector2(0.11, 0.30));
      pts.push(new THREE.Vector2(0.07, 0.34));
      pts.push(new THREE.Vector2(0.04, 0.36));
      pts.push(new THREE.Vector2(0.0, 0.37));
      return new THREE.LatheGeometry(pts, 8);
    }

    const tulipCupGeo = createTulipCupGeometry();
    const tulipColors = [0xe8192c, 0xff69b4, 0xffd700, 0xff4500, 0xffffff, 0xff1493, 0xcc0066, 0xff8c00];

    function createTulip(x, z) {
      const group = new THREE.Group();
      const h = 0.9 + Math.random() * 0.7;
      const color = tulipColors[Math.floor(Math.random() * tulipColors.length)];

      // Stem — slightly curved via slight tilt
      const stemGeo = new THREE.CylinderGeometry(0.025, 0.035, h, 5);
      const stemMat = new THREE.MeshLambertMaterial({ color: 0x2d7a1e });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(0, h / 2, 0);
      stem.rotation.z = (Math.random() - 0.5) * 0.08;
      group.add(stem);

      // Flower cup
      const flowerMat = new THREE.MeshPhongMaterial({
        color: color,
        shininess: 30,
        specular: 0x442222
      });
      const cup = new THREE.Mesh(tulipCupGeo, flowerMat);
      cup.position.set(0, h - 0.02, 0);
      cup.scale.set(1, 1, 1);
      // Slight random tilt for natural look
      cup.rotation.x = (Math.random() - 0.5) * 0.15;
      cup.rotation.z = (Math.random() - 0.5) * 0.15;
      group.add(cup);

      // Inner pistil/stamen
      const pistilGeo = new THREE.CylinderGeometry(0.015, 0.01, 0.12, 4);
      const pistilMat = new THREE.MeshLambertMaterial({ color: 0xdaa520 });
      const pistil = new THREE.Mesh(pistilGeo, pistilMat);
      pistil.position.set(0, h + 0.18, 0);
      group.add(pistil);

      // Leaves (1-2 per tulip)
      const leafCount = 1 + Math.floor(Math.random() * 2);
      for (let l = 0; l < leafCount; l++) {
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.08, 0.2, 0.03, 0.5);
        leafShape.quadraticCurveTo(0, 0.55, -0.03, 0.5);
        leafShape.quadraticCurveTo(-0.08, 0.2, 0, 0);
        const leafGeo = new THREE.ShapeGeometry(leafShape);
        const leafMat = new THREE.MeshLambertMaterial({
          color: 0x2e8b20,
          side: THREE.DoubleSide
        });
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const angle = (l / leafCount) * Math.PI * 2 + Math.random() * 0.5;
        leaf.position.set(
          Math.cos(angle) * 0.05,
          0.05 + Math.random() * h * 0.3,
          Math.sin(angle) * 0.05
        );
        leaf.rotation.y = angle;
        leaf.rotation.x = -0.3 - Math.random() * 0.4;
        const leafScale = 0.6 + Math.random() * 0.5;
        leaf.scale.set(leafScale, leafScale * (0.8 + Math.random() * 0.4), 1);
        group.add(leaf);
      }

      group.position.set(x, 0, z);
      // Slight random Y rotation for variety
      group.rotation.y = Math.random() * Math.PI * 2;
      return group;
    }

    // Place 400 tulips
    for (let i = 0; i < 400; i++) {
      const x = (Math.random() - 0.5) * 160;
      const z = (Math.random() - 0.5) * 160;
      scene.add(createTulip(x, z));
    }

    // Gentle sway animation
    const tulipGroups = scene.children.filter(c => c.isGroup);
    const swayOffsets = tulipGroups.map(() => Math.random() * Math.PI * 2);

    function animate() {
      requestAnimationFrame(animate);
      const t = Date.now() * 0.001;
      // Subtle tulip sway
      for (let i = 0; i < tulipGroups.length; i++) {
        tulipGroups[i].rotation.z = Math.sin(t * 0.8 + swayOffsets[i]) * 0.02;
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  // ===== GIFT 2: LOVE LETTER =====
  const envelope = document.getElementById('envelope');
  const letterContent = document.getElementById('letter-content');

  envelope.addEventListener('click', () => {
    envelope.classList.add('open');
    setTimeout(() => {
      envelope.classList.add('hidden');
      letterContent.classList.remove('hidden');
    }, 1200);
  });

  // ===== GIFT 3: INVENTORY GAME =====
  function startInventoryGame() {
    gameStep = 1;
    inventoryBar.innerHTML = '';
    showGameStep();
  }

  function showGameStep() {
    gameStage.innerHTML = '';

    if (gameStep === 1) {
      gameStage.innerHTML = `
        <div class="game-item-emoji">🌹</div>
        <button class="btn-take" id="btn-take-1">Take it</button>
      `;
      document.getElementById('btn-take-1').addEventListener('click', () => {
        addToInventory('🌹');
        gameStep = 2;
        showGameStep();
      });

    } else if (gameStep === 2) {
      gameStage.innerHTML = `
        <div class="game-item-emoji">🧸</div>
        <p class="game-text">This one's for you too!</p>
        <button class="btn-take" id="btn-take-2">Take it!</button>
      `;
      document.getElementById('btn-take-2').addEventListener('click', () => {
        addToInventory('🧸');
        gameStep = 3;
        showGameStep();
      });

    } else if (gameStep === 3) {
      gameStage.innerHTML = `
        <div class="game-item-emoji">🌹🌹</div>
        <p class="game-text">You deserve more! Take it!</p>
        <button class="btn-take" id="btn-take-3">Take it!</button>
      `;
      document.getElementById('btn-take-3').addEventListener('click', () => {
        addToInventory('🌹🌹');
        triggerFinale();
      });
    }
  }

  function addToInventory(emoji) {
    const item = document.createElement('span');
    item.className = 'inventory-item';
    item.textContent = emoji;
    inventoryBar.appendChild(item);
  }

  // ===== FINALE =====
  function triggerFinale() {
    gameStage.innerHTML = '';

    // Screen shake
    document.body.classList.add('shaking');
    setTimeout(() => document.body.classList.remove('shaking'), 500);

    // Emoji rain
    const rainEmojis = ['🌹', '🧸', '💕', '❤️', '💐'];
    let spawned = 0;
    const rainInterval = setInterval(() => {
      if (spawned >= 80) { clearInterval(rainInterval); return; }
      const span = document.createElement('span');
      span.className = 'emoji-rain';
      span.textContent = rainEmojis[Math.floor(Math.random() * rainEmojis.length)];
      span.style.left = Math.random() * 100 + 'vw';
      span.style.fontSize = (1.5 + Math.random() * 2) + 'rem';
      const fallDur = 2 + Math.random() * 3;
      span.style.animationDuration = fallDur + 's';
      document.body.appendChild(span);
      span.addEventListener('animationend', () => span.remove());
      spawned++;
    }, 50);

    // Fade to black
    setTimeout(() => {
      const overlay = document.createElement('div');
      overlay.id = 'finale-overlay';

      const text = document.createElement('div');
      text.className = 'finale-text';
      text.textContent = 'too much love to handle?';

      const hearts = document.createElement('div');
      hearts.className = 'finale-hearts';
      hearts.textContent = '💕💕💕';

      overlay.appendChild(text);
      overlay.appendChild(hearts);
      document.body.appendChild(overlay);

      // Trigger fade
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.classList.add('visible');
        });
      });

      // Show text after overlay fades in
      setTimeout(() => {
        text.classList.add('show');
        hearts.classList.add('show');
      }, 3000);
    }, 4000);
  }

})();
