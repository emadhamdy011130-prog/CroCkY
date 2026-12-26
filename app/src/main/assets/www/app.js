/* CroCkY 2.0 App Controller — UI, Progression, Achievements, Settings, Touch & Keyboard */
(function () {
  'use strict';

  const LEVELS = window.CROCKY_LEVELS;
  const BIOMES = window.CROCKY_BIOMES;
  const TOTAL_DUCKS = LEVELS.length * 3;
  const TOTAL_STARS = LEVELS.length * 3;

  const STRINGS = {
    ar: {
      subtitle: `مغامرة التمساح تحت الأرض • ${LEVELS.length} مرحلة • 6 عوالم`,
      tapHero: 'اضغط على كروكي وشوف ردات فعله! 🐊',
      play: '▶ العب الآن',
      levels: '🗺 المراحل',
      help: '❓ طريقة اللعب',
      back: '⬅ رجوع',
      levelsTitle: 'خريطة المراحل',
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
      timeLabel: 'الوقت',
      starsLabel: 'النجوم',
      comboLabel: 'أعلى كومبو',
      settings: '⚙ الإعدادات',
      achievements: '🏆 الإنجازات',
      sound: 'المؤثرات الصوتية',
      music: 'الموسيقى الهادئة',
      haptics: 'الاهتزاز',
      difficulty: 'مستوى الصعوبة',
      on: 'مفعّل',
      off: 'مطفّي',
      reset: '🗑 مسح التقدّم',
      resetConfirm: 'متأكد عايز تمسح كل التقدّم والإنجازات؟',
      confirm: '✅ أيوه، امسح',
      cancel: 'إلغاء',
      stats: 'إحصائيات اللاعب',
      totalGems: 'جواهر',
      totalDucks: 'بطّات',
      totalWins: 'مراحل مكتملة',
      totalDeaths: 'خسارات',
      bestScore: 'أعلى نتيجة',
      maxCombo: 'أعلى كومبو',
      locked: 'مقفولة',
      helpBody:
        '<div class="help-list">' +
        '<b>🎯 الهدف:</b> اجمع الجواهر لفتح الباب، وامسك كل البطّات الثلاثة عشان تاخد 3 نجوم!<br>' +
        '<b>🕹 الحركة:</b> استخدم D-Pad أو اسحب على اللوحة أو أسهم الكيبورد (WASD / الأسهم).<br>' +
        '<b>🦷 العض (CHOMP / Space):</b> اعض التراب أو الجواهر اللي جنبك من غير ما تدخل في خطر.<br>' +
        '<b>⚡ الكومبو:</b> اجمع جواهر ورا بعض بسرعة لمضاعفة النقاط لحد ×4!<br>' +
        '<b>🛡 الدرع و ⏱ الساعة:</b> الدرع يحميك من ضربة، والساعة تضيف 15 ثانية.<br>' +
        '<b>💡 نصائح:</b> ازق الصخور بالجنب، احذر الحشرات والـ TNT، وحاصر الحمم لتحوّلها جواهر!' +
        '</div>',
      diffAr: { relaxed: 'استرخاء', normal: 'عادي', classic: 'كلاسيكي' }
    },
    en: {
      subtitle: `Underground Croc Adventure • ${LEVELS.length} Levels • 6 Biomes`,
      tapHero: 'Tap CroCkY for funny reactions! 🐊',
      play: '▶ PLAY NOW',
      levels: '🗺 LEVELS',
      help: '❓ HOW TO PLAY',
      back: '⬅ Back',
      levelsTitle: 'Level Map',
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
      timeLabel: 'Time',
      starsLabel: 'Stars',
      comboLabel: 'Best Combo',
      settings: '⚙ Settings',
      achievements: '🏆 Achievements',
      sound: 'Sound Effects',
      music: 'Ambient Music',
      haptics: 'Haptic Feedback',
      difficulty: 'Difficulty',
      on: 'ON',
      off: 'OFF',
      reset: '🗑 Reset Progress',
      resetConfirm: 'Erase all progress and achievements?',
      confirm: '✅ Yes, erase',
      cancel: 'Cancel',
      stats: 'Player Stats',
      totalGems: 'Gems',
      totalDucks: 'Ducks',
      totalWins: 'Clears',
      totalDeaths: 'Deaths',
      bestScore: 'Best Score',
      maxCombo: 'Best Combo',
      locked: 'Locked',
      helpBody:
        '<div class="help-list">' +
        '<b>🎯 Goal:</b> Collect gems to open the exit, and grab all 3 ducks for 3 stars!<br>' +
        '<b>🕹 Move:</b> Use the D-Pad, swipe on the board, or Arrow / WASD keys.<br>' +
        '<b>🦷 CHOMP (Space):</b> Bite dirt or grab nearby gems without stepping into danger.<br>' +
        '<b>⚡ Combo:</b> Chain gems quickly for up to a ×4 score multiplier!<br>' +
        '<b>🛡 Shield & ⏱ Clock:</b> Shield absorbs one hit; clock adds +15 seconds.<br>' +
        '<b>💡 Tips:</b> Push rocks sideways, dodge bugs and TNT, and trap magma for gems!' +
        '</div>',
      diffEn: { relaxed: 'Relaxed', normal: 'Normal', classic: 'Classic' }
    }
  };

  const ACHIEVEMENTS = [
    { id: 'first', icon: '🥚', ar: 'أول غطسة', en: 'First Splash', descAr: 'أكمل المرحلة الأولى', descEn: 'Clear level 1' },
    { id: 'duck5', icon: '🦆', ar: 'صائد البط', en: 'Duck Hunter', descAr: 'اجمع 5 بطّات', descEn: 'Collect 5 ducks' },
    { id: 'duck15', icon: '👑', ar: 'أسطورة البط', en: 'Duck Legend', descAr: 'اجمع 15 بطّة', descEn: 'Collect 15 ducks' },
    { id: 'combo6', icon: '⚡', ar: 'سلسلة نارية', en: 'Hot Streak', descAr: 'وصل لكومبو 6', descEn: 'Reach a 6x gem chain' },
    { id: 'combo10', icon: '🔥', ar: 'ماستر الكومبو', en: 'Combo Master', descAr: 'وصل لكومبو 10', descEn: 'Reach a 10x gem chain' },
    { id: 'shield', icon: '🛡', ar: 'درع المنقذ', en: 'Shield Saver', descAr: 'اجمع درع حماية', descEn: 'Pick up a shield' },
    { id: 'flawless', icon: '✨', ar: 'بلا خسارة', en: 'Flawless', descAr: 'أكمل مرحلة بدون أي خسارة', descEn: 'Clear a level with 0 deaths' },
    { id: 'speed', icon: '⏱', ar: 'سباق مع الوقت', en: 'Speed Run', descAr: 'أكمل مرحلة مع نصف الوقت متبقي', descEn: 'Clear with 50%+ time left' },
    { id: 'stars30', icon: '⭐', ar: 'جامع النجوم', en: 'Star Collector', descAr: 'اجمع 30 نجمة', descEn: 'Earn 30 stars' },
    { id: 'allClear', icon: '🏆', ar: 'بطل الكهوف', en: 'Cave Champion', descAr: 'أكمل كل المراحل', descEn: 'Clear every level' }
  ];

  let lang = 'ar';
  let progress = {};
  let stats = { gems: 0, ducks: 0, wins: 0, deaths: 0, bestScore: 0, maxCombo: 0 };
  let unlocked = {};
  const settings = { difficulty: 'normal', music: true, haptics: true };

  try {
    lang = localStorage.getItem('crocky_lang') || 'ar';
    progress = JSON.parse(localStorage.getItem('crocky_progress') || '{}') || {};
    stats = Object.assign(stats, JSON.parse(localStorage.getItem('crocky_stats') || '{}') || {});
    unlocked = JSON.parse(localStorage.getItem('crocky_achievements') || '{}') || {};
    const savedSettings = JSON.parse(localStorage.getItem('crocky_settings') || '{}') || {};
    if (savedSettings.difficulty) settings.difficulty = savedSettings.difficulty;
    if (typeof savedSettings.music === 'boolean') settings.music = savedSettings.music;
    if (typeof savedSettings.haptics === 'boolean') settings.haptics = savedSettings.haptics;
  } catch (e) {}

  function saveAll() {
    try {
      localStorage.setItem('crocky_progress', JSON.stringify(progress));
      localStorage.setItem('crocky_stats', JSON.stringify(stats));
      localStorage.setItem('crocky_achievements', JSON.stringify(unlocked));
      localStorage.setItem('crocky_settings', JSON.stringify(settings));
    } catch (e) {}
  }

  function t(key) { return STRINGS[lang][key]; }
  function totalStars() {
    return Object.values(progress).reduce((sum, p) => sum + (p.stars || 0), 0);
  }
  function totalDucks() {
    return Object.values(progress).reduce((sum, p) => sum + (p.ducks || 0), 0);
  }
  function isUnlocked(index) {
    if (index <= 0) return true;
    const cur = LEVELS[index];
    const prev = LEVELS[index - 1];
    return !!(progress[cur.id]?.cleared || progress[prev.id]?.cleared);
  }
  function nextUnclearedIndex() {
    for (let i = 0; i < LEVELS.length; i++) {
      if (!progress[LEVELS[i].id]?.cleared) return i;
    }
    return 0;
  }

  // ==================== DOM & SCREENS ====================
  const screens = {
    title: document.getElementById('screen-title'),
    levels: document.getElementById('screen-levels'),
    game: document.getElementById('screen-game')
  };
  let activeScreen = 'title';

  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalStats = document.getElementById('modal-stats');
  const modalStars = document.getElementById('modal-stars');
  const modalExtra = document.getElementById('modal-extra');
  const modalActions = document.getElementById('modal-actions');
  const modalCanvas = document.getElementById('modal-crocky-canvas');
  const modalCtx = modalCanvas.getContext('2d');
  const modalCroCkY = new window.CroCkYAnimator();
  let modalOpen = false;
  let modalForceState = 'celebrate';
  let modalKind = 'game';
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Hero canvas animator (Title Screen)
  const heroCanvas = document.getElementById('hero-canvas');
  const heroCtx = heroCanvas.getContext('2d');
  const heroCroCkY = new window.CroCkYAnimator();
  heroCroCkY.onSound = (name) => {
    if (activeScreen !== 'title') return;
    if (name === 'sneeze') window.crockyAudio.playIdleSneeze();
    if (name === 'flySnap') window.crockyAudio.playIdleFlySnap();
  };

  const heroBubbles = Array.from({ length: 14 }, () => ({
    x: Math.random(), y: Math.random(), r: 3 + Math.random() * 9, s: 0.04 + Math.random() * 0.09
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
      heroCtx.clearRect(0, 0, w, h);

      for (const bb of heroBubbles) {
        bb.y -= bb.s * dt;
        if (bb.y < -0.1) { bb.y = 1.1; bb.x = Math.random(); }
        const bx = bb.x * w + Math.sin(now * 0.002 + bb.r) * 8;
        const by = bb.y * h;
        heroCtx.strokeStyle = 'rgba(180,240,255,0.42)';
        heroCtx.fillStyle = 'rgba(160,235,255,0.12)';
        heroCtx.lineWidth = 1.4;
        heroCtx.beginPath();
        heroCtx.arc(bx, by, bb.r, 0, Math.PI * 2);
        heroCtx.fill();
        heroCtx.stroke();
        heroCtx.fillStyle = 'rgba(255,255,255,0.65)';
        heroCtx.beginPath();
        heroCtx.arc(bx - bb.r * 0.3, by - bb.r * 0.3, bb.r * 0.22, 0, Math.PI * 2);
        heroCtx.fill();
      }

      const halo = heroCtx.createRadialGradient(w / 2, h * 0.72, 6, w / 2, h * 0.72, w * 0.42);
      halo.addColorStop(0, 'rgba(255,224,130,0.28)');
      halo.addColorStop(1, 'rgba(255,224,130,0)');
      heroCtx.fillStyle = halo;
      heroCtx.beginPath();
      heroCtx.ellipse(w / 2, h * 0.82, w * 0.4, 34, 0, 0, Math.PI * 2);
      heroCtx.fill();

      heroCroCkY.update(dt, true);
      heroCroCkY.draw(heroCtx, w / 2, h * 0.56, Math.min(w, h) * 0.72, { isHero: true });
    }

    if (modalOpen && modalKind === 'game') {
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
    onLose: handleLose,
    onEvent: handleGameEvent
  });
  game.setDifficulty(settings.difficulty);

  function showScreen(name) {
    activeScreen = name;
    Object.keys(screens).forEach((k) => screens[k].classList.toggle('active', k === name));
    closeModal();
    window.crockyAudio.setPaused(name !== 'game');
    if (name === 'title') {
      game.setPaused(true);
      refreshTitleProfile();
      setTimeout(resizeHeroCanvas, 20);
    } else if (name === 'levels') {
      game.setPaused(true);
      renderLevelSelect();
    } else if (name === 'game') {
      setTimeout(() => game.resize(), 20);
    }
  }

  function refreshTitleProfile() {
    document.getElementById('prof-stars').textContent = `${totalStars()}/${TOTAL_STARS}`;
    document.getElementById('prof-ducks').textContent = `${totalDucks()}/${TOTAL_DUCKS}`;
    document.getElementById('prof-ach').textContent = `${Object.keys(unlocked).length}/${ACHIEVEMENTS.length}`;
    document.getElementById('prof-best').textContent = `${stats.bestScore}`;
  }

  function applyLang() {
    const s = t;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('btn-lang').textContent = lang === 'ar' ? 'EN' : 'عربي';
    document.getElementById('txt-subtitle').textContent = s('subtitle');
    document.getElementById('txt-tap-hero').textContent = s('tapHero');
    document.getElementById('btn-play').textContent = s('play');
    document.getElementById('btn-levels').textContent = s('levels');
    document.getElementById('btn-help').textContent = s('help');
    document.getElementById('btn-back-title').textContent = s('back');
    document.getElementById('txt-levels-title').textContent = s('levelsTitle');
    document.getElementById('txt-chomp').textContent = s('chomp');
    if (activeScreen === 'levels') renderLevelSelect();
    if (game.level) {
      document.getElementById('hud-hint').textContent = `${lang === 'ar' ? game.biome.nameAr : game.biome.nameEn} • ${lang === 'ar' ? game.level.hintAr : game.level.hintEn}`;
    }
    refreshTitleProfile();
  }

  function updateSoundButtons() {
    document.getElementById('btn-sound').textContent = window.crockyAudio.muted ? '🔇' : '🔊';
    document.getElementById('btn-sound').classList.toggle('off', window.crockyAudio.muted);
    document.getElementById('btn-music').textContent = settings.music ? '🎵' : '🎶';
    document.getElementById('btn-music').classList.toggle('off', !settings.music);
  }

  function renderLevelSelect() {
    const container = document.getElementById('levels-scroll');
    container.innerHTML = '';

    const biomeOrder = [];
    LEVELS.forEach((l) => { if (!biomeOrder.includes(l.biome)) biomeOrder.push(l.biome); });
    let clearedCount = 0;

    biomeOrder.forEach((bId) => {
      const biome = BIOMES[bId];
      const list = LEVELS.filter((l) => l.biome === bId);
      const sec = document.createElement('div');
      sec.className = 'biome-section';

      const banner = document.createElement('div');
      banner.className = 'biome-banner';
      banner.style.borderInlineStartColor = biome.accent;
      banner.innerHTML = `<span>${lang === 'ar' ? biome.nameAr : biome.nameEn}</span><span style="color:${biome.accent}">●</span>`;
      sec.appendChild(banner);

      const grid = document.createElement('div');
      grid.className = 'level-grid';

      list.forEach((lvl) => {
        const idx = LEVELS.indexOf(lvl);
        const p = progress[lvl.id] || {};
        const unlockedFlag = isUnlocked(idx);
        const isNext = idx === nextUnclearedIndex() && unlockedFlag;
        if (p.cleared) clearedCount++;
        const card = document.createElement('button');
        card.className = 'level-card' +
          (p.cleared ? ' cleared' : '') +
          (unlockedFlag ? '' : ' locked') +
          (isNext ? ' next-up' : '');
        const stars = p.stars || 0;
        const starsHtml = unlockedFlag
          ? '★'.repeat(stars) + `<span style="opacity:0.22">${'★'.repeat(3 - stars)}</span>`
          : '🔒';
        const ducksHtml = '🦆'.repeat(p.ducks || 0) + `<span style="opacity:0.22">${'🦆'.repeat(3 - (p.ducks || 0))}</span>`;
        card.innerHTML = `
          <div class="level-num">${lvl.id}</div>
          <div class="level-stars">${starsHtml}</div>
          <div class="level-name">${lang === 'ar' ? lvl.nameAr : lvl.nameEn}</div>
          <div class="level-ducks">${ducksHtml}</div>
        `;
        card.addEventListener('click', () => {
          if (!unlockedFlag) {
            window.crockyAudio.playHurt();
            showToast(lang === 'ar' ? '🔒 أكمل المرحلة اللي قبلها الأول!' : '🔒 Clear the previous level first!');
            return;
          }
          window.crockyAudio.unlock();
          window.crockyAudio.playClick();
          startLevel(idx);
        });
        grid.appendChild(card);
      });

      sec.appendChild(grid);
      container.appendChild(sec);
    });

    document.getElementById('txt-total-stars').textContent = `⭐ ${totalStars()}/${TOTAL_STARS}`;
    document.getElementById('txt-total-ducks').textContent = `🦆 ${totalDucks()}/${TOTAL_DUCKS}`;
    document.getElementById('levels-progress-fill').style.width = `${Math.round((clearedCount / LEVELS.length) * 100)}%`;
  }

  function startLevel(index) {
    if (!isUnlocked(index)) return;
    const lvl = LEVELS[index];
    showScreen('game');
    game.setDifficulty(settings.difficulty);
    game.loadLevel(index, false);
    stats.plays = (stats.plays || 0) + 1;
    saveAll();
    document.getElementById('hud-hint').textContent = `${lang === 'ar' ? game.biome.nameAr : game.biome.nameEn} • ${lang === 'ar' ? lvl.hintAr : lvl.hintEn}`;
    document.getElementById('hud-level-badge').textContent = `L${lvl.id} / ${LEVELS.length}`;
    if (!localStorage.getItem('crocky_tutorial_seen')) {
      localStorage.setItem('crocky_tutorial_seen', '1');
      openHelp(true);
    }
  }

  function updateHUD(data) {
    const gemsEl = document.getElementById('hud-gems');
    gemsEl.textContent = `💎 ${data.gems}/${data.quota}`;
    gemsEl.classList.toggle('open', data.exitOpen);
    document.getElementById('hud-gem-bar-fill').style.width = `${Math.min(100, (data.gems / data.quota) * 100)}%`;

    document.getElementById('hud-ducks').textContent = `🦆 ${data.ducks}/3`;
    document.getElementById('hud-key').style.display = data.hasKey ? 'inline-flex' : 'none';
    document.getElementById('hud-shield').style.display = data.shield ? 'inline-flex' : 'none';

    const timeEl = document.getElementById('hud-time');
    timeEl.textContent = `⏱ ${data.timeLeft}`;
    timeEl.classList.toggle('urgent', data.timeLeft <= 15);

    document.getElementById('hud-lives').textContent = `❤ ${data.lives}`;
    document.getElementById('hud-score').textContent = `${data.score}`;

    const comboStrip = document.getElementById('hud-combo');
    comboStrip.classList.toggle('active', data.combo >= 2);
    if (data.combo >= 2) {
      document.getElementById('hud-combo-text').textContent = lang === 'ar' ? `كومبو ${data.combo} 🔥` : `COMBO ${data.combo} 🔥`;
      document.getElementById('hud-combo-mult').textContent = `×${data.comboMult}`;
      document.getElementById('hud-combo-fill').style.width = `${Math.max(0, Math.min(100, data.comboRatio * 100))}%`;
    }
  }

  // ==================== ACHIEVEMENTS ====================
  function unlockAchievement(id) {
    if (unlocked[id]) return;
    unlocked[id] = true;
    saveAll();
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return;
    window.crockyAudio.playAchievement();
    showToast(`${a.icon} ${lang === 'ar' ? 'إنجاز جديد: ' : 'Achievement: '}${lang === 'ar' ? a.ar : a.en}!`);
  }

  function handleGameEvent(ev) {
    if (ev.type === 'gem') {
      stats.gems = (stats.gems || 0) + 1;
      stats.maxCombo = Math.max(stats.maxCombo || 0, ev.combo);
      stats.bestScore = Math.max(stats.bestScore || 0, ev.score);
      if (ev.combo >= 6) unlockAchievement('combo6');
      if (ev.combo >= 10) unlockAchievement('combo10');
      saveAll();
    } else if (ev.type === 'shield') {
      unlockAchievement('shield');
    } else if (ev.type === 'death') {
      stats.deaths = (stats.deaths || 0) + 1;
      saveAll();
    } else if (ev.type === 'win') {
      stats.wins = (stats.wins || 0) + 1;
      if (ev.deaths === 0) unlockAchievement('flawless');
      const ratio = ev.timeLeft / Math.round(game.level.time * game.getDifficultyInfo().timeMult);
      if (ratio >= 0.5) unlockAchievement('speed');
      if (totalStars() >= 30) unlockAchievement('stars30');
      if (Object.values(progress).filter((p) => p.cleared).length >= LEVELS.length) unlockAchievement('allClear');
      saveAll();
    }
  }

  // ==================== MODALS ====================
  function openModal(title, state, statsHtml, buttons, opts = {}) {
    modalOpen = true;
    modalKind = opts.kind || 'game';
    modalForceState = state;
    modalTitle.textContent = title;
    modalStats.innerHTML = statsHtml || '';
    modalStars.innerHTML = opts.starsHtml || '';
    modalExtra.innerHTML = opts.extraHtml || '';
    modalCanvas.style.display = modalKind === 'game' ? 'block' : 'none';
    modalActions.innerHTML = '';
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = b.className || (b.primary ? 'btn-primary' : 'btn-secondary');
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        window.crockyAudio.unlock();
        window.crockyAudio.playClick();
        if (b.keepOpen) b.onClick();
        else b.onClick();
      });
      modalActions.appendChild(btn);
    });
    modalOverlay.classList.add('active');
  }

  function closeModal() {
    modalOpen = false;
    modalOverlay.classList.remove('active');
    modalExtra.innerHTML = '';
  }

  function starsHtmlHTML(count) {
    let html = '';
    for (let i = 0; i < 3; i++) {
      html += i < count ? `<span class="lit">★</span>` : `<span class="dim">★</span>`;
    }
    return html;
  }

  function handleWin(res) {
    const lvl = LEVELS[res.levelIndex];
    const prev = progress[lvl.id] || { cleared: false, ducks: 0, best: 0, stars: 0 };
    progress[lvl.id] = {
      cleared: true,
      ducks: Math.max(prev.ducks, res.ducks),
      best: Math.max(prev.best, res.score),
      stars: Math.max(prev.stars || 0, res.stars)
    };
    stats.bestScore = Math.max(stats.bestScore || 0, res.score);
    stats.maxCombo = Math.max(stats.maxCombo || 0, res.maxCombo || 0);
    stats.totalDucksCollected = (stats.totalDucksCollected || 0) + res.ducks;
    if (stats.totalDucksCollected >= 5) unlockAchievement('duck5');
    if (stats.totalDucksCollected >= 15) unlockAchievement('duck15');
    if (lvl.id === 1) unlockAchievement('first');
    saveAll();
    refreshTitleProfile();

    for (let i = 0; i < res.stars; i++) {
      setTimeout(() => window.crockyAudio.playStar(i), 180 + i * 160);
    }

    const s = STRINGS[lang];
    const hasNext = res.levelIndex < LEVELS.length - 1;
    const btns = [];
    if (hasNext) {
      btns.push({ label: s.nextLevel, primary: true, onClick: () => startLevel(res.levelIndex + 1) });
    }
    btns.push({ label: s.restart, primary: !hasNext, onClick: () => startLevel(res.levelIndex) });
    btns.push({ label: s.menu, className: 'btn-secondary btn-ghost', onClick: () => showScreen('levels') });

    const ducksStr = '🦆'.repeat(res.ducks) + `<span style="opacity:0.25">${'🦆'.repeat(3 - res.ducks)}</span>`;
    openModal(
      s.winTitle,
      'celebrate',
      `<span>${ducksStr}</span><span>🏆 ${res.score}</span><span>⏱ ${res.timeLeft}s</span><span>⚡ ×${res.maxCombo}</span>`,
      btns,
      { starsHtml: starsHtmlHTML(res.stars) }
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
        { label: s.menu, className: 'btn-secondary btn-ghost', onClick: () => showScreen('levels') }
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
        { label: s.restart, className: 'btn-secondary btn-ghost', onClick: () => startLevel(game.levelIndex) },
        { label: s.settings, className: 'btn-secondary btn-ghost', onClick: () => openSettings(true) },
        { label: s.menu, className: 'btn-secondary btn-ghost', onClick: () => showScreen('levels') }
      ]
    );
  }

  function openSettings(fromPause = false) {
    const s = STRINGS[lang];
    const diffKey = lang === 'ar' ? 'diffAr' : 'diffEn';
    const extraHtml = `
      <div class="setting-row"><span class="setting-label">🔊 ${s.sound}</span>
        <button class="toggle-btn ${!window.crockyAudio.muted ? 'on' : ''}" data-toggle="sound">${!window.crockyAudio.muted ? s.on : s.off}</button></div>
      <div class="setting-row"><span class="setting-label">🎵 ${s.music}</span>
        <button class="toggle-btn ${settings.music ? 'on' : ''}" data-toggle="music">${settings.music ? s.on : s.off}</button></div>
      <div class="setting-row"><span class="setting-label">📳 ${s.haptics}</span>
        <button class="toggle-btn ${settings.haptics ? 'on' : ''}" data-toggle="haptics">${settings.haptics ? s.on : s.off}</button></div>
      <div class="setting-row" style="flex-direction:column;align-items:stretch;">
        <span class="setting-label" style="margin-bottom:7px;">🎚 ${s.difficulty}</span>
        <div class="diff-group">
          ${['relaxed', 'normal', 'classic'].map((d) =>
            `<button class="diff-btn ${settings.difficulty === d ? 'active' : ''}" data-diff="${d}">${s[diffKey][d]}</button>`
          ).join('')}
        </div>
      </div>
    `;
    openModal(s.settings, 'idle', '', [
      { label: fromPause ? '⬅ ' + (lang === 'ar' ? 'رجوع للإيقاف' : 'Back to Pause') : s.back,
        primary: true,
        onClick: () => fromPause ? openPause() : closeModal() },
      { label: s.reset, className: 'btn-secondary btn-danger', onClick: () => openResetConfirm(fromPause) }
    ], { kind: 'panel', extraHtml });

    modalExtra.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle;
        window.crockyAudio.unlock();
        if (key === 'sound') window.crockyAudio.toggleMute();
        if (key === 'music') { settings.music = !settings.music; window.crockyAudio.setMusic(settings.music); }
        if (key === 'haptics') { settings.haptics = !settings.haptics; window.crockyAudio.setHaptics(settings.haptics); }
        saveAll();
        updateSoundButtons();
        openSettings(fromPause);
      });
    });
    modalExtra.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.difficulty = btn.dataset.diff;
        game.setDifficulty(settings.difficulty);
        saveAll();
        window.crockyAudio.playClick();
        openSettings(fromPause);
      });
    });
  }

  function openResetConfirm(fromPause) {
    const s = STRINGS[lang];
    openModal(s.resetConfirm, 'panic', '', [
      { label: s.confirm, className: 'btn-primary btn-danger', onClick: () => {
        progress = {};
        stats = { gems: 0, ducks: 0, wins: 0, deaths: 0, bestScore: 0, maxCombo: 0, plays: 0 };
        unlocked = {};
        saveAll();
        refreshTitleProfile();
        showToast(lang === 'ar' ? 'تم مسح التقدّم' : 'Progress cleared');
        if (fromPause) openPause(); else closeModal();
      } },
      { label: s.cancel, className: 'btn-secondary btn-ghost', onClick: () => openSettings(fromPause) }
    ], { kind: 'panel' });
  }

  function openAchievements() {
    const s = STRINGS[lang];
    const achHtml = ACHIEVEMENTS.map((a) => {
      const has = !!unlocked[a.id];
      return `<div class="ach-row ${has ? '' : 'locked'}">
        <span class="ach-icon">${a.icon}</span>
        <div class="ach-info"><div class="ach-name">${lang === 'ar' ? a.ar : a.en}</div>
        <div class="ach-desc">${lang === 'ar' ? a.descAr : a.descEn}</div></div>
        <span>${has ? '✅' : '🔒'}</span>
      </div>`;
    }).join('');
    const statsHtml = `<div class="stats-grid">
      <div class="stat-box"><b>${totalStars()}/${TOTAL_STARS}</b><small>${s.starsLabel}</small></div>
      <div class="stat-box"><b>${totalDucks()}/${TOTAL_DUCKS}</b><small>🦆 ${s.totalDucks}</small></div>
      <div class="stat-box"><b>${stats.gems || 0}</b><small>💎 ${s.totalGems}</small></div>
      <div class="stat-box"><b>${stats.wins || 0}</b><small>🏁 ${s.totalWins}</small></div>
      <div class="stat-box"><b>${stats.bestScore || 0}</b><small>🏆 ${s.bestScore}</small></div>
      <div class="stat-box"><b>${stats.maxCombo || 0}</b><small>⚡ ${s.maxCombo}</small></div>
    </div>`;
    openModal(s.achievements, 'celebrate', '', [
      { label: s.back, primary: true, onClick: () => closeModal() }
    ], { kind: 'panel', extraHtml: `<div style="text-align:center;font-size:12px;font-weight:900;color:#8BE83F;margin-bottom:8px;">${s.stats}</div>${statsHtml}${achHtml}` });
  }

  function openHelp(fromGame = false) {
    const s = STRINGS[lang];
    if (activeScreen === 'game') {
      game.setPaused(true);
      window.crockyAudio.setPaused(true);
    }
    openModal(lang === 'ar' ? 'طريقة اللعب 🐊' : 'How to Play 🐊', 'happy', '', [
      { label: lang === 'ar' ? '▶ فهمت، يلا نلعب!' : '▶ Got it, let’s play!', primary: true,
        onClick: () => {
          closeModal();
          if (activeScreen === 'game') {
            game.setPaused(false);
            window.crockyAudio.setPaused(false);
          }
        } }
    ], { kind: 'panel', extraHtml: s.helpBody });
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
    window.crockyAudio.unlock();
    window.crockyAudio.toggleMute();
    updateSoundButtons();
  });
  document.getElementById('btn-music').addEventListener('click', () => {
    window.crockyAudio.unlock();
    settings.music = !settings.music;
    window.crockyAudio.setMusic(settings.music);
    saveAll();
    updateSoundButtons();
  });
  document.getElementById('btn-settings').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    openSettings();
  });
  document.getElementById('btn-achievements').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    openAchievements();
  });
  document.getElementById('btn-help').addEventListener('click', () => {
    window.crockyAudio.unlock();
    window.crockyAudio.playClick();
    openHelp();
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
    startLevel(nextUnclearedIndex());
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
  const dpad = document.getElementById('dpad');
  let activeDpadDir = null;

  function clearDpad() {
    dpad.querySelectorAll('.dpad-btn').forEach((b) => b.classList.remove('active'));
    if (activeDpadDir) {
      game.setInputDir(0, 0);
      activeDpadDir = null;
    }
  }

  function setDpadFromPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    const btn = el && el.closest ? el.closest('.dpad-btn') : null;
    if (!btn) { clearDpad(); return; }
    const dx = Number(btn.dataset.dx);
    const dy = Number(btn.dataset.dy);
    dpad.querySelectorAll('.dpad-btn').forEach((b) => b.classList.toggle('active', b === btn));
    activeDpadDir = { dx, dy };
    game.setInputDir(dx, dy);
  }

  dpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    window.crockyAudio.unlock();
    try { dpad.setPointerCapture(e.pointerId); } catch (err) {}
    setDpadFromPoint(e.clientX, e.clientY);
  });
  dpad.addEventListener('pointermove', (e) => {
    if (activeDpadDir) {
      e.preventDefault();
      setDpadFromPoint(e.clientX, e.clientY);
    }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => {
    dpad.addEventListener(ev, (e) => { e.preventDefault(); clearDpad(); });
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

  // Swipe gestures + tap-to-step on the game canvas!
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
    if (dist > 24) {
      let mx = 0, my = 0;
      if (Math.abs(dx) > Math.abs(dy)) mx = dx > 0 ? 1 : -1;
      else my = dy > 0 ? 1 : -1;
      game.setInputDir(mx, my);
      swipeStart.x = e.clientX;
      swipeStart.y = e.clientY;
      swipeStart.triggered = true;
    }
  });
  gameCanvas.addEventListener('pointerup', (e) => {
    if (swipeStart && !swipeStart.triggered && activeScreen === 'game' && game.gameState === 'playing' && !game.paused) {
      const rect = gameCanvas.getBoundingClientRect();
      const gx = Math.floor((e.clientX - rect.left - game.originX) / game.tileSize);
      const gy = Math.floor((e.clientY - rect.top - game.originY) / game.tileSize);
      const dx = gx - game.px;
      const dy = gy - game.py;
      if (Math.abs(dx) + Math.abs(dy) === 1) {
        game.setChompHeld(false);
        game._tryPlayerAction(dx, dy, false);
        game.moveCooldown = 0.14;
      } else if (Math.abs(dx) + Math.abs(dy) > 1) {
        const sx = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0;
        const sy = sx === 0 ? Math.sign(dy) : 0;
        game._tryPlayerAction(sx, sy, false);
        game.moveCooldown = 0.14;
      }
    }
    if (swipeStart && swipeStart.triggered) game.setInputDir(0, 0);
    swipeStart = null;
  });
  gameCanvas.addEventListener('pointercancel', () => {
    if (swipeStart && swipeStart.triggered) game.setInputDir(0, 0);
    swipeStart = null;
  });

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
    if (e.code === 'KeyR') { startLevel(game.levelIndex); return; }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (modalOpen) { closeModal(); game.setPaused(false); }
      else openPause();
      return;
    }
    const d = keyMap[e.code];
    if (d) { e.preventDefault(); game.setInputDir(d[0], d[1]); }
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

  window.addEventListener('resize', () => {
    resizeHeroCanvas();
    if (activeScreen === 'game') game.resize();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && activeScreen === 'game' && game.gameState === 'playing' && !modalOpen) {
      openPause();
    }
  });

  // Android lifecycle hooks
  window.crockyOnPause = () => {
    if (activeScreen === 'game' && game.gameState === 'playing' && !modalOpen) openPause();
    window.crockyAudio.setPaused(true);
  };
  window.crockyHandleBack = () => {
    if (modalOpen) {
      if (modalKind === 'panel' && activeScreen === 'title') { closeModal(); return true; }
      if (activeScreen === 'game' && game.gameState === 'playing') openPause();
      else closeModal();
      return true;
    }
    if (activeScreen === 'game') { openPause(); return true; }
    if (activeScreen === 'levels') { showScreen('title'); return true; }
    return false;
  };

  // Boot!
  window.crockyAudio.setHaptics(settings.haptics);
  window.crockyAudio.setMusic(settings.music);
  applyLang();
  updateSoundButtons();
  refreshTitleProfile();
  resizeHeroCanvas();
  requestAnimationFrame(uiLoop);
})();
