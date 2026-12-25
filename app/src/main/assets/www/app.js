/* CroCkY App Controller — UI, Save Progress, Hero Animations, Touch & Keyboard Controls */
(function () {
  'use strict';

  const STRINGS = {
    ar: {
      subtitle: 'مغامرة التمساح تحت الأرض • 15 مرحلة إبداعية',
      tapHero: 'اضغط على كروكي وشوف ردات فعله! 🐊',
      play: '▶ العب الآن',
      levels: '🗺 اختيار المرحلة (15)',
      back: '⬅ رجوع',
      levelsTitle: 'المراحل الـ 15',
      chomp: 'عض!',
      pauseTitle: 'إيقاف مؤقت',
      resume: '▶ كمّل لعب',
      restart: '↻ إعادة المرحلة',
      menu: '🏠 القائمة الرئيسية',
      winTitle: 'ممتاز يا بطل! 🎉',
      nextLevel: '⏭ المرحلة اللي بعدها',
      loseTitle: 'أوووبس! حاول تاني 😅',
      tryAgain: '↻ جرّب تاني',
      scoreLabel: 'النقاط',
      timeLabel: 'الوقت'
    },
    en: {
      subtitle: 'Underground Croc Adventure • 15 Creative Levels',
      tapHero: 'Tap CroCkY for funny reactions! 🐊',
      play: '▶ PLAY NOW',
      levels: '🗺 LEVEL SELECT (15)',
      back: '⬅ Back',
      levelsTitle: '15 Levels',
      chomp: 'CHOMP',
      pauseTitle: 'Paused',
      resume: '▶ Resume',
      restart: '↻ Restart Level',
      menu: '🏠 Main Menu',
      winTitle: 'AWESOME! 🎉',
      nextLevel: '⏭ Next Level',
      loseTitle: 'OOPS! Try Again 😅',
      tryAgain: '↻ Retry',
      scoreLabel: 'Score',
      timeLabel: 'Time'
    }
  };

  let lang = 'ar';
  let progress = {}; // { [levelId]: { cleared: true, ducks: 0..3, best: 0 } }
  try {
    lang = localStorage.getItem('crocky_lang') || 'ar';
    progress = JSON.parse(localStorage.getItem('crocky_progress') || '{}') || {};
  } catch (e) {
    progress = {};
  }

  function saveProgress() {
    try {
      localStorage.setItem('crocky_progress', JSON.stringify(progress));
    } catch (e) {}
  }

  const screens = {
    title: document.getElementById('screen-title'),
    levels: document.getElementById('screen-levels'),
    game: document.getElementById('screen-game')
  };

  let activeScreen = 'title';
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalStats = document.getElementById('modal-stats');
  const modalActions = document.getElementById('modal-actions');
  const modalCanvas = document.getElementById('modal-crocky-canvas');
  const modalCtx = modalCanvas.getContext('2d');
  const modalCroCkY = new window.CroCkYAnimator();
  let modalOpen = false;
  let modalForceState = 'celebrate';

  // Hero canvas animator (Title Screen)
  const heroCanvas = document.getElementById('hero-canvas');
  const heroCtx = heroCanvas.getContext('2d');
  const heroCroCkY = new window.CroCkYAnimator();
  heroCroCkY.onSound = (name) => {
    if (activeScreen !== 'title') return;
    if (name === 'sneeze') window.crockyAudio.playIdleSneeze();
    if (name === 'flySnap') window.crockyAudio.playIdleFlySnap();
  };

  let heroBubbles = Array.from({ length: 10 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 4 + Math.random() * 10,
    s: 0.04 + Math.random() * 0.08
  }));

  function resizeHeroCanvas() {
    const rect = heroCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(160, Math.floor(rect.width || 280));
    const h = Math.max(160, Math.floor(rect.height || 240));
    heroCanvas.width = Math.floor(w * dpr);
    heroCanvas.height = Math.floor(h * dpr);
    heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let uiLast = performance.now();
  function uiLoop(now) {
    const dt = Math.min((now - uiLast) / 1000, 0.05);
    uiLast = now;

    if (activeScreen === 'title') {
      const w = heroCanvas.clientWidth || 280;
      const h = heroCanvas.clientHeight || 240;
      if (heroCanvas.width === 0) resizeHeroCanvas();
      heroCtx.clearRect(0, 0, w, h);

      // Cute floating soap bubbles
      for (const bb of heroBubbles) {
        bb.y -= bb.s * dt;
        if (bb.y < -0.1) {
          bb.y = 1.1;
          bb.x = Math.random();
        }
        const bx = bb.x * w + Math.sin(now * 0.002 + bb.r) * 8;
        const by = bb.y * h;
        heroCtx.strokeStyle = 'rgba(200,245,255,0.45)';
        heroCtx.fillStyle = 'rgba(180,240,255,0.12)';
        heroCtx.lineWidth = 1.5;
        heroCtx.beginPath();
        heroCtx.arc(bx, by, bb.r, 0, Math.PI * 2);
        heroCtx.fill();
        heroCtx.stroke();
        heroCtx.fillStyle = 'rgba(255,255,255,0.65)';
        heroCtx.beginPath();
        heroCtx.arc(bx - bb.r * 0.3, by - bb.r * 0.3, bb.r * 0.22, 0, Math.PI * 2);
        heroCtx.fill();
      }

      // Cozy splash halo platform
      heroCtx.fillStyle = 'rgba(255, 224, 130, 0.16)';
      heroCtx.beginPath();
      heroCtx.ellipse(w / 2, h * 0.82, w * 0.34, 18, 0, 0, Math.PI * 2);
      heroCtx.fill();

      heroCroCkY.update(dt, true);
      heroCroCkY.draw(heroCtx, w / 2, h * 0.56, Math.min(w, h) * 0.72, { isHero: true });
    }

    if (modalOpen) {
      modalCroCkY.update(dt, true);
      modalCtx.clearRect(0, 0, modalCanvas.width, modalCanvas.height);
      modalCroCkY.draw(modalCtx, 120, 124, 155, { forceState: modalForceState });
    }

    requestAnimationFrame(uiLoop);
  }

  // Instantiate main game engine
  const gameCanvas = document.getElementById('game-canvas');
  const game = new window.CroCkYGame(gameCanvas, {
    onHUD: updateHUD,
    onWin: handleWin,
    onLose: handleLose
  });

  function showScreen(name) {
    activeScreen = name;
    Object.keys(screens).forEach((k) => {
      screens[k].classList.toggle('active', k === name);
    });
    closeModal();
    if (name === 'title') {
      game.setPaused(true);
      setTimeout(resizeHeroCanvas, 20);
    } else if (name === 'levels') {
      game.setPaused(true);
      renderLevelSelect();
    } else if (name === 'game') {
      setTimeout(() => game.resize(), 20);
    }
  }

  function applyLang() {
    const s = STRINGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('btn-lang').textContent = lang === 'ar' ? 'EN' : 'عربي';
    document.getElementById('txt-subtitle').textContent = s.subtitle;
    document.getElementById('txt-tap-hero').textContent = s.tapHero;
    document.getElementById('btn-play').textContent = s.play;
    document.getElementById('btn-levels').textContent = s.levels;
    document.getElementById('btn-back-title').textContent = s.back;
    document.getElementById('txt-levels-title').textContent = s.levelsTitle;
    document.getElementById('txt-chomp').textContent = s.chomp;
    if (activeScreen === 'levels') renderLevelSelect();
    if (game.level) {
      document.getElementById('hud-hint').textContent = lang === 'ar' ? game.level.hintAr : game.level.hintEn;
    }
  }

  function updateSoundBtn() {
    document.getElementById('btn-sound').textContent = window.crockyAudio.muted ? '🔇' : '🔊';
  }

  function renderLevelSelect() {
    const container = document.getElementById('levels-scroll');
    container.innerHTML = '';

    const biomeOrder = ['bayou', 'sewer', 'crystal', 'lava', 'temple'];
    let totalDucks = 0;

    biomeOrder.forEach((bId) => {
      const biome = window.CROCKY_BIOMES[bId];
      const list = window.CROCKY_LEVELS.filter((l) => l.biome === bId);

      const sec = document.createElement('div');
      sec.className = 'biome-section';

      const banner = document.createElement('div');
      banner.className = 'biome-banner';
      banner.style.borderColor = biome.accent;
      banner.innerHTML = `<span>${lang === 'ar' ? biome.nameAr : biome.nameEn}</span><span style="color:${biome.accent}">●</span>`;
      sec.appendChild(banner);

      const grid = document.createElement('div');
      grid.className = 'level-grid';

      list.forEach((lvl) => {
        const p = progress[lvl.id] || {};
        const dCount = p.ducks || 0;
        totalDucks += dCount;
        const card = document.createElement('button');
        card.className = 'level-card' + (p.cleared ? ' cleared' : '');
        const ducksHtml = '🦆'.repeat(dCount) + '<span style="opacity:0.25">🦆</span>'.repeat(Math.max(0, 3 - dCount));
        card.innerHTML = `
          <div class="level-num">${lvl.id}</div>
          <div class="level-name">${lang === 'ar' ? lvl.nameAr : lvl.nameEn}</div>
          <div class="level-ducks">${ducksHtml}</div>
        `;
        card.addEventListener('click', () => {
          window.crockyAudio.unlock();
          window.crockyAudio.playClick();
          startLevel(lvl.id - 1);
        });
        grid.appendChild(card);
      });

      sec.appendChild(grid);
      container.appendChild(sec);
    });

    document.getElementById('txt-total-ducks').textContent = `🦆 ${totalDucks}/45`;
  }

  function startLevel(index) {
    showScreen('game');
    game.loadLevel(index, false);
    const lvl = window.CROCKY_LEVELS[index];
    document.getElementById('hud-hint').textContent = lang === 'ar' ? lvl.hintAr : lvl.hintEn;
    document.getElementById('hud-level-badge').textContent = `L${lvl.id} / 15`;
  }

  function updateHUD(data) {
    const gemsEl = document.getElementById('hud-gems');
    gemsEl.textContent = `💎 ${data.gems}/${data.quota}`;
    gemsEl.classList.toggle('open', data.exitOpen);

    document.getElementById('hud-ducks').textContent = `🦆 ${data.ducks}/3`;
    const keyEl = document.getElementById('hud-key');
    keyEl.style.display = data.hasKey ? 'inline-flex' : 'none';

    const timeEl = document.getElementById('hud-time');
    timeEl.textContent = `⏱ ${data.timeLeft}`;
    timeEl.classList.toggle('urgent', data.timeLeft <= 15);

    document.getElementById('hud-lives').textContent = `❤ ${data.lives}`;
    document.getElementById('hud-score').textContent = `${data.score}`;
  }

  function openModal(title, state, statsHtml, buttons) {
    modalOpen = true;
    modalForceState = state;
    modalTitle.textContent = title;
    modalStats.innerHTML = statsHtml || '';
    modalActions.innerHTML = '';
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = b.primary ? 'btn-primary' : 'btn-secondary';
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        window.crockyAudio.unlock();
        window.crockyAudio.playClick();
        b.onClick();
      });
      modalActions.appendChild(btn);
    });
    modalOverlay.classList.add('active');
  }

  function closeModal() {
    modalOpen = false;
    modalOverlay.classList.remove('active');
  }

  function handleWin(res) {
    const lvl = window.CROCKY_LEVELS[res.levelIndex];
    const prev = progress[lvl.id] || { cleared: false, ducks: 0, best: 0 };
    progress[lvl.id] = {
      cleared: true,
      ducks: Math.max(prev.ducks, res.ducks),
      best: Math.max(prev.best, res.score)
    };
    saveProgress();

    const s = STRINGS[lang];
    const hasNext = res.levelIndex < window.CROCKY_LEVELS.length - 1;
    const btns = [];
    if (hasNext) {
      btns.push({
        label: s.nextLevel,
        primary: true,
        onClick: () => startLevel(res.levelIndex + 1)
      });
    }
    btns.push({
      label: s.restart,
      primary: !hasNext,
      onClick: () => startLevel(res.levelIndex)
    });
    btns.push({
      label: s.menu,
      primary: false,
      onClick: () => showScreen('levels')
    });

    const ducksStr = '🦆'.repeat(res.ducks) + '<span style="opacity:0.25">🦆</span>'.repeat(3 - res.ducks);
    openModal(
      s.winTitle,
      'celebrate',
      `<span>${ducksStr}</span><span>🏆 ${res.score}</span><span>⏱ ${res.timeLeft}s</span>`,
      btns
    );
  }

  function handleLose(res) {
    const s = STRINGS[lang];
    openModal(
      s.loseTitle,
      'stunned',
      `<span>🏆 ${res.score}</span>`,
      [
        { label: s.tryAgain, primary: true, onClick: () => startLevel(res.levelIndex) },
        { label: s.menu, primary: false, onClick: () => showScreen('levels') }
      ]
    );
  }

  function openPause() {
    if (activeScreen !== 'game' || game.gameState !== 'playing') return;
    game.setPaused(true);
    const s = STRINGS[lang];
    openModal(
      s.pauseTitle,
      'idle',
      `<span>L${game.level.id} • ${lang === 'ar' ? game.level.nameAr : game.level.nameEn}</span>`,
      [
        { label: s.resume, primary: true, onClick: () => { closeModal(); game.setPaused(false); } },
        { label: s.restart, primary: false, onClick: () => startLevel(game.levelIndex) },
        { label: s.menu, primary: false, onClick: () => showScreen('levels') }
      ]
    );
  }

  // ==================== BUTTON WIRING ====================
  document.getElementById('btn-lang').addEventListener('click', () => {
    window.crockyAudio.unlock();
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('crocky_lang', lang); } catch (e) {}
    applyLang();
    window.crockyAudio.playClick();
  });

  document.getElementById('btn-sound').addEventListener('click', () => {
    window.crockyAudio.toggleMute();
    updateSoundBtn();
  });

  document.getElementById('hero-stage').addEventListener('click', () => {
    window.crockyAudio.unlock();
    const fun = ['happy', 'chomp', 'panic', 'celebrate'];
    const pick = fun[Math.floor(Math.random() * fun.length)];
    heroCroCkY.setState(pick, 1.0);
    if (pick === 'chomp') window.crockyAudio.playChomp();
    else if (pick === 'happy' || pick === 'celebrate') window.crockyAudio.playDuck();
    else window.crockyAudio.playClick();
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    // Jump to first uncleared level or level 1
    let idx = 0;
    for (let i = 0; i < window.CROCKY_LEVELS.length; i++) {
      if (!progress[window.CROCKY_LEVELS[i].id]?.cleared) {
        idx = i;
        break;
      }
    }
    startLevel(idx);
  });

  document.getElementById('btn-levels').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    showScreen('levels');
  });

  document.getElementById('btn-back-title').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    showScreen('title');
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    startLevel(game.levelIndex);
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    openPause();
  });

  // ==================== D-PAD & CHOMP POINTER CONTROLS ====================
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dx = Number(btn.dataset.dx);
    const dy = Number(btn.dataset.dy);
    const press = (e) => {
      e.preventDefault();
      window.crockyAudio.unlock();
      btn.classList.add('active');
      game.setInputDir(dx, dy);
    };
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove('active');
      if (game.inputDir && game.inputDir.dx === dx && game.inputDir.dy === dy) {
        game.setInputDir(0, 0);
      }
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  const chompBtn = document.getElementById('btn-chomp');
  chompBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    window.crockyAudio.unlock();
    chompBtn.classList.add('active');
    game.setChompHeld(true);
  });
  const chompRelease = (e) => {
    e.preventDefault();
    chompBtn.classList.remove('active');
    game.setChompHeld(false);
  };
  chompBtn.addEventListener('pointerup', chompRelease);
  chompBtn.addEventListener('pointerleave', chompRelease);
  chompBtn.addEventListener('pointercancel', chompRelease);

  // Swipe gestures right on the game canvas!
  let swipeStart = null;
  gameCanvas.addEventListener('pointerdown', (e) => {
    window.crockyAudio.unlock();
    swipeStart = { x: e.clientX, y: e.clientY, triggered: false };
  });
  gameCanvas.addEventListener('pointermove', (e) => {
    if (!swipeStart || activeScreen !== 'game') return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 26) {
      let mx = 0, my = 0;
      if (Math.abs(dx) > Math.abs(dy)) mx = dx > 0 ? 1 : -1;
      else my = dy > 0 ? 1 : -1;
      game.setInputDir(mx, my);
      swipeStart.x = e.clientX;
      swipeStart.y = e.clientY;
      swipeStart.triggered = true;
    }
  });
  const swipeEnd = () => {
    if (swipeStart && swipeStart.triggered) {
      game.setInputDir(0, 0);
    }
    swipeStart = null;
  };
  gameCanvas.addEventListener('pointerup', swipeEnd);
  gameCanvas.addEventListener('pointercancel', swipeEnd);

  // ==================== KEYBOARD CONTROLS ====================
  const keyMap = {
    ArrowUp: [0, -1], KeyW: [0, -1],
    ArrowDown: [0, 1], KeyS: [0, 1],
    ArrowLeft: [-1, 0], KeyA: [-1, 0],
    ArrowRight: [1, 0], KeyD: [1, 0]
  };
  window.addEventListener('keydown', (e) => {
    if (activeScreen !== 'game') return;
    window.crockyAudio.unlock();
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      game.setChompHeld(true);
      return;
    }
    if (e.code === 'KeyR') {
      startLevel(game.levelIndex);
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (modalOpen) { closeModal(); game.setPaused(false); }
      else openPause();
      return;
    }
    const d = keyMap[e.code];
    if (d) {
      e.preventDefault();
      game.setInputDir(d[0], d[1]);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      game.setChompHeld(false);
      return;
    }
    const d = keyMap[e.code];
    if (d && game.inputDir && game.inputDir.dx === d[0] && game.inputDir.dy === d[1]) {
      game.setInputDir(0, 0);
    }
  });

  // Resize listener
  window.addEventListener('resize', () => {
    resizeHeroCanvas();
    if (activeScreen === 'game') game.resize();
  });

  // Android lifecycle hooks
  window.crockyOnPause = () => {
    if (activeScreen === 'game' && game.gameState === 'playing' && !modalOpen) {
      openPause();
    }
  };
  window.crockyHandleBack = () => {
    if (modalOpen) {
      closeModal();
      if (activeScreen === 'game' && game.gameState === 'playing') game.setPaused(false);
      return true;
    }
    if (activeScreen === 'game') {
      openPause();
      return true;
    }
    if (activeScreen === 'levels') {
      showScreen('title');
      return true;
    }
    return false;
  };

  // Boot!
  applyLang();
  updateSoundBtn();
  resizeHeroCanvas();
  requestAnimationFrame(uiLoop);
})();
