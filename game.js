/**
 * Wild River (G0169) — Core Game Loop, Physics, Collisions & HUD Controller
 */
(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const sound = new SoundEngine();

  // HUD elements
  const hudLevel = document.getElementById("hud-level");
  const hudHearts = document.getElementById("hud-hearts");
  const hudTimerLabel = document.getElementById("hud-timer-label");
  const hudTimer = document.getElementById("hud-timer");
  const hudScore = document.getElementById("hud-score");
  const hudStars = document.getElementById("hud-stars");
  const hudCurrent = document.getElementById("hud-current");
  const footerTip = document.getElementById("footer-tip");

  // Overlays
  const overlays = {
    menu: document.getElementById("overlay-menu"),
    levels: document.getElementById("overlay-levels"),
    pause: document.getElementById("overlay-pause"),
    win: document.getElementById("overlay-win"),
    lose: document.getElementById("overlay-lose"),
    victory: document.getElementById("overlay-victory")
  };

  const state = {
    mode: "MENU", // MENU | PLAYING | PAUSED | LEVEL_WIN | GAME_OVER | GAME_WIN
    levelIndex: 0,
    totalScore: 0,
    bestStars: LEVELS.map(() => 0),
    bestScores: LEVELS.map(() => 0),
    simTime: 0,
    elapsed: 0,
    timeLeft: null,
    lastTickSecond: null,
    starsCollected: 0,
    hitsTaken: 0,
    particles: [],
    waterSpecks: [],
    logs: [],
    stars: [],
    player: null
  };

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    boost: false
  };

  function createPlayer(level) {
    return {
      x: level.startX,
      y: RIVER_BOUNDS.riverBottom + 18,
      vx: 0,
      vy: 0,
      radius: 14,
      angle: 0,
      hp: 3,
      maxHp: 3,
      invulnTimer: 0,
      boostTimer: 0,
      boostCooldown: 0,
      boostMaxCooldown: 1.6,
      paddlePhase: 0
    };
  }

  function initWaterSpecks() {
    state.waterSpecks = [];
    for (let i = 0; i < 65; i++) {
      state.waterSpecks.push({
        x: Math.random() * RIVER_BOUNDS.width,
        y: RIVER_BOUNDS.riverTop + Math.random() * (RIVER_BOUNDS.riverBottom - RIVER_BOUNDS.riverTop),
        len: 8 + Math.random() * 14,
        alpha: 0.15 + Math.random() * 0.25
      });
    }
  }

  function loadLevel(index, resetRunScore = false) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    if (resetRunScore) {
      state.totalScore = 0;
    }
    const level = LEVELS[state.levelIndex];
    state.simTime = 0;
    state.elapsed = 0;
    state.timeLeft = level.timeLimit;
    state.lastTickSecond = level.timeLimit ? Math.ceil(level.timeLimit) : null;
    state.starsCollected = 0;
    state.hitsTaken = 0;
    state.particles = [];
    state.player = createPlayer(level);
    state.logs = level.logs.map((l) => ({ ...l }));
    state.stars = level.stars.map((s) => ({ ...s, collected: false }));

    initWaterSpecks();
    footerTip.textContent = level.tip;
    showOverlay(null);
    state.mode = "PLAYING";
    updateHUD();
  }

  function showOverlay(name) {
    Object.entries(overlays).forEach(([key, el]) => {
      if (key === name) el.classList.remove("hidden");
      else el.classList.add("hidden");
    });
  }

  function getLaneCurrent(lane, time) {
    const vx = lane.baseVx + Math.sin(time * lane.freq + lane.phase) * lane.ampVx;
    const vy = (lane.baseVy || 0) + Math.cos(time * lane.freq * 0.8 + lane.phase) * (lane.ampVy || 0);
    return { vx, vy };
  }

  function getCurrentAt(y, time) {
    const level = LEVELS[state.levelIndex];
    for (let i = 0; i < level.lanes.length; i++) {
      const lane = level.lanes[i];
      if (y >= lane.yStart && y <= lane.yEnd) {
        return getLaneCurrent(lane, time);
      }
    }
    return { vx: 0, vy: 0 };
  }

  function getShiftingRect(geom, time) {
    const offset = Math.sin(time * geom.freq + geom.phase) * geom.amp;
    let x = geom.baseX;
    let y = geom.y;
    let w = geom.w;
    const h = geom.h;

    if (geom.moveAxis === "x") {
      x = geom.baseX + offset;
    } else if (geom.moveAxis === "y") {
      y = geom.y + offset;
    } else if (geom.moveAxis === "w") {
      w = Math.max(40, geom.w + offset);
      x = geom.baseX + (geom.w - w) * 0.5;
    }
    return { x, y, w, h };
  }

  function spawnSplash(x, y, color = "rgba(224, 242, 254, 0.85)", count = 10, speed = 85) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.85);
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return {
      hit: dx * dx + dy * dy < cr * cr,
      dx,
      dy,
      closestX,
      closestY
    };
  }

  function resolveSolidRect(player, rect) {
    const res = circleIntersectsRect(player.x, player.y, player.radius, rect.x, rect.y, rect.w, rect.h);
    if (!res.hit) return false;

    const dist = Math.hypot(res.dx, res.dy);
    if (dist > 0.0001) {
      const nx = res.dx / dist;
      const ny = res.dy / dist;
      const overlap = player.radius - dist;
      player.x += nx * overlap;
      player.y += ny * overlap;
      const dot = player.vx * nx + player.vy * ny;
      if (dot < 0) {
        player.vx -= 1.35 * dot * nx;
        player.vy -= 1.35 * dot * ny;
      }
    } else {
      // Center inside rect fallback: push out vertically
      const topDist = Math.abs(player.y - rect.y);
      const botDist = Math.abs(rect.y + rect.h - player.y);
      if (topDist < botDist) {
        player.y = rect.y - player.radius;
      } else {
        player.y = rect.y + rect.h + player.radius;
      }
    }
    return true;
  }

  function applyDamage(player, pushX, pushY) {
    if (player.invulnTimer > 0 || state.mode !== "PLAYING") return;
    player.hp -= 1;
    state.hitsTaken += 1;
    player.invulnTimer = 1.15;
    player.vx += pushX;
    player.vy += pushY;
    sound.playHit();
    spawnSplash(player.x, player.y, "rgba(251, 113, 133, 0.9)", 16, 130);
    updateHUD();

    if (player.hp <= 0) {
      triggerLose("CAPSIZED!", "Your raft took too many impacts in the rapids.");
    }
  }

  function triggerLose(kicker, desc) {
    state.mode = "GAME_OVER";
    sound.playLose();
    document.getElementById("lose-kicker").textContent = kicker;
    document.getElementById("lose-title").textContent =
      kicker === "TIME UP!" ? "Missed the Window" : "Raft Capsized";
    document.getElementById("lose-desc").textContent = desc;
    showOverlay("lose");
  }

  function triggerWin() {
    const level = LEVELS[state.levelIndex];
    sound.playWin();

    const baseClear = 500 + level.id * 150;
    const starBonus = state.starsCollected * 150;
    const cleanBonus = state.hitsTaken === 0 ? 250 : 0;
    const timeBonus = level.timeLimit
      ? Math.max(0, Math.round(state.timeLeft * 12))
      : Math.max(0, Math.round((level.parTime - state.elapsed) * 10));

    const levelScore = baseClear + starBonus + cleanBonus + timeBonus;
    state.totalScore += levelScore;

    // Earn up to 3 stars (at least 1 for clearing; 3 if >=2 stars + clean or fast)
    let earnedStars = Math.max(1, state.starsCollected);
    if (state.hitsTaken === 0 && state.starsCollected >= 2) {
      earnedStars = 3;
    }
    state.bestStars[state.levelIndex] = Math.max(state.bestStars[state.levelIndex], earnedStars);
    state.bestScores[state.levelIndex] = Math.max(state.bestScores[state.levelIndex], levelScore);

    updateHUD();

    if (state.levelIndex === LEVELS.length - 1) {
      state.mode = "GAME_WIN";
      const totalEarnedStars = state.bestStars.reduce((a, b) => a + b, 0);
      document.getElementById("victory-stats").innerHTML = `
        <div class="summary-box"><div class="s-label">FINAL SCORE</div><div class="s-val">${state.totalScore}</div></div>
        <div class="summary-box"><div class="s-label">TOTAL STARS</div><div class="s-val">★ ${totalEarnedStars} / ${LEVELS.length * 3}</div></div>
        <div class="summary-box"><div class="s-label">FINAL TIME</div><div class="s-val">${state.elapsed.toFixed(1)}s</div></div>
        <div class="summary-box"><div class="s-label">CLEAN CROSSING</div><div class="s-val">${state.hitsTaken === 0 ? "YES (+250)" : `${state.hitsTaken} hit(s)`}</div></div>
      `;
      showOverlay("victory");
    } else {
      state.mode = "LEVEL_WIN";
      document.getElementById("win-title").textContent = `Level ${level.id}: ${level.name} Cleared!`;
      document.getElementById("win-subtitle").textContent =
        state.hitsTaken === 0
          ? "Flawless Clean Crossing! Zero hull damage."
          : "Dock reached safely — ready for the next sector.";
      document.getElementById("win-stats").innerHTML = `
        <div class="summary-box"><div class="s-label">LEVEL SCORE</div><div class="s-val">+${levelScore}</div></div>
        <div class="summary-box"><div class="s-label">STARS COLLECTED</div><div class="s-val">★ ${state.starsCollected} / 3</div></div>
        <div class="summary-box"><div class="s-label">CROSSING TIME</div><div class="s-val">${state.elapsed.toFixed(1)}s</div></div>
        <div class="summary-box"><div class="s-label">CLEAN BONUS</div><div class="s-val">${cleanBonus > 0 ? "+250" : "0"}</div></div>
      `;
      showOverlay("win");
    }
  }

  function update(dt) {
    state.simTime += dt;

    // Animate particles even during overlays for polish
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.mode !== "PLAYING") return;

    const level = LEVELS[state.levelIndex];
    const player = state.player;
    state.elapsed += dt;

    // Countdown handling (Levels 2-5)
    if (level.timeLimit !== null) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 5 && sec > 0 && sec !== state.lastTickSecond) {
        sound.playTick();
      }
      state.lastTickSecond = sec;
      if (state.timeLeft <= 0) {
        updateHUD();
        triggerLose("TIME UP!", "The river surge closed the channel before you could dock.");
        return;
      }
    }

    // Cooldowns
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);
    if (player.boostCooldown > 0) player.boostCooldown = Math.max(0, player.boostCooldown - dt);

    // Input direction
    let ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let iy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    const inputMag = Math.hypot(ix, iy);
    if (inputMag > 0) {
      ix /= inputMag;
      iy /= inputMag;
      player.paddlePhase += dt * 13;
      if (Math.random() < 0.35) {
        spawnSplash(player.x, player.y + 8, "rgba(186, 230, 253, 0.55)", 1, 25);
      }
    }

    // Power Stroke boost
    if (keys.boost && player.boostCooldown <= 0) {
      player.boostTimer = 0.34;
      player.boostCooldown = player.boostMaxCooldown;
      sound.playBoost();
      spawnSplash(player.x, player.y, "rgba(45, 212, 191, 0.85)", 8, 95);
    }

    const paddleAccel = player.boostTimer > 0 ? 1150 : 680;
    player.vx += ix * paddleAccel * dt;
    player.vy += iy * paddleAccel * dt;

    // Continuous changing river currents (only inside water zone)
    const inWater = player.y >= RIVER_BOUNDS.riverTop && player.y <= RIVER_BOUNDS.riverBottom;
    if (inWater) {
      const curr = getCurrentAt(player.y, state.simTime);
      // Blend velocity toward current drift + water drag
      player.vx += (curr.vx - player.vx * 0.65) * 2.2 * dt;
      player.vy += (curr.vy - player.vy * 0.65) * 2.2 * dt;
    } else {
      // Bank friction
      player.vx *= Math.pow(0.05, dt);
      player.vy *= Math.pow(0.05, dt);
    }

    // Whirlpool eddy forces
    for (const wp of level.whirlpools) {
      const dx = wp.x - player.x;
      const dy = wp.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < wp.r * 1.9 && dist > 1) {
        const strength = (1 - dist / (wp.r * 1.9)) * wp.pull;
        const nx = dx / dist;
        const ny = dy / dist;
        // Tangential swirl + gentle inward pull
        const tx = -ny * wp.spin;
        const ty = nx * wp.spin;
        player.vx += (nx * 0.45 + tx * 0.9) * strength * dt * 3.1;
        player.vy += (ny * 0.45 + ty * 0.9) * strength * dt * 3.1;
      }
    }

    // Speed cap
    const maxSpeed = player.boostTimer > 0 ? 330 : 235;
    const spd = Math.hypot(player.vx, player.vy);
    if (spd > maxSpeed) {
      player.vx = (player.vx / spd) * maxSpeed;
      player.vy = (player.vy / spd) * maxSpeed;
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Smooth raft orientation toward paddle/velocity
    if (inputMag > 0) {
      const targetAngle = Math.atan2(ix, -iy);
      let diff = targetAngle - player.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.angle += diff * Math.min(1, dt * 10);
    } else {
      player.angle *= Math.pow(0.25, dt);
    }

    // Horizontal canyon boundaries
    if (player.x < player.radius + 8) {
      player.x = player.radius + 8;
      player.vx = Math.max(0, player.vx);
    } else if (player.x > RIVER_BOUNDS.width - player.radius - 8) {
      player.x = RIVER_BOUNDS.width - player.radius - 8;
      player.vx = Math.min(0, player.vx);
    }

    // Bottom bank boundary
    if (player.y > RIVER_BOUNDS.height - player.radius - 8) {
      player.y = RIVER_BOUNDS.height - player.radius - 8;
      player.vy = Math.min(0, player.vy);
    }

    // Top bank & Safe Goal Dock check
    const dock = level.goalDock;
    const inDockX = player.x >= dock.x - 6 && player.x <= dock.x + dock.w + 6;
    if (player.y <= RIVER_BOUNDS.riverTop + 2) {
      if (inDockX) {
        triggerWin();
        return;
      } else {
        // Gentle shoreline bounce outside the goal dock
        player.y = RIVER_BOUNDS.riverTop + 2;
        player.vy = Math.max(15, player.vy);
      }
    }

    // Update drifting logs (they ride their lane's continuously changing current!)
    for (const log of state.logs) {
      const lane = level.lanes[log.laneIndex];
      const curr = getLaneCurrent(lane, state.simTime);
      log.x += curr.vx * 0.85 * dt;
      if (log.x > RIVER_BOUNDS.width + 20) {
        log.x = -log.w - 20;
      } else if (log.x + log.w < -20) {
        log.x = RIVER_BOUNDS.width + 20;
      }

      const logHit = circleIntersectsRect(player.x, player.y, player.radius - 1, log.x, log.y, log.w, log.h);
      if (logHit.hit) {
        const pushDirY = player.y < log.y + log.h / 2 ? -140 : 140;
        resolveSolidRect(player, log);
        applyDamage(player, curr.vx * 0.3, pushDirY);
      }
    }

    // Shifting stage geometry (sandbars & floodgates act as solid shifting walls)
    for (const geom of level.shiftingGeometry) {
      const rect = getShiftingRect(geom, state.simTime);
      resolveSolidRect(player, rect);
    }

    // Rock collisions
    for (const rock of level.rocks) {
      const dx = player.x - rock.x;
      const dy = player.y - rock.y;
      const dist = Math.hypot(dx, dy);
      const minDist = player.radius + rock.r - 2;
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        player.x = rock.x + nx * minDist;
        player.y = rock.y + ny * minDist;
        applyDamage(player, nx * 165, ny * 165);
      }
    }

    // Collect stars
    for (const star of state.stars) {
      if (!star.collected) {
        const d = Math.hypot(player.x - star.x, player.y - star.y);
        if (d < player.radius + 14) {
          star.collected = true;
          state.starsCollected += 1;
          sound.playStar();
          spawnSplash(star.x, star.y, "rgba(251, 191, 36, 0.9)", 12, 95);
          updateHUD();
        }
      }
    }

    // Move water specks along their lane's live current
    for (const sp of state.waterSpecks) {
      const curr = getCurrentAt(sp.y, state.simTime);
      sp.x += curr.vx * dt;
      sp.y += curr.vy * 0.4 * dt;
      if (sp.x > RIVER_BOUNDS.width + 20) sp.x = -20;
      if (sp.x < -20) sp.x = RIVER_BOUNDS.width + 20;
      if (sp.y < RIVER_BOUNDS.riverTop + 4) sp.y = RIVER_BOUNDS.riverBottom - 6;
      if (sp.y > RIVER_BOUNDS.riverBottom - 4) sp.y = RIVER_BOUNDS.riverTop + 6;
    }

    updateHUD();
  }

  function updateHUD() {
    const level = LEVELS[state.levelIndex];
    const player = state.player || { hp: 3, maxHp: 3, y: RIVER_BOUNDS.riverBottom };

    hudLevel.textContent = `${level.id} / ${LEVELS.length}`;
    hudHearts.textContent = "♥".repeat(Math.max(0, player.hp)) + "♡".repeat(Math.max(0, player.maxHp - player.hp));
    hudScore.textContent = String(state.totalScore);
    hudStars.textContent = `★ ${state.starsCollected} / 3`;

    if (level.timeLimit !== null) {
      hudTimerLabel.textContent = "COUNTDOWN";
      const t = state.timeLeft !== null ? state.timeLeft : level.timeLimit;
      hudTimer.textContent = `${t.toFixed(1)}s`;
      hudTimer.classList.toggle("warning", t <= 10 && state.mode === "PLAYING");
    } else {
      hudTimerLabel.textContent = "TIME";
      hudTimer.textContent = `${state.elapsed.toFixed(1)}s`;
      hudTimer.classList.remove("warning");
    }

    // Live current readout at player's vertical band
    const sampleY = Math.max(RIVER_BOUNDS.riverTop + 5, Math.min(RIVER_BOUNDS.riverBottom - 5, player.y));
    const curr = getCurrentAt(sampleY, state.simTime);
    const mag = Math.round(Math.hypot(curr.vx, curr.vy));
    if (mag < 16) {
      hudCurrent.textContent = "SLACK ↔";
    } else if (curr.vx >= 0) {
      hudCurrent.textContent = `EAST → ${mag}`;
    } else {
      hudCurrent.textContent = `← WEST ${mag}`;
    }
  }

  function render() {
    const level = LEVELS[state.levelIndex];
    const { width, height, riverTop, riverBottom } = RIVER_BOUNDS;

    ctx.clearRect(0, 0, width, height);
    RiverSprites.drawRiverBackdrop(ctx, width, height, riverTop, riverBottom, state.simTime);

    // Draw current lanes
    for (const lane of level.lanes) {
      const curr = getLaneCurrent(lane, state.simTime);
      RiverSprites.drawCurrentLane(ctx, lane, curr.vx, curr.vy, width, state.simTime);
    }

    // Draw water flow specks
    ctx.strokeStyle = "rgba(224, 242, 254, 0.35)";
    ctx.lineWidth = 1.5;
    for (const sp of state.waterSpecks) {
      ctx.globalAlpha = sp.alpha;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x + sp.len, sp.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Docks
    RiverSprites.drawDock(
      ctx,
      level.launchDock.x,
      level.launchDock.y,
      level.launchDock.w,
      level.launchDock.h,
      false,
      state.simTime
    );
    RiverSprites.drawDock(
      ctx,
      level.goalDock.x,
      level.goalDock.y,
      level.goalDock.w,
      level.goalDock.h,
      true,
      state.simTime
    );

    // Whirlpools
    for (const wp of level.whirlpools) {
      RiverSprites.drawWhirlpool(ctx, wp, state.simTime);
    }

    // Shifting stage geometry
    for (const geom of level.shiftingGeometry) {
      const rect = getShiftingRect(geom, state.simTime);
      RiverSprites.drawShiftingGeometry(ctx, geom, rect, state.simTime);
    }

    // Rocks & drifting logs
    for (const rock of level.rocks) {
      RiverSprites.drawRock(ctx, rock, state.simTime);
    }
    for (const log of state.logs) {
      RiverSprites.drawLog(ctx, log);
    }

    // Stars
    for (const star of state.stars) {
      RiverSprites.drawStar(ctx, star, state.simTime);
    }

    // Player raft
    if (state.player) {
      RiverSprites.drawRaft(ctx, state.player, state.simTime);
    }

    // Particles
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function populateLevelSelect() {
    const grid = document.getElementById("level-grid");
    grid.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const stars = state.bestStars[idx];
      const starText = "★".repeat(stars) + "☆".repeat(3 - stars);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.innerHTML = `
        <div class="lvl-num">SECTOR ${lvl.id}</div>
        <div class="lvl-name">${lvl.name}</div>
        <div class="lvl-meta">${lvl.subtitle}<br/>${lvl.timeLimit ? `Timer: ${lvl.timeLimit}s` : "Untimed Warm-up"}</div>
        <div class="lvl-stars">${starText}</div>
      `;
      card.addEventListener("click", () => loadLevel(idx, idx === 0));
      grid.appendChild(card);
    });
  }

  function togglePause() {
    if (state.mode === "PLAYING") {
      state.mode = "PAUSED";
      const lvl = LEVELS[state.levelIndex];
      document.getElementById("pause-level-name").textContent = `Level ${lvl.id}: ${lvl.name}`;
      document.getElementById("pause-level-desc").textContent = lvl.subtitle;
      showOverlay("pause");
    } else if (state.mode === "PAUSED") {
      state.mode = "PLAYING";
      showOverlay(null);
    }
  }

  // Keyboard Listeners
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    if (code === "ArrowUp" || code === "KeyW") keys.up = true;
    if (code === "ArrowDown" || code === "KeyS") keys.down = true;
    if (code === "ArrowLeft" || code === "KeyA") keys.left = true;
    if (code === "ArrowRight" || code === "KeyD") keys.right = true;
    if (code === "Space" || code === "ShiftLeft" || code === "ShiftRight") keys.boost = true;

    if (code === "KeyR" && (state.mode === "PLAYING" || state.mode === "PAUSED" || state.mode === "GAME_OVER")) {
      loadLevel(state.levelIndex, false);
    }
    if (code === "KeyP" || code === "Escape") {
      if (state.mode === "PLAYING" || state.mode === "PAUSED") {
        togglePause();
      }
    }
    if (code === "KeyM") {
      const muted = sound.toggleMute();
      document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    if (code === "ArrowUp" || code === "KeyW") keys.up = false;
    if (code === "ArrowDown" || code === "KeyS") keys.down = false;
    if (code === "ArrowLeft" || code === "KeyA") keys.left = false;
    if (code === "ArrowRight" || code === "KeyD") keys.right = false;
    if (code === "Space" || code === "ShiftLeft" || code === "ShiftRight") keys.boost = false;
  });

  // Touch / on-screen D-pad controls
  document.querySelectorAll(".pad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const setKey = (val) => {
      keys[dir] = val;
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      setKey(true);
    });
    btn.addEventListener("pointerup", () => setKey(false));
    btn.addEventListener("pointerleave", () => setKey(false));
    btn.addEventListener("pointercancel", () => setKey(false));
  });

  // UI Button bindings
  document.getElementById("btn-play").addEventListener("click", () => loadLevel(0, true));
  document.getElementById("btn-open-levels").addEventListener("click", () => {
    populateLevelSelect();
    showOverlay("levels");
  });
  document.getElementById("btn-levels").addEventListener("click", () => {
    state.mode = "MENU";
    populateLevelSelect();
    showOverlay("levels");
  });
  document.getElementById("btn-close-levels").addEventListener("click", () => showOverlay("menu"));
  document.getElementById("btn-pause").addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-mute").addEventListener("click", () => {
    const muted = sound.toggleMute();
    document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
  });
  document.getElementById("btn-restart").addEventListener("click", () => {
    loadLevel(state.levelIndex, false);
  });
  document.getElementById("btn-pause-restart").addEventListener("click", () => {
    loadLevel(state.levelIndex, false);
  });
  document.getElementById("btn-pause-menu").addEventListener("click", () => {
    state.mode = "MENU";
    showOverlay("menu");
  });
  document.getElementById("btn-next-level").addEventListener("click", () => {
    loadLevel(state.levelIndex + 1, false);
  });
  document.getElementById("btn-win-replay").addEventListener("click", () => {
    loadLevel(state.levelIndex, false);
  });
  document.getElementById("btn-retry").addEventListener("click", () => {
    loadLevel(state.levelIndex, false);
  });
  document.getElementById("btn-lose-menu").addEventListener("click", () => {
    state.mode = "MENU";
    showOverlay("menu");
  });
  document.getElementById("btn-play-again").addEventListener("click", () => {
    loadLevel(0, true);
  });
  document.getElementById("btn-victory-levels").addEventListener("click", () => {
    populateLevelSelect();
    showOverlay("levels");
  });

  // Main animation loop
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  // Initialize background preview on menu
  state.player = createPlayer(LEVELS[0]);
  state.logs = LEVELS[0].logs.map((l) => ({ ...l }));
  state.stars = LEVELS[0].stars.map((s) => ({ ...s, collected: false }));
  initWaterSpecks();
  updateHUD();
  requestAnimationFrame(frame);
})();
