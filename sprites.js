/**
 * Procedural 2D sprite & environment renderer for Wild River.
 */
const RiverSprites = {
  drawRiverBackdrop(ctx, width, height, riverTop, riverBottom, time) {
    // Top bank (Safe Goal Bank)
    const topGrad = ctx.createLinearGradient(0, 0, 0, riverTop);
    topGrad.addColorStop(0, "#1d4d2f");
    topGrad.addColorStop(0.75, "#2d6a3e");
    topGrad.addColorStop(1, "#a78b5b");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, riverTop);

    // Bottom bank (Launch Bank)
    const botGrad = ctx.createLinearGradient(0, riverBottom, 0, height);
    botGrad.addColorStop(0, "#a78b5b");
    botGrad.addColorStop(0.2, "#2d6a3e");
    botGrad.addColorStop(1, "#183f26");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, riverBottom, width, height - riverBottom);

    // River water gradient
    const waterGrad = ctx.createLinearGradient(0, riverTop, 0, riverBottom);
    waterGrad.addColorStop(0, "#0c4a6e");
    waterGrad.addColorStop(0.5, "#0369a1");
    waterGrad.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, riverTop, width, riverBottom - riverTop);

    // Subtle shoreline foam
    ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wave = Math.sin(x * 0.04 + time * 2.4) * 2;
      if (x === 0) ctx.moveTo(x, riverTop + wave);
      else ctx.lineTo(x, riverTop + wave);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wave = Math.cos(x * 0.04 + time * 2.1) * 2;
      if (x === 0) ctx.moveTo(x, riverBottom + wave);
      else ctx.lineTo(x, riverBottom + wave);
    }
    ctx.stroke();

    // Decorative shoreline trees & reeds
    for (let x = 35; x < width; x += 95) {
      this._drawPine(ctx, x, 24, 15);
      this._drawPine(ctx, x + 42, height - 22, 14);
    }
  },

  _drawPine(ctx, x, y, r) {
    ctx.fillStyle = "#143822";
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#225e37";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#34804c";
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  },

  drawDock(ctx, x, y, w, h, isGoal, time) {
    // Pier shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(x + 3, y + 4, w, h);

    // Wooden planks
    ctx.fillStyle = isGoal ? "#92400e" : "#78350f";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    const planks = 7;
    const step = w / planks;
    ctx.beginPath();
    for (let i = 1; i < planks; i++) {
      ctx.moveTo(x + i * step, y);
      ctx.lineTo(x + i * step, y + h);
    }
    ctx.stroke();

    if (isGoal) {
      // Glowing safe landing beacon
      const pulse = 0.55 + Math.sin(time * 4) * 0.25;
      ctx.strokeStyle = `rgba(74, 222, 128, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);

      // Flagpole on dock
      const fx = x + w - 16;
      const fy = y + 8;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(fx, fy - 24, 3, 24);
      const flap = Math.sin(time * 6) * 3;
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.moveTo(fx + 3, fy - 24);
      ctx.lineTo(fx + 24, fy - 18 + flap);
      ctx.lineTo(fx + 3, fy - 11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ecfdf5";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SAFE DOCK", x + w / 2 - 8, y + h / 2 + 4);
    } else {
      ctx.fillStyle = "#fef3c7";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LAUNCH", x + w / 2, y + h / 2 + 4);
    }
  },

  drawCurrentLane(ctx, lane, currentVx, currentVy, width, time) {
    const h = lane.yEnd - lane.yStart;
    const speedMag = Math.hypot(currentVx, currentVy);
    const intensity = Math.min(1, speedMag / 170);

    // Subtle tinted band indicating current intensity
    ctx.fillStyle = `rgba(56, 189, 248, ${0.04 + intensity * 0.11})`;
    ctx.fillRect(0, lane.yStart, width, h);

    // Lane divider ripple
    ctx.strokeStyle = "rgba(186, 230, 253, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, lane.yStart);
    ctx.lineTo(width, lane.yStart);
    ctx.stroke();

    // Animated directional chevrons showing real-time current direction & speed
    if (speedMag > 6) {
      const angle = Math.atan2(currentVy, currentVx);
      const spacing = 120;
      const rows = Math.max(1, Math.floor(h / 46));
      const offset = ((time * currentVx) % spacing + spacing) % spacing;

      ctx.save();
      ctx.strokeStyle = `rgba(224, 242, 254, ${0.18 + intensity * 0.28})`;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let r = 0; r < rows; r++) {
        const cy = lane.yStart + ((r + 0.5) * h) / rows;
        for (let cx = offset - spacing; cx < width + spacing; cx += spacing) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-8, -6);
          ctx.lineTo(4, 0);
          ctx.lineTo(-8, 6);
          ctx.moveTo(2, -6);
          ctx.lineTo(14, 0);
          ctx.lineTo(2, 6);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }
  },

  drawShiftingGeometry(ctx, geom, rect, time) {
    const { x, y, w, h } = rect;
    if (w <= 1 || h <= 1) return;

    ctx.save();
    // Foam border
    ctx.fillStyle = "rgba(224, 242, 254, 0.35)";
    this._roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 12);
    ctx.fill();

    if (geom.kind === "sandbar") {
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, "#e7c98e");
      grad.addColorStop(1, "#b99252");
      ctx.fillStyle = grad;
      this._roundRect(ctx, x, y, w, h, 10);
      ctx.fill();

      ctx.strokeStyle = "#8a6732";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Sand ripples
      ctx.strokeStyle = "rgba(255, 248, 225, 0.35)";
      ctx.lineWidth = 1.5;
      for (let rx = x + 14; rx < x + w - 12; rx += 22) {
        ctx.beginPath();
        ctx.arc(rx, y + h * 0.5, 5, 0, Math.PI);
        ctx.stroke();
      }
    } else {
      // Floodgate / Stone Ridge
      const pulse = 0.7 + Math.sin(time * 5) * 0.2;
      ctx.fillStyle = "#475569";
      this._roundRect(ctx, x, y, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Hazard stripes
      ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
      for (let sx = x + 6; sx < x + w - 10; sx += 18) {
        ctx.fillRect(sx, y + 4, 8, h - 8);
      }
    }
    ctx.restore();
  },

  drawRock(ctx, rock, time) {
    const { x, y, r } = rock;
    ctx.save();
    // Whitewater wake ring around rock
    const foamR = r + 4 + Math.sin(time * 4 + x) * 1.5;
    ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, foamR, 0, Math.PI * 2);
    ctx.stroke();

    // Rock body
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Highlight facet
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },

  drawLog(ctx, log) {
    const { x, y, w, h } = log;
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    this._roundRect(ctx, x + 2, y + 4, w, h, 6);
    ctx.fill();

    // Bark body
    ctx.fillStyle = "#7c3f1d";
    this._roundRect(ctx, x, y, w, h, 6);
    ctx.fill();

    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wood grain lines
    ctx.strokeStyle = "#a16236";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h * 0.35);
    ctx.lineTo(x + w - 10, y + h * 0.35);
    ctx.moveTo(x + 16, y + h * 0.7);
    ctx.lineTo(x + w - 14, y + h * 0.7);
    ctx.stroke();

    // Cut ends
    ctx.fillStyle = "#d9a066";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + h / 2, 3.5, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawWhirlpool(ctx, wp, time) {
    ctx.save();
    ctx.translate(wp.x, wp.y);
    const dir = wp.spin >= 0 ? 1 : -1;
    ctx.rotate(time * 2.6 * dir);

    for (let ring = 3; ring >= 1; ring--) {
      const r = (wp.r * ring) / 3;
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.18 + (4 - ring) * 0.16})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 1.45);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(7, 36, 56, 0.75)";
    ctx.beginPath();
    ctx.arc(0, 0, wp.r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawStar(ctx, star, time) {
    if (star.collected) return;
    const bob = Math.sin(time * 4 + star.x * 0.05) * 3;
    const x = star.x;
    const y = star.y + bob;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2) * 0.15);

    // Glow halo
    ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    // 5-point star
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? 12 : 5.5;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  },

  drawRaft(ctx, player, time) {
    ctx.save();
    ctx.translate(player.x, player.y);

    // Invulnerability blink
    if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    ctx.rotate(player.angle);

    // Boost aura
    if (player.boostTimer > 0) {
      ctx.strokeStyle = "rgba(45, 212, 191, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, player.radius + 7, player.radius + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Water shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(2, 4, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kayak / Raft hull
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(15, -8, 13, 14);
    ctx.quadraticCurveTo(0, 23, -13, 14);
    ctx.quadraticCurveTo(-15, -8, 0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner deck
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath();
    ctx.ellipse(0, 1, 7.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated paddle
    const strokeAngle = Math.sin(player.paddlePhase) * 0.45;
    ctx.save();
    ctx.rotate(strokeAngle);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(-25, -4, 6, 8);
    ctx.fillRect(19, -4, 6, 8);
    ctx.restore();

    // Paddler helmet & lifevest
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(0, 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, 1, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Stamina / Boost cooldown bar subtly under player when recharging
    if (player.boostCooldown > 0) {
      const pct = 1 - Math.min(1, player.boostCooldown / player.boostMaxCooldown);
      ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
      ctx.fillRect(player.x - 16, player.y + 24, 32, 4);
      ctx.fillStyle = "#2dd4bf";
      ctx.fillRect(player.x - 16, player.y + 24, 32 * pct, 4);
    }
  },

  _roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
};

window.RiverSprites = RiverSprites;
