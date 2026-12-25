/* Expressive Procedural Cartoon Crocodile Renderer & Idle Reaction System */
(function (global) {
  'use strict';

  const IDLE_MODES = [
    'lookAround',
    'yawn',
    'scratchBelly',
    'sneeze',
    'catchFly',
    'duckWave',
    'flex'
  ];

  class CroCkYAnimator {
    constructor() {
      this.state = 'idle'; // idle | walk | dig | push | happy | panic | chomp | stunned | celebrate
      this.facing = 1; // 1 = right, -1 = left
      this.idleTimer = 0;
      this.subIdle = null;
      this.subIdleTimer = 0;
      this.subIdleDuration = 0;
      this.nextSubIdleAt = 2.6;
      this.blinkTimer = 0;
      this.nextBlinkAt = 1.8;
      this.stateTimer = 0;
      this.time = 0;
      this.lastFlySnap = false;
      this.lastSneeze = false;
      this.onSound = null;
    }

    setState(state, duration = 0, facing = null) {
      if (facing !== null && facing !== 0) {
        this.facing = facing > 0 ? 1 : -1;
      }
      if (state !== 'idle') {
        this.idleTimer = 0;
        this.subIdle = null;
        this.subIdleTimer = 0;
        this.nextSubIdleAt = 2.4 + Math.random() * 2.0;
      }
      this.state = state;
      this.stateTimer = duration;
    }

    triggerRandomIdle() {
      const pick = IDLE_MODES[Math.floor(Math.random() * IDLE_MODES.length)];
      this.subIdle = pick;
      this.subIdleTimer = 0;
      this.lastFlySnap = false;
      this.lastSneeze = false;
      switch (pick) {
        case 'yawn': this.subIdleDuration = 2.2; break;
        case 'sneeze': this.subIdleDuration = 1.5; break;
        case 'catchFly': this.subIdleDuration = 2.4; break;
        case 'duckWave': this.subIdleDuration = 2.2; break;
        case 'scratchBelly': this.subIdleDuration = 2.0; break;
        case 'flex': this.subIdleDuration = 1.8; break;
        default: this.subIdleDuration = 2.0; break;
      }
    }

    update(dt, isTitleHero = false) {
      this.time += dt;

      // Blinking
      this.blinkTimer += dt;
      if (this.blinkTimer > this.nextBlinkAt + 0.14) {
        this.blinkTimer = 0;
        this.nextBlinkAt = 2.0 + Math.random() * 2.8;
      }

      // Timed action states revert to idle
      if (this.state !== 'idle' && this.stateTimer > 0) {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = 'idle';
          this.stateTimer = 0;
        }
      }

      // Idle reactions
      if (this.state === 'idle') {
        this.idleTimer += dt;
        if (this.subIdle) {
          this.subIdleTimer += dt;
          // Play sound cues inside idle animations
          if (this.subIdle === 'sneeze' && !this.lastSneeze && this.subIdleTimer > 0.62) {
            this.lastSneeze = true;
            if (this.onSound) this.onSound('sneeze');
          }
          if (this.subIdle === 'catchFly' && !this.lastFlySnap && this.subIdleTimer > 1.38) {
            this.lastFlySnap = true;
            if (this.onSound) this.onSound('flySnap');
          }
          if (this.subIdleTimer >= this.subIdleDuration) {
            this.subIdle = null;
            this.subIdleTimer = 0;
            this.nextSubIdleAt = this.idleTimer + (isTitleHero ? 1.4 + Math.random() * 1.4 : 2.5 + Math.random() * 2.4);
          }
        } else if (!isTitleHero && this.idleTimer > 12.0) {
          // Stay sleepy after 12s idle inside a cave
          this.subIdle = 'sleepy';
          this.subIdleTimer = 0;
          this.subIdleDuration = 999;
        } else if (this.idleTimer >= this.nextSubIdleAt) {
          this.triggerRandomIdle();
        }
      }
    }

    /**
     * Draw CroCkY centered at (cx, cy) with bounding size `size`.
     * Works seamlessly both at 40px tile scale and 220px title hero scale!
     */
    draw(ctx, cx, cy, size, options = {}) {
      const t = this.time;
      const state = options.forceState || this.state;
      const sub = state === 'idle' ? (options.forceSub || this.subIdle) : null;
      const st = this.subIdleTimer;
      const facing = options.facing || this.facing;
      const showRubberDuckBg = !!options.isHero;

      ctx.save();
      ctx.translate(cx, cy);

      // Compute squash & stretch, bounce, tilt based on state
      let scaleX = 1;
      let scaleY = 1;
      let offsetY = 0;
      let bodyTilt = 0;
      let jawOpen = 0;
      let blush = false;
      let pupilOffsetX = 0;
      let pupilOffsetY = 0;
      let browLift = 0;
      let browAngle = 0;
      let eyeScale = 1;
      let tailWag = Math.sin(t * 4.2) * 0.14;
      let armAngle = Math.sin(t * 2.6) * 0.08;
      let blinking = this.blinkTimer > this.nextBlinkAt;
      let dizzy = false;
      let showSweat = false;
      let showFly = false;
      let showTongueSnap = false;
      let showDuck = false;
      let showZzz = false;
      let showStars = false;
      let showSneezePuff = false;

      // Breathing base
      const breath = Math.sin(t * 3.1) * 0.025;
      scaleX += breath;
      scaleY -= breath;

      if (state === 'walk') {
        const w = Math.sin(t * 16);
        offsetY = -Math.abs(w) * size * 0.07;
        bodyTilt = w * 0.08;
        scaleY += Math.abs(w) * 0.06;
        scaleX -= Math.abs(w) * 0.04;
        tailWag = Math.sin(t * 14) * 0.35;
        armAngle = w * 0.4;
      } else if (state === 'dig' || state === 'chomp') {
        const ch = Math.abs(Math.sin(t * 18));
        jawOpen = 0.25 + ch * 0.65;
        scaleX = 1.08;
        scaleY = 0.94;
        bodyTilt = 0.14;
        browAngle = 0.2;
        browLift = -0.02;
        tailWag = Math.sin(t * 18) * 0.4;
        armAngle = 0.55;
      } else if (state === 'push') {
        bodyTilt = 0.24;
        scaleX = 1.09;
        scaleY = 0.92;
        offsetY = Math.sin(t * 20) * size * 0.018;
        browAngle = 0.35;
        browLift = -0.04;
        blush = true;
        showSweat = true;
        armAngle = 0.85;
        pupilOffsetX = 0.35;
      } else if (state === 'happy' || state === 'celebrate') {
        const bounce = Math.abs(Math.sin(t * (state === 'celebrate' ? 10 : 12)));
        offsetY = -bounce * size * 0.14;
        scaleY = 0.94 + bounce * 0.16;
        scaleX = 1.05 - bounce * 0.09;
        jawOpen = 0.38;
        browLift = 0.08;
        tailWag = Math.sin(t * 16) * 0.45;
        armAngle = -0.7 - bounce * 0.4;
      } else if (state === 'panic') {
        bodyTilt = Math.sin(t * 28) * 0.09;
        scaleX = 0.92;
        scaleY = 1.1;
        eyeScale = 1.24;
        pupilOffsetY = -0.45;
        browLift = 0.15;
        browAngle = -0.25;
        jawOpen = 0.52;
        showSweat = true;
        blinking = false;
        armAngle = -1.1;
      } else if (state === 'stunned') {
        dizzy = true;
        showStars = true;
        blinking = false;
        scaleX = 1.14;
        scaleY = 0.86;
        bodyTilt = Math.sin(t * 6) * 0.16;
        jawOpen = 0.22;
      } else if (state === 'idle' && sub) {
        if (sub === 'lookAround') {
          pupilOffsetX = Math.sin(st * 4.0) * 0.55;
          pupilOffsetY = Math.cos(st * 2.5) * 0.25;
          browLift = 0.06;
        } else if (sub === 'yawn') {
          const p = Math.sin(Math.min(1, st / 2.2) * Math.PI);
          jawOpen = p * 0.88;
          scaleY = 1 + p * 0.09;
          scaleX = 1 - p * 0.05;
          blinking = p > 0.32;
          browLift = p * 0.08;
          armAngle = -p * 0.5;
        } else if (sub === 'scratchBelly') {
          bodyTilt = Math.sin(st * 8) * 0.05;
          armAngle = 0.2 + Math.sin(st * 22) * 0.35;
          jawOpen = 0.18;
          browLift = 0.05;
          pupilOffsetY = 0.2;
        } else if (sub === 'sneeze') {
          if (st < 0.6) {
            const p = st / 0.6;
            scaleY = 1 + p * 0.15;
            scaleX = 1 - p * 0.1;
            bodyTilt = -p * 0.2;
            browAngle = -0.2;
            blinking = p > 0.4;
          } else if (st < 0.92) {
            const p = (st - 0.6) / 0.32;
            scaleX = 1.24 - p * 0.18;
            scaleY = 0.8 + p * 0.18;
            bodyTilt = 0.32 * (1 - p * 0.5);
            jawOpen = 0.65 * (1 - p);
            showSneezePuff = true;
            blinking = true;
          } else {
            jawOpen = 0.12;
            pupilOffsetX = 0.2;
          }
        } else if (sub === 'catchFly') {
          showFly = st < 1.42;
          const fx = Math.cos(st * 5.2) * 0.65;
          const fy = Math.sin(st * 7.4) * 0.4 - 0.35;
          pupilOffsetX = fx * 0.65;
          pupilOffsetY = fy * 0.5;
          if (st > 1.25 && st < 1.62) {
            jawOpen = 0.8;
            showTongueSnap = true;
            bodyTilt = 0.15;
          } else if (st >= 1.62) {
            jawOpen = 0.12;
            blinking = false;
            browLift = 0.06;
          }
        } else if (sub === 'duckWave') {
          showDuck = true;
          armAngle = -0.75 + Math.sin(st * 8) * 0.22;
          jawOpen = 0.32;
          browLift = 0.07;
          tailWag = Math.sin(st * 10) * 0.3;
        } else if (sub === 'flex') {
          const p = Math.sin(Math.min(1, st / 1.8) * Math.PI);
          scaleX = 1 + p * 0.14;
          scaleY = 1 + p * 0.08;
          armAngle = -1.25;
          browAngle = 0.18;
          jawOpen = 0.28;
        } else if (sub === 'sleepy') {
          blinking = true;
          showZzz = true;
          bodyTilt = Math.sin(t * 1.4) * 0.08 + 0.06;
          offsetY = Math.sin(t * 1.4) * size * 0.02;
          jawOpen = 0.08 + Math.max(0, Math.sin(t * 1.4)) * 0.14;
        }
      }

      ctx.translate(0, offsetY);
      ctx.scale(facing * scaleX, scaleY);
      ctx.rotate(bodyTilt);

      const u = size / 100; // unit scale
      const strokeW = Math.max(1.4, u * 3.0);
      const outline = '#183D12';
      const skinGreen = '#6CCB34';
      const skinDark = '#4AA31F';
      const bellyColor = '#D4F065';
      const spikeColor = '#7358D8';
      const spikeDark = '#4F39A6';

      // Soft ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 42 * u, 28 * u, 7 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      // === CURLY TAIL (wagging!) ===
      ctx.save();
      ctx.translate(-14 * u, 26 * u);
      ctx.rotate(tailWag);
      // Tail purple dorsal spikes
      ctx.fillStyle = spikeColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.7;
      for (let i = 0; i < 3; i++) {
        const sx = (-8 - i * 10) * u;
        const sy = (-5 - i * 5) * u;
        ctx.beginPath();
        ctx.moveTo(sx - 5 * u, sy + 6 * u);
        ctx.lineTo(sx, sy - 7 * u);
        ctx.lineTo(sx + 6 * u, sy + 5 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Tail body
      ctx.fillStyle = skinGreen;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.moveTo(4 * u, -6 * u);
      ctx.quadraticCurveTo(-24 * u, -6 * u, -34 * u, -18 * u);
      ctx.quadraticCurveTo(-40 * u, -28 * u, -30 * u, -31 * u);
      ctx.quadraticCurveTo(-22 * u, -32 * u, -21 * u, -24 * u);
      ctx.quadraticCurveTo(-26 * u, -24 * u, -26 * u, -18 * u);
      ctx.quadraticCurveTo(-20 * u, -10 * u, 2 * u, 12 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // === BACK DORSAL SPIKES ===
      ctx.fillStyle = spikeColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.75;
      for (let i = 0; i < 3; i++) {
        const sx = (-15 + i * 2) * u;
        const sy = (14 - i * 11) * u;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 6 * u);
        ctx.lineTo(sx - 10 * u, sy);
        ctx.lineTo(sx, sy + 6 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // === BACK ARM ===
      ctx.save();
      ctx.translate(10 * u, 12 * u);
      ctx.rotate(-armAngle * 0.5);
      ctx.fillStyle = skinDark;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.8;
      ctx.beginPath();
      ctx.ellipse(9 * u, 4 * u, 9 * u, 5 * u, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // === FEET ===
      ctx.fillStyle = skinDark;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.85;
      // Back foot
      ctx.beginPath();
      ctx.ellipse(10 * u, 39 * u, 11 * u, 5.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Front foot
      ctx.fillStyle = skinGreen;
      ctx.beginPath();
      ctx.ellipse(-6 * u, 40 * u, 12 * u, 6 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Claws
      ctx.fillStyle = '#263826';
      ctx.beginPath();
      ctx.arc(4 * u, 41 * u, 2.2 * u, 0, Math.PI * 2);
      ctx.arc(18 * u, 40 * u, 2.0 * u, 0, Math.PI * 2);
      ctx.fill();

      // === CHUBBY BODY ===
      ctx.fillStyle = skinGreen;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.ellipse(0, 16 * u, 22 * u, 24 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // === SEGMENTED BELLY ===
      ctx.fillStyle = bellyColor;
      ctx.beginPath();
      ctx.ellipse(6 * u, 20 * u, 14 * u, 18 * u, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(24,61,18,0.45)';
      ctx.lineWidth = strokeW * 0.6;
      for (let i = 0; i < 3; i++) {
        const ly = (12 + i * 9) * u;
        ctx.beginPath();
        ctx.moveTo(-4 * u, ly);
        ctx.quadraticCurveTo(6 * u, ly + 4 * u, 17 * u, ly);
        ctx.stroke();
      }

      // === HEAD & HINGED SNOUT ===
      ctx.save();
      ctx.translate(2 * u, -10 * u);

      // Lower jaw (hinged!)
      ctx.save();
      ctx.rotate(jawOpen * 0.42);
      ctx.fillStyle = skinDark;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.moveTo(-4 * u, 4 * u);
      ctx.quadraticCurveTo(22 * u, 10 * u, 38 * u, 5 * u);
      ctx.quadraticCurveTo(39 * u, 14 * u, 22 * u, 15 * u);
      ctx.quadraticCurveTo(4 * u, 14 * u, -6 * u, 8 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mouth interior
      if (jawOpen > 0.08) {
        ctx.fillStyle = '#B8324F';
        ctx.beginPath();
        ctx.ellipse(16 * u, 6 * u, 16 * u, 5 * u * Math.min(1, jawOpen * 1.4), 0, 0, Math.PI * 2);
        ctx.fill();
        // Tongue
        ctx.fillStyle = '#FF6F8A';
        ctx.beginPath();
        ctx.ellipse(14 * u, 8 * u, 10 * u, 3.2 * u, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bottom goofy tooth
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.45;
      ctx.beginPath();
      ctx.moveTo(26 * u, 5 * u);
      ctx.lineTo(29 * u, 1 * u);
      ctx.lineTo(31 * u, 6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Upper head + long goofy snout
      ctx.save();
      ctx.rotate(-jawOpen * 0.25);
      ctx.fillStyle = skinGreen;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.moveTo(-18 * u, 2 * u);
      ctx.quadraticCurveTo(-18 * u, -18 * u, 0, -18 * u);
      ctx.quadraticCurveTo(14 * u, -16 * u, 18 * u, -6 * u);
      ctx.quadraticCurveTo(32 * u, -6 * u, 41 * u, -2 * u);
      ctx.quadraticCurveTo(44 * u, 5 * u, 36 * u, 7 * u);
      ctx.quadraticCurveTo(16 * u, 8 * u, -2 * u, 8 * u);
      ctx.quadraticCurveTo(-16 * u, 8 * u, -18 * u, 2 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Goofy upper teeth sticking down
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.4;
      const toothXs = [15, 22, 31];
      toothXs.forEach((tx, idx) => {
        ctx.beginPath();
        ctx.moveTo(tx * u, 6.5 * u);
        ctx.lineTo((tx + 2.4) * u, (11 + (idx === 1 ? 2 : 0)) * u);
        ctx.lineTo((tx + 4.8) * u, 6.5 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Snout nostrils bump
      ctx.fillStyle = '#183D12';
      ctx.beginPath();
      ctx.ellipse(35 * u, -1 * u, 2.2 * u, 3.0 * u, 0.2, 0, Math.PI * 2);
      ctx.ellipse(39 * u, 0 * u, 1.5 * u, 2.2 * u, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Cute cheek blush when pushing
      if (blush) {
        ctx.fillStyle = 'rgba(255, 100, 100, 0.5)';
        ctx.beginPath();
        ctx.ellipse(6 * u, 2 * u, 6 * u, 3.5 * u, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tongue snap for catchFly!
      if (showTongueSnap) {
        ctx.strokeStyle = '#FF5C82';
        ctx.lineWidth = 4.2 * u;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(22 * u, 6 * u);
        ctx.quadraticCurveTo(44 * u, -4 * u, 58 * u, -12 * u);
        ctx.stroke();
        ctx.fillStyle = '#FF5C82';
        ctx.beginPath();
        ctx.arc(58 * u, -12 * u, 3.8 * u, 0, Math.PI * 2);
        ctx.fill();
      }

      // === BIG EXPRESSIVE EYES ===
      const eyePositions = [
        { x: -4 * u, y: -15 * u, rx: 8.5 * u * eyeScale, ry: 11.5 * u * eyeScale },
        { x: 10 * u, y: -14 * u, rx: 9.2 * u * eyeScale, ry: 12.2 * u * eyeScale }
      ];

      eyePositions.forEach((e, idx) => {
        // Green eyelid dome
        ctx.fillStyle = skinGreen;
        ctx.strokeStyle = outline;
        ctx.lineWidth = strokeW * 0.85;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, e.rx + 2.2 * u, e.ry + 2.2 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // White eyeball
        ctx.fillStyle = blinking ? skinDark : '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (blinking) {
          // Cute closed blink line
          ctx.strokeStyle = outline;
          ctx.lineWidth = strokeW * 0.85;
          ctx.beginPath();
          ctx.arc(e.x, e.y + 2 * u, e.rx * 0.65, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        } else if (dizzy) {
          // Spinning spiral eyes!
          ctx.strokeStyle = '#182218';
          ctx.lineWidth = Math.max(1.2, u * 1.9);
          const spin = t * 8 + idx * 1.8;
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 3.5; a += 0.35) {
            const r = (a / (Math.PI * 3.5)) * (e.rx * 0.72);
            const px = e.x + Math.cos(a + spin) * r;
            const py = e.y + Math.sin(a + spin) * r;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else {
          const px = e.x + pupilOffsetX * e.rx * 0.45 + 1.5 * u;
          const py = e.y + pupilOffsetY * e.ry * 0.4;
          const pr = state === 'panic' ? 2.4 * u : 3.6 * u;
          ctx.fillStyle = '#182218';
          ctx.beginPath();
          ctx.ellipse(px, py, pr, pr * 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
          // Eye highlight shine
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px - 1.2 * u, py - 1.8 * u, Math.max(1, 1.5 * u), 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // === FLOATING EXPRESSIVE EYEBROWS ===
      ctx.strokeStyle = outline;
      ctx.lineWidth = Math.max(1.6, 3.2 * u);
      ctx.lineCap = 'round';
      const by = (-29 - browLift * 35) * u;
      // Left brow
      ctx.beginPath();
      ctx.moveTo(-11 * u, by + browAngle * 14 * u);
      ctx.quadraticCurveTo(-4 * u, by - 4 * u, 2 * u, by - browAngle * 6 * u);
      ctx.stroke();
      // Right brow
      ctx.beginPath();
      ctx.moveTo(5 * u, by - browAngle * 6 * u);
      ctx.quadraticCurveTo(12 * u, by - 4 * u, 18 * u, by + browAngle * 14 * u);
      ctx.stroke();

      ctx.restore(); // end upper head
      ctx.restore(); // end head

      // === FRONT ARM ===
      ctx.save();
      ctx.translate(-8 * u, 12 * u);
      ctx.rotate(armAngle);
      ctx.fillStyle = skinGreen;
      ctx.strokeStyle = outline;
      ctx.lineWidth = strokeW * 0.85;
      ctx.beginPath();
      ctx.ellipse(-6 * u, 8 * u, 6.5 * u, 11 * u, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little claws
      ctx.fillStyle = '#263826';
      ctx.beginPath();
      ctx.arc(-8 * u, 18 * u, 1.8 * u, 0, Math.PI * 2);
      ctx.arc(-4 * u, 18 * u, 1.8 * u, 0, Math.PI * 2);
      ctx.fill();

      // Holding a tiny rubber duck during duckWave idle!
      if (showDuck) {
        ctx.save();
        ctx.translate(-12 * u, 16 * u);
        ctx.rotate(-0.4);
        ctx.fillStyle = '#FFD533';
        ctx.strokeStyle = '#7A5200';
        ctx.lineWidth = strokeW * 0.55;
        ctx.beginPath();
        ctx.ellipse(0, 2 * u, 8 * u, 6 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4 * u, -4 * u, 5 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Beak
        ctx.fillStyle = '#FF7B00';
        ctx.beginPath();
        ctx.moveTo(8 * u, -4 * u);
        ctx.lineTo(13 * u, -2 * u);
        ctx.lineTo(8 * u, -1 * u);
        ctx.closePath();
        ctx.fill();
        // Eye
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(5.5 * u, -5 * u, 1.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore(); // end front arm

      // === EXTRA FX (in character space) ===
      if (showSweat) {
        const dropY = (-24 + (t * 25) % 18) * u;
        ctx.fillStyle = '#5FD8FF';
        ctx.strokeStyle = '#0D5E80';
        ctx.lineWidth = strokeW * 0.4;
        ctx.beginPath();
        ctx.moveTo(-18 * u, dropY - 5 * u);
        ctx.quadraticCurveTo(-13 * u, dropY + 2 * u, -18 * u, dropY + 5 * u);
        ctx.quadraticCurveTo(-23 * u, dropY + 2 * u, -18 * u, dropY - 5 * u);
        ctx.fill();
        ctx.stroke();
      }

      if (showSneezePuff) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(48 * u, -4 * u, 7 * u, 0, Math.PI * 2);
        ctx.arc(56 * u, -9 * u, 5 * u, 0, Math.PI * 2);
        ctx.arc(54 * u, 2 * u, 4 * u, 0, Math.PI * 2);
        ctx.fill();
      }

      if (showFly) {
        const fx = 28 * u + Math.cos(st * 5.2) * 28 * u;
        const fy = -22 * u + Math.sin(st * 7.4) * 16 * u;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(fx - 2 * u, fy - 3 * u + Math.sin(t * 45) * 2 * u, 4 * u, 2.2 * u, -0.5, 0, Math.PI * 2);
        ctx.ellipse(fx + 2 * u, fy - 3 * u - Math.sin(t * 45) * 2 * u, 4 * u, 2.2 * u, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }

      if (showStars) {
        for (let i = 0; i < 3; i++) {
          const ang = t * 5 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(ang) * 22 * u;
          const sy = -36 * u + Math.sin(ang) * 6 * u;
          ctx.fillStyle = '#FFD533';
          ctx.strokeStyle = '#7A5200';
          ctx.lineWidth = Math.max(0.8, u * 1.2);
          ctx.beginPath();
          ctx.arc(sx, sy, 4 * u, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      if (showZzz) {
        ctx.fillStyle = '#D7F5FF';
        ctx.strokeStyle = '#1D4A66';
        ctx.lineWidth = Math.max(1, 1.5 * u);
        ctx.font = `900 ${Math.max(9, Math.round(13 * u))}px sans-serif`;
        ctx.textAlign = 'center';
        const zy = -34 * u - ((t * 14) % 18) * u;
        const alpha = 1 - ((t * 14) % 18) / 18;
        ctx.globalAlpha = Math.max(0.1, alpha);
        ctx.strokeText('Z', 16 * u, zy);
        ctx.fillText('Z', 16 * u, zy);
        ctx.font = `900 ${Math.max(7, Math.round(9.5 * u))}px sans-serif`;
        ctx.strokeText('z', 26 * u, zy + 7 * u);
        ctx.fillText('z', 26 * u, zy + 7 * u);
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Suppress unused warning
      void showRubberDuckBg;
      void spikeDark;
    }
  }

  global.CroCkYAnimator = CroCkYAnimator;
})(window);
