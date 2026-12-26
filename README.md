# 🐊 CroCkY! 2.0 — Arcade Edition

**CroCkY 2.0** is a polished, modern Boulder Dash-inspired Android arcade-puzzle game starring an expressive, procedurally animated cartoon crocodile — now with **18 handcrafted levels across 6 biomes**, combo scoring, shields, time bonuses, star ratings, achievements, player stats, difficulty modes, and a refreshed arcade UI.

## ✨ What's New in 2.0
- **18 Levels / 6 Biomes (54 golden ducks, 54 stars):** 5 original biomes + the new **Enchanted Reef** (levels 16–18).
- **Combo Multiplier (up to ×4):** Chain gems within 1.8s for escalating points, audio pitch, and a live combo meter.
- **New Pickups:** 🛡 **Shield** absorbs one lethal hit with brief invulnerability; ⏱ **Clock** grants +15 seconds.
- **3-Star Mastery & Progression:** Stars based on ducks + remaining time; level unlocking, overall progress bar, and per-level best scores.
- **Achievements & Player Stats:** 10 achievements with in-game unlock toasts, plus gems/ducks/clears/combo/score stats.
- **Difficulty Modes:** Relaxed (5 lives, +35% time), Normal (3 lives), Classic (2 lives, −15% time).
- **Modern Visuals:** Biome glow & ambient particles, beveled board frame, falling-rock danger pulse, animated star/victory effects, glassy HUD and level cards.
- **Better Mobile Controls:** Sliding D-Pad (drag between directions), swipe-to-move, **tap-a-tile to step**, CHOMP button, auto-pause on app hide, and settings for SFX/music/haptics.
- **Ambient Music:** Gentle procedural Web Audio loop with its own toggle.

## 🎮 Controls
- **Android Touch:** D-Pad (slide your finger across directions), swipe on the cave, or tap a neighboring tile to move. Hold **CHOMP** to bite dirt or grab gems safely from afar.
- **Keyboard:** `Arrow Keys` / `WASD` to move, `Space` / `Shift` to Chomp, `R` to restart, `P` / `Esc` to pause.

## 🧩 Tile Guide
| Tile | Meaning |
|---|---|
| 💎 Gem | Collect to open the exit; chain them for combos |
| 🦆 Golden Duck | 3 hidden per level; needed for 3 stars |
| 🛡 Shield | Blocks one death |
| ⏱ Clock | +15 seconds |
| 🔑 Key / 🔒 Lock | Key opens all vault gates |
| 🧱 Magic Wall | Falling rock turns into a gem |
| 🧨 TNT | Chain explosions; Gemfly blasts create gems |
| 🟠 Amoeba | Trap its growth to turn it all into gems |
| 🌀 Portals | Teleport between paired pipes |

## 🛠 Build the Android APK
Requirements: Java 17+, Android SDK (`compileSdk 35`), build-tools `35.0.0`, Gradle 8.8+ (optional).

```bash
export ANDROID_HOME=/opt/android-sdk
bash build_apk.sh
# → dist/CroCkY-v2.0.0.apk
```

GitHub Actions builds and attaches a signed APK artifact on every push to `main` (or via **Run workflow**).

## 🌐 Browser Preview
Open `app/src/main/assets/www/index.html` directly in any modern browser.
