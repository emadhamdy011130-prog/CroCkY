# 🐊 CroCkY!

**CroCkY** is a creative, Boulder Dash-inspired Android arcade-puzzle game starring an expressive, procedurally animated cartoon crocodile hero — packed with **15 handcrafted levels** across **5 distinct biomes**, funny idle reactions, classic gravity/rolling physics, and playful twists!

## ✨ Highlights
- **Expressive Animated Hero (`crocky.js`)**
  - Procedural Canvas 2D rig with wagging curly tail, purple dorsal spikes, chubby segmented belly, hinged snout with goofy teeth, tracking googly eyes, and floating eyebrows.
  - **Live Gameplay Reactions:** digging chomp, heavy boulder push strain + sweat drop, happy bounce on collecting gems, shocked panic when a boulder falls overhead, dizzy spiral eyes + circling stars when stunned, and celebratory dance on victory!
  - **Funny Idle Reactions:** looking around, wide yawning, scratching belly, cartoon sneezing, catching a buzzing fly with his tongue, waving a tiny rubber duck, flexing, and falling asleep with floating `Zzz`!
- **15 Creative Levels across 5 Unique Biomes (`levels.js`)**
  1. **Muddy Bayou / المستنقع الطيني** (L1–3): Classic digging, rolling boulders, safe CHOMP grabbing.
  2. **Sunken Sewer / المجاري الغارقة** (L4–6): Ceramic tiles, **Firefly** enemies, **TNT** chain blasts.
  3. **Crystal Cavern / كهف الكريستال** (L7–9): **Magic Walls** (rock → diamond!), **Gemfly** butterflies (burst into 9 diamonds when crushed!).
  4. **Lava Quarry / محجر الحمم** (L10–12): **Crumble Tiles** & growing **Magma/Amoeba** (trap it to turn it all into diamonds!).
  5. **Pharaoh's Vault / خزنة الفرعون** (L13–15): **Golden Keys + Vault Gates**, **Portal Pipes**, and the Grand Vault Finale!
- **Bonus Golden Ducks (🦆):** 3 ducks hidden per level (45 total) for 3-star mastery.
- **Full Android Touch Experience:** Hardware-accelerated WebView wrapper, haptic feedback via `AndroidBridge.vibrate()`, ergonomic D-Pad + Swipe gestures + **CHOMP!** snap button, plus Arabic / English (`AR / EN`) toggle and synthesized Web Audio API SFX!

## 🎮 Controls
- **Android Touch:** D-Pad or swipe directly on the cave to move/dig/push. Tap/hold **CHOMP** to bite dirt or grab gems without stepping into danger.
- **Keyboard:** `Arrow Keys` / `WASD` to move, `Space` / `Shift` to Chomp, `R` to restart, `P` / `Esc` to pause.

## 🛠 Build the Android APK
Requirements: Java 17+, Android SDK (`compileSdk 35`), Gradle 8.8+.

```bash
export ANDROID_HOME=/opt/android-sdk
gradle assembleDebug
```

The generated APK will be at:
`app/build/outputs/apk/debug/app-debug.apk`

## 🌐 Browser Preview
Open `app/src/main/assets/www/index.html` directly in any modern browser.
