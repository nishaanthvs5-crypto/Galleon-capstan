// Rich procedural 2D cartoon renderer for Galleon Capstan
(function () {
  function drawRoundedRect(ctx, x, y, w, h, r) {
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

  // ==================== PLATFORMS ====================
  function drawPlatform(ctx, p, theme, time) {
    let shakeX = 0;
    let shakeY = 0;
    if (p.state === 'shaking') {
      shakeX = (Math.random() - 0.5) * 5;
      shakeY = (Math.random() - 0.5) * 3;
    }
    const x = p.x + shakeX;
    const y = p.y + shakeY;
    const w = p.w;
    const h = p.h;

    if (p.state === 'broken') {
      // Faint ghost outline showing it will respawn
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 160, 0.25)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 2, p.y + 2, w - 4, Math.min(h, 24) - 4);
      ctx.restore();
      return;
    }

    ctx.save();

    if (p.style === 'sand' || p.style === 'rock' || (theme === 'island' && !p.style)) {
      // Tropical island cliff / sandy ledge
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      if (p.style === 'sand' || !p.style) {
        grad.addColorStop(0, '#c89e5c');
        grad.addColorStop(0.25, '#8c6134');
        grad.addColorStop(1, '#4b331e');
      } else {
        grad.addColorStop(0, '#726a63');
        grad.addColorStop(0.35, '#4b4642');
        grad.addColorStop(1, '#2a2623');
      }
      drawRoundedRect(ctx, x, y, w, h, 8);
      ctx.fillStyle = grad;
      ctx.fill();

      // Top lush grass / sand rim
      ctx.fillStyle = p.style === 'rock' ? '#91877b' : '#4fa34d';
      drawRoundedRect(ctx, x, y, w, Math.min(12, h * 0.45), 6);
      ctx.fill();
      if (p.style !== 'rock') {
        ctx.fillStyle = '#7cd162';
        ctx.fillRect(x + 6, y + 1, w - 12, 4);
      }

      ctx.strokeStyle = '#24180f';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x, y, w, h, 8);
      ctx.stroke();

      // Subtle rock cracks
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.5;
      for (let gx = x + 32; gx < x + w - 20; gx += 58) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 16);
        ctx.lineTo(gx - 8, y + Math.min(h - 6, 36));
        ctx.stroke();
      }
    } else if (p.style === 'crumble') {
      // Cracked broken wooden planks
      const alpha = p.state === 'shaking' ? 0.92 : 1;
      ctx.globalAlpha = alpha;
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, theme === 'ghost' ? '#587872' : '#9c6638');
      grad.addColorStop(1, theme === 'ghost' ? '#2c403c' : '#573318');
      drawRoundedRect(ctx, x, y, w, h, 4);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#24140a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Diagonal crack lines & danger amber edge
      ctx.fillStyle = p.state === 'shaking' ? '#ff9447' : '#d89b42';
      ctx.fillRect(x + 2, y + 1, w - 4, 3);
      ctx.strokeStyle = '#1b0d05';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y);
      ctx.lineTo(x + w * 0.36, y + h * 0.55);
      ctx.lineTo(x + w * 0.28, y + h);
      ctx.moveTo(x + w * 0.68, y);
      ctx.lineTo(x + w * 0.62, y + h * 0.6);
      ctx.lineTo(x + w * 0.72, y + h);
      ctx.stroke();
    } else if (p.style === 'bridge') {
      // Rope suspension bridge planks (raised/lowered by capstan)
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#9a6635');
      grad.addColorStop(1, '#583519');
      drawRoundedRect(ctx, x, y, w, h, 3);
      ctx.fillStyle = grad;
      ctx.fill();
      // Plank seams
      ctx.strokeStyle = '#2d180a';
      ctx.lineWidth = 1.8;
      for (let px = x + 18; px < x + w; px += 20) {
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + h);
        ctx.stroke();
      }
      ctx.strokeStyle = '#c89d58';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.lineTo(x + w, y + 2);
      ctx.stroke();
      ctx.strokeStyle = '#241307';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x, y, w, h, 3);
      ctx.stroke();
    } else {
      // Standard galleon wooden deck / beam
      const topC = theme === 'ghost' ? '#4a6864' : theme === 'cargo' ? '#7a4b25' : theme === 'storm' ? '#6b4728' : '#a36b38';
      const midC = theme === 'ghost' ? '#2e4542' : theme === 'cargo' ? '#513018' : theme === 'storm' ? '#492e18' : '#734521';
      const botC = theme === 'ghost' ? '#1a2a28' : '#311a0b';

      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, topC);
      grad.addColorStop(0.28, midC);
      grad.addColorStop(1, botC);

      drawRoundedRect(ctx, x, y, w, h, 5);
      ctx.fillStyle = grad;
      ctx.fill();

      // Sunlit / rim top highlight
      ctx.fillStyle = theme === 'ghost' ? 'rgba(130, 255, 220, 0.28)' : 'rgba(255, 220, 155, 0.28)';
      ctx.fillRect(x + 3, y + 2, w - 6, 4);

      // Wood grain horizontal lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.lineWidth = 1.4;
      for (let py = y + 18; py < y + h - 4; py += 18) {
        ctx.beginPath();
        ctx.moveTo(x + 2, py);
        ctx.lineTo(x + w - 2, py);
        ctx.stroke();
      }
      // Vertical plank joints & iron nails
      for (let px = x + 46; px < x + w - 12; px += 64) {
        ctx.beginPath();
        ctx.moveTo(px, y + 2);
        ctx.lineTo(px, y + Math.min(h, 36));
        ctx.stroke();
        ctx.fillStyle = '#221812';
        ctx.beginPath();
        ctx.arc(px - 6, y + 10, 2, 0, Math.PI * 2);
        ctx.arc(px + 6, y + 10, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Deck railing posts on tall deck sections
      if (p.railing && h >= 40) {
        ctx.fillStyle = theme === 'ghost' ? '#3a5450' : '#5e391b';
        ctx.strokeStyle = '#1f1006';
        ctx.lineWidth = 1.5;
        ctx.fillRect(x + 8, y - 34, w - 16, 7);
        ctx.strokeRect(x + 8, y - 34, w - 16, 7);
        for (let rx = x + 16; rx < x + w - 12; rx += 58) {
          ctx.fillRect(rx - 4, y - 34, 8, 34);
          ctx.strokeRect(rx - 4, y - 34, 8, 34);
        }
      }

      // Brass/iron corner bolts for crates
      if (p.style === 'crate') {
        ctx.strokeStyle = '#2d180a';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 5);
        ctx.lineTo(x + w - 5, y + h - 5);
        ctx.moveTo(x + w - 5, y + 5);
        ctx.lineTo(x + 5, y + h - 5);
        ctx.stroke();
      }

      ctx.strokeStyle = '#1d0f06';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x, y, w, h, 5);
      ctx.stroke();
    }

    // Subtle shimmer on moving platforms
    if (p.move && p.state !== 'broken') {
      ctx.fillStyle = 'rgba(255, 224, 130, 0.2)';
      const glintX = x + ((time * 60) % (w + 40)) - 20;
      ctx.fillRect(Math.max(x, glintX), y + 1, Math.min(20, x + w - Math.max(x, glintX)), 3);
    }

    ctx.restore();
  }

  // ==================== ROPE / LADDER ====================
  function drawRope(ctx, r, theme, time) {
    ctx.save();
    const sway = Math.sin(time * 2 + r.x * 0.02) * 1.5;
    // Anchor ring at top
    ctx.fillStyle = '#3f3d3b';
    ctx.strokeStyle = '#171514';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Thick braided hemp rope
    ctx.strokeStyle = theme === 'ghost' ? '#58786e' : '#b89054';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.quadraticCurveTo(r.x + sway, r.y + r.h * 0.5, r.x, r.y + r.h);
    ctx.stroke();

    // Twisted rope stripes
    ctx.strokeStyle = theme === 'ghost' ? '#2c423c' : '#6b4d22';
    ctx.lineWidth = 2;
    for (let y = r.y + 8; y < r.y + r.h - 4; y += 12) {
      ctx.beginPath();
      ctx.moveTo(r.x - 3, y);
      ctx.lineTo(r.x + 3, y + 6);
      ctx.stroke();
    }

    // Tied knot at bottom
    ctx.fillStyle = theme === 'ghost' ? '#4a6860' : '#9c733a';
    ctx.strokeStyle = '#2c1c0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r.x, r.y + r.h, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // ==================== COIN (Animated spinning gold doubloon) ====================
  function drawCoin(ctx, c, time) {
    if (c.collected) return;
    ctx.save();
    const bob = Math.sin(time * 3.8 + c.phase) * 5;
    const cx = c.x;
    const cy = c.y + bob;
    const spin = Math.cos(time * 3.6 + c.phase);
    const scaleX = Math.max(0.18, Math.abs(spin));

    // Soft golden glow halo
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 26);
    halo.addColorStop(0, 'rgba(255, 224, 96, 0.72)');
    halo.addColorStop(0.5, 'rgba(255, 190, 40, 0.25)');
    halo.addColorStop(1, 'rgba(255, 190, 40, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();

    // Coin body
    ctx.translate(cx, cy);
    ctx.scale(scaleX, 1);

    const grad = ctx.createLinearGradient(-12, -12, 12, 12);
    grad.addColorStop(0, '#fff7a8');
    grad.addColorStop(0.45, '#ffd447');
    grad.addColorStop(1, '#c4810e');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#754603';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = 'rgba(255, 248, 196, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.stroke();

    // Tiny embossed skull/star emblem
    ctx.fillStyle = '#a06808';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(1.8, -1.5);
    ctx.lineTo(5.2, -1);
    ctx.lineTo(2.5, 1.5);
    ctx.lineTo(3.2, 5);
    ctx.lineTo(0, 3);
    ctx.lineTo(-3.2, 5);
    ctx.lineTo(-2.5, 1.5);
    ctx.lineTo(-5.2, -1);
    ctx.lineTo(-1.8, -1.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Occasional sparkle glint
    const glint = (Math.sin(time * 5.2 + c.phase * 2) + 1) * 0.5;
    if (glint > 0.78) {
      const s = (glint - 0.78) * 18;
      ctx.save();
      ctx.translate(cx + 8, cy - 8);
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.25, -s * 0.25);
      ctx.lineTo(s, 0);
      ctx.lineTo(s * 0.25, s * 0.25);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.25, s * 0.25);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-s * 0.25, -s * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // ==================== GALLEON CAPSTAN (Centerpiece Mechanism) ====================
  function drawCapstan(ctx, cap, time, nearPlayer, pushing) {
    ctx.save();
    const cx = cap.x;
    const baseY = cap.y;
    const prog = cap.progress; // 0..1
    const angle = cap.angle;
    const ghost = cap.theme === 'ghost';

    // 1. Anchor pulley beam & heavy moving rope connecting capstan to anchor
    if (typeof cap.anchorX === 'number') {
      const ax = cap.anchorX;
      const topY = cap.anchorTopY;
      const botY = cap.anchorBotY;
      const anchorY = botY - (botY - topY) * prog;

      // Overhead timber davit / pulley support
      ctx.fillStyle = ghost ? '#2a423e' : '#59361a';
      ctx.strokeStyle = '#1b0e06';
      ctx.lineWidth = 2;
      ctx.fillRect(ax - 10, topY - 46, 20, 44);
      ctx.strokeRect(ax - 10, topY - 46, 20, 44);
      ctx.fillRect(Math.min(cx, ax) - 10, topY - 46, Math.abs(cx - ax) + 20, 14);
      ctx.strokeRect(Math.min(cx, ax) - 10, topY - 46, Math.abs(cx - ax) + 20, 14);

      // Moving heavy anchor rope (dashed segments scroll smoothly as capstan turns!)
      const ropeScroll = (angle * 16) % 14;
      ctx.strokeStyle = ghost ? '#68a694' : '#c79a52';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(cx + 22, baseY - 46);
      ctx.lineTo(cx + 22, topY - 32);
      ctx.lineTo(ax, topY - 32);
      ctx.lineTo(ax, anchorY - 12);
      ctx.stroke();

      ctx.strokeStyle = ghost ? '#25423a' : '#6e4a1c';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -ropeScroll;
      ctx.beginPath();
      ctx.moveTo(cx + 22, baseY - 46);
      ctx.lineTo(cx + 22, topY - 32);
      ctx.lineTo(ax, topY - 32);
      ctx.lineTo(ax, anchorY - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pulley wheels
      [[cx + 22, topY - 32], [ax, topY - 32]].forEach(([px, py]) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle * 2.2);
        ctx.fillStyle = '#3d3936';
        ctx.strokeStyle = '#191716';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#b9934c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(8, 0);
        ctx.moveTo(0, -8); ctx.lineTo(0, 8);
        ctx.stroke();
        ctx.restore();
      });

      // Massive Iron Galleon Anchor
      drawAnchor(ctx, ax, anchorY, ghost, prog >= 1);
    }

    // 2. Capstan wooden deck pedestal
    ctx.fillStyle = ghost ? '#263834' : '#4b2c15';
    ctx.strokeStyle = '#1b0d05';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx - 44, baseY - 14, 88, 16, 4);
    ctx.fill();
    ctx.stroke();

    // 3. Back capstan bars (depth sorted behind drum)
    const numBars = 6;
    const barRadius = 62;
    for (let i = 0; i < numBars; i++) {
      const a = angle + (i * Math.PI * 2) / numBars;
      if (Math.sin(a) < 0) {
        drawCapstanBar(ctx, cx, baseY - 68, a, barRadius, ghost, pushing);
      }
    }

    // 4. Heavy wooden drum barrel with iron bands & wound rope coils
    const drumGrad = ctx.createLinearGradient(cx - 28, baseY - 78, cx + 28, baseY - 14);
    if (ghost) {
      drumGrad.addColorStop(0, '#2a4742');
      drumGrad.addColorStop(0.45, '#5b8a80');
      drumGrad.addColorStop(1, '#1e322e');
    } else {
      drumGrad.addColorStop(0, '#4f2b12');
      drumGrad.addColorStop(0.4, '#9b6333');
      drumGrad.addColorStop(1, '#3d200c');
    }
    drawRoundedRect(ctx, cx - 26, baseY - 82, 52, 70, 8);
    ctx.fillStyle = drumGrad;
    ctx.fill();
    ctx.strokeStyle = '#1b0d05';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Rotating vertical staves on drum
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(angle + (i * Math.PI * 2) / 6);
      const sx = cx + s * 22;
      if (Math.cos(angle + (i * Math.PI * 2) / 6) > -0.2) {
        ctx.beginPath();
        ctx.moveTo(sx, baseY - 78);
        ctx.lineTo(sx, baseY - 16);
        ctx.stroke();
      }
    }

    // Coiled rope winding up the drum as progress rises
    const coils = Math.max(2, Math.round(2 + prog * 5));
    for (let i = 0; i < coils; i++) {
      const ry = baseY - 22 - i * 6.5;
      ctx.strokeStyle = ghost ? '#68a694' : '#c99b52';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 25, ry);
      ctx.quadraticCurveTo(cx, ry + 4, cx + 25, ry);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 24, ry + 2.5);
      ctx.quadraticCurveTo(cx, ry + 6.5, cx + 24, ry + 2.5);
      ctx.stroke();
    }

    // Iron bands & brass capstan head
    ctx.fillStyle = '#33302f';
    ctx.fillRect(cx - 27, baseY - 62, 54, 6);
    ctx.fillRect(cx - 27, baseY - 22, 54, 6);

    const headGrad = ctx.createLinearGradient(cx - 32, baseY - 88, cx + 32, baseY - 70);
    headGrad.addColorStop(0, '#6e451e');
    headGrad.addColorStop(0.5, '#d6a449');
    headGrad.addColorStop(1, '#5a3614');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#1e1005';
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, cx - 32, baseY - 88, 64, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing compass jewel on top crown (glows green/gold when complete!)
    ctx.fillStyle = cap.done ? '#57f29d' : (nearPlayer || pushing ? '#ffe26a' : (ghost ? '#5fffdb' : '#d4a448'));
    ctx.beginPath();
    ctx.arc(cx, baseY - 89, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. Front capstan bars (depth sorted in front of drum)
    for (let i = 0; i < numBars; i++) {
      const a = angle + (i * Math.PI * 2) / numBars;
      if (Math.sin(a) >= 0) {
        drawCapstanBar(ctx, cx, baseY - 68, a, barRadius, ghost, pushing);
      }
    }

    // 6. Progress ring + Floating [E] prompt
    if (prog > 0 && !cap.done) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 11, 5, 0.85)';
      drawRoundedRect(ctx, cx - 36, baseY - 122, 72, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd447';
      drawRoundedRect(ctx, cx - 34, baseY - 120, Math.max(4, 68 * prog), 8, 4);
      ctx.fill();
      ctx.strokeStyle = '#d4a448';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, cx - 36, baseY - 122, 72, 12, 6);
      ctx.stroke();
      ctx.restore();
    }

    if (cap.done) {
      ctx.save();
      ctx.fillStyle = '#57f29d';
      ctx.font = 'bold 12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText('✓ ANCHOR LOCKED', cx, baseY - 108);
      ctx.restore();
    } else if (nearPlayer || pushing) {
      const bob = Math.sin(time * 6) * 3;
      const py = baseY - (prog > 0 ? 142 : 118) + bob;
      ctx.save();
      ctx.fillStyle = 'rgba(28, 16, 7, 0.94)';
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, cx - 54, py - 15, 108, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd447';
      ctx.font = 'bold 12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pushing ? 'KEEP HOLDING [E]' : 'HOLD [E] TURN', cx, py - 1);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCapstanBar(ctx, cx, cy, angle, radius, ghost, pushing) {
    const endX = cx + Math.cos(angle) * radius;
    const endY = cy + Math.sin(angle) * 9;
    ctx.save();
    ctx.strokeStyle = '#1d0f05';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 18, cy);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = pushing ? '#e0a952' : (ghost ? '#4e7870' : '#b87f44');
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 18, cy);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Brass handle cap
    ctx.fillStyle = '#ffd447';
    ctx.beginPath();
    ctx.arc(endX, endY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAnchor(ctx, x, y, ghost, locked) {
    ctx.save();
    ctx.translate(x, y);
    if (locked) {
      ctx.shadowColor = 'rgba(110, 255, 175, 0.55)';
      ctx.shadowBlur = 12;
    }
    const iron = ghost ? '#4d7a72' : '#4a4e54';
    const rim = '#181a1c';

    ctx.strokeStyle = rim;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    // Shank
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 32);
    ctx.stroke();
    // Cross stock
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(22, -2);
    ctx.stroke();
    // Curved arms
    ctx.beginPath();
    ctx.arc(0, 12, 24, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = iron;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(22, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 12, 24, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // Fluke tips
    ctx.fillStyle = iron;
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    [-1, 1].forEach(dir => {
      ctx.beginPath();
      ctx.moveTo(dir * 20, 24);
      ctx.lineTo(dir * 30, 14);
      ctx.lineTo(dir * 22, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Top ring
    ctx.strokeStyle = locked ? '#ffd447' : '#8a8e94';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -18, 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // ==================== KEYS, DOORS, GATES, TRAPS ====================
  function drawKey(ctx, k, time) {
    if (k.collected) return;
    const bob = Math.sin(time * 4 + k.x * 0.01) * 5;
    ctx.save();
    ctx.translate(k.x, k.y + bob);

    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
    glow.addColorStop(0, 'rgba(255, 224, 110, 0.75)');
    glow.addColorStop(1, 'rgba(255, 224, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(Math.sin(time * 2.5) * 0.14);
    ctx.strokeStyle = '#5c3804';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.moveTo(-1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(9, 0); ctx.lineTo(9, 7);
    ctx.moveTo(14, 0); ctx.lineTo(14, 5);
    ctx.stroke();

    ctx.strokeStyle = '#ffd952';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.moveTo(-1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(9, 0); ctx.lineTo(9, 7);
    ctx.moveTo(14, 0); ctx.lineTo(14, 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawDoor(ctx, d, nearPlayer, hasKey, time) {
    if (d.open) return;
    ctx.save();
    const x = d.x;
    const y = d.y - d.openOffset;
    const w = d.w;
    const h = d.h;

    if (d.kind === 'gate') {
      // Heavy iron-and-timber portcullis gate linked to capstan
      ctx.fillStyle = '#3f2818';
      ctx.strokeStyle = '#1b0d05';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = '#5a5a5e';
      for (let gx = x + 6; gx < x + w - 4; gx += 12) {
        ctx.fillRect(gx, y, 5, h);
      }
      ctx.fillStyle = '#2b2826';
      ctx.fillRect(x - 2, y + 12, w + 4, 8);
      ctx.fillRect(x - 2, y + h - 22, w + 4, 8);
    } else {
      // Locked wooden treasure door requiring key
      const grad = ctx.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, '#5a3214');
      grad.addColorStop(0.5, '#8c5324');
      grad.addColorStop(1, '#47250e');
      drawRoundedRect(ctx, x, y, w, h, 4);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#d4a448';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Big brass padlock
      ctx.fillStyle = '#ffd447';
      ctx.strokeStyle = '#4d3006';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x + w / 2 - 10, y + h / 2 - 6, 20, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2 - 7, 6, Math.PI, 0);
      ctx.stroke();

      if (nearPlayer) {
        const bob = Math.sin(time * 6) * 2.5;
        ctx.fillStyle = 'rgba(28, 16, 7, 0.92)';
        ctx.strokeStyle = hasKey ? '#57f29d' : '#ff9f5a';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, x + w / 2 - 52, y - 34 + bob, 104, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = hasKey ? '#57f29d' : '#ffcf8f';
        ctx.font = 'bold 11px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hasKey ? '[E] UNLOCK' : 'KEY NEEDED', x + w / 2, y - 22 + bob);
      }
    }
    ctx.restore();
  }

  function drawTrap(ctx, t, time) {
    ctx.save();
    if (t.kind === 'spikes') {
      const count = Math.max(2, Math.floor(t.w / 16));
      const sw = t.w / count;
      ctx.fillStyle = '#b4bcc2';
      ctx.strokeStyle = '#26292e';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < count; i++) {
        const sx = t.x + i * sw;
        ctx.beginPath();
        ctx.moveTo(sx, t.y + t.h);
        ctx.lineTo(sx + sw / 2, t.y);
        ctx.lineTo(sx + sw, t.y + t.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (t.kind === 'blade') {
      const cx = t.cx;
      const cy = t.cy;
      const r = t.r;
      ctx.translate(cx, cy);
      ctx.rotate(time * 7.2);
      ctx.fillStyle = '#9aa3aa';
      ctx.strokeStyle = '#232629';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const teeth = 10;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? r : r * 0.68;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = t.spectral ? '#4ef2ca' : '#c93a2b';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (t.kind === 'pendulum') {
      // Swinging anchor axe pendulum
      ctx.strokeStyle = '#383430';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(t.pivotX, t.pivotY);
      ctx.lineTo(t.bobX, t.bobY);
      ctx.stroke();
      ctx.fillStyle = '#5c5854';
      ctx.beginPath();
      ctx.arc(t.pivotX, t.pivotY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(t.bobX, t.bobY);
      ctx.rotate(t.angle);
      ctx.fillStyle = t.spectral ? '#58e2c4' : '#aab2b8';
      ctx.strokeStyle = '#1f2326';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.quadraticCurveTo(0, 26, 22, -6);
      ctx.quadraticCurveTo(0, 6, -22, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==================== BARRELS & FALLING CRATES ====================
  function drawBarrel(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle || 0);
    const r = b.r || 18;
    const grad = ctx.createRadialGradient(-4, -5, 3, 0, 0, r);
    grad.addColorStop(0, '#b87b44');
    grad.addColorStop(1, '#5d3414');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#241206';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iron hoop + wooden slats
    ctx.strokeStyle = '#2e2b29';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r + 4, -5); ctx.lineTo(r - 4, -5);
    ctx.moveTo(-r + 4, 5); ctx.lineTo(r - 4, 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawFallingCrate(ctx, fc) {
    ctx.save();
    let sx = 0;
    if (fc.state === 'warn') {
      sx = (Math.random() - 0.5) * 6;
      // Subtle warning shadow stripe below
      ctx.fillStyle = 'rgba(255, 110, 60, 0.22)';
      ctx.fillRect(fc.x + 4, fc.y + fc.h, fc.w - 8, 220);
    }
    const x = fc.x + sx;
    const y = fc.y;
    const grad = ctx.createLinearGradient(x, y, x, y + fc.h);
    grad.addColorStop(0, '#9c622e');
    grad.addColorStop(1, '#573114');
    drawRoundedRect(ctx, x, y, fc.w, fc.h, 4);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#241307';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + fc.w - 6, y + fc.h - 6);
    ctx.moveTo(x + fc.w - 6, y + 6); ctx.lineTo(x + 6, y + fc.h - 6);
    ctx.stroke();
    ctx.restore();
  }

  // ==================== GHOST PIRATE ====================
  function drawGhost(ctx, g, time) {
    ctx.save();
    const bob = Math.sin(time * 3.8 + g.phase) * 7;
    const cx = g.x;
    const cy = g.y + bob;
    const dir = g.vx >= 0 ? 1 : -1;

    // Spectral aura
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
    aura.addColorStop(0, 'rgba(92, 255, 220, 0.45)');
    aura.addColorStop(1, 'rgba(40, 200, 170, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.scale(dir, 1);
    ctx.globalAlpha = 0.88;

    // Tattered floating coat
    const coatGrad = ctx.createLinearGradient(0, -24, 0, 28);
    coatGrad.addColorStop(0, '#72ffe0');
    coatGrad.addColorStop(0.55, '#2fa894');
    coatGrad.addColorStop(1, 'rgba(20, 90, 82, 0.08)');
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(-18, 16, -20, 26);
    ctx.lineTo(-10, 18);
    ctx.lineTo(-3, 28);
    ctx.lineTo(5, 19);
    ctx.lineTo(13, 27);
    ctx.lineTo(16, 12);
    ctx.quadraticCurveTo(18, -6, 12, -12);
    ctx.closePath();
    ctx.fill();

    // Spectral skull head
    ctx.fillStyle = '#d9fff6';
    ctx.strokeStyle = '#1d5e54';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -16, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = '#072b26';
    ctx.beginPath();
    ctx.ellipse(4, -17, 3, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(-2, -17, 2.4, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#80ffe8';
    ctx.beginPath();
    ctx.arc(4.5, -17, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Ghostly tricorne hat
    ctx.fillStyle = '#1d4d48';
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.quadraticCurveTo(0, -39, 18, -22);
    ctx.quadraticCurveTo(0, -19, -18, -22);
    ctx.fill();

    // Spectral cutlass
    ctx.strokeStyle = '#9efff0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.quadraticCurveTo(28, -4, 30, -18);
    ctx.stroke();

    ctx.restore();
  }

  // ==================== PIRATE CAPTAIN BOSS ====================
  function drawBoss(ctx, boss, time) {
    if (boss.defeated) return;
    ctx.save();
    const cx = boss.x + boss.w / 2;
    const by = boss.y + boss.h;
    const dir = boss.facing || -1;

    if (boss.invuln > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, by, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, by);
    const squash = boss.state === 'dizzy' ? 0.92 : (boss.state === 'windup' ? 0.88 : 1);
    ctx.scale(dir, squash);

    const stride = boss.state === 'charge' ? Math.sin(time * 18) * 14 : Math.sin(time * 6) * 5;

    // Heavy boots
    ctx.fillStyle = '#23160f';
    ctx.fillRect(-16 - stride * 0.6, -24, 15, 24);
    ctx.fillRect(4 + stride * 0.6, -24, 15, 24);

    // Grand crimson captain coat
    const coatGrad = ctx.createLinearGradient(-26, -74, 26, -20);
    coatGrad.addColorStop(0, '#b52218');
    coatGrad.addColorStop(1, '#5e0f0a');
    drawRoundedRect(ctx, -28, -76, 56, 56, 12);
    ctx.fillStyle = coatGrad;
    ctx.fill();
    ctx.strokeStyle = '#260805';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gold epaulets & sash
    ctx.fillStyle = '#ffd447';
    ctx.fillRect(-31, -76, 14, 10);
    ctx.fillRect(17, -76, 14, 10);
    ctx.fillRect(-26, -38, 52, 8);
    ctx.fillStyle = '#3b2410';
    ctx.fillRect(-6, -40, 12, 12);
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 2;
    ctx.strokeRect(-6, -40, 12, 12);

    // Head + fierce beard
    ctx.fillStyle = '#e8b389';
    ctx.strokeStyle = '#331c0e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -90, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#241a15';
    ctx.beginPath();
    ctx.moveTo(-18, -88);
    ctx.quadraticCurveTo(0, -64, 18, -88);
    ctx.quadraticCurveTo(0, -78, -18, -88);
    ctx.fill();

    // Eyepatch & glowing angry eye
    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.ellipse(-6, -93, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = boss.state === 'dizzy' ? '#ffe26a' : '#ff4d3d';
    ctx.beginPath();
    ctx.arc(8, -93, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Huge Tricorne Hat with white plume
    ctx.fillStyle = '#1e1917';
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-34, -104);
    ctx.quadraticCurveTo(0, -134, 34, -104);
    ctx.quadraticCurveTo(0, -96, -34, -104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(-20, -118, 12, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Cutlass arm
    const swordSwing = boss.state === 'charge' ? 0.35 : (boss.state === 'windup' ? -1.1 : -0.2);
    ctx.save();
    ctx.translate(22, -62);
    ctx.rotate(swordSwing);
    ctx.strokeStyle = '#dce4ea';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -8, 42, -24);
    ctx.stroke();
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-2, -6); ctx.lineTo(8, 8);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Dizzy stars indicator (clear stomp vulnerability cue!)
    if (boss.state === 'dizzy') {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const a = time * 5.2 + (i * Math.PI * 2) / 3;
        const sx = cx + Math.cos(a) * 26;
        const sy = boss.y - 28 + Math.sin(a) * 8;
        ctx.fillStyle = '#ffe55c';
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe55c';
      ctx.font = 'bold 12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('JUMP ON HEAD!', cx, boss.y - 46);
      ctx.restore();
    }
  }

  // ==================== TREASURE CHEST (Level 5 Goal!) ====================
  function drawTreasureChest(ctx, ch, time, nearPlayer) {
    ctx.save();
    const x = ch.x;
    const y = ch.y;
    const w = 74;
    const h = 48;

    // Golden god rays when opened or ready
    if (ch.opened || nearPlayer) {
      const rayAlpha = ch.opened ? 0.35 : 0.14;
      ctx.save();
      ctx.translate(x, y - 16);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 6 + Math.sin(time + i) * 0.02);
        ctx.fillStyle = `rgba(255, 224, 96, ${rayAlpha})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -120);
        ctx.lineTo(14, -120);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Chest base
    const grad = ctx.createLinearGradient(x - w / 2, y - h, x + w / 2, y);
    grad.addColorStop(0, '#9c5a22');
    grad.addColorStop(1, '#4c260a');
    drawRoundedRect(ctx, x - w / 2, y - h * 0.65, w, h * 0.65, 6);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Overflowing gold mound inside if opened
    if (ch.openAmt > 0.05) {
      ctx.fillStyle = '#ffd447';
      ctx.beginPath();
      ctx.ellipse(x, y - h * 0.64, w * 0.42, 14 * ch.openAmt, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ff5782';
      ctx.beginPath(); ctx.arc(x - 10, y - h * 0.68, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#52e8ff';
      ctx.beginPath(); ctx.arc(x + 12, y - h * 0.69, 4, 0, Math.PI * 2); ctx.fill();
    }

    // Hinged lid
    ctx.save();
    ctx.translate(x - w / 2, y - h * 0.65);
    ctx.rotate(-ch.openAmt * 1.15);
    const lidGrad = ctx.createLinearGradient(0, -24, 0, 0);
    lidGrad.addColorStop(0, '#b56d2c');
    lidGrad.addColorStop(1, '#61330f');
    drawRoundedRect(ctx, 0, -22, w, 24, 9);
    ctx.fillStyle = lidGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Center clasp
    ctx.fillStyle = '#ffd447';
    ctx.strokeStyle = '#5e3c05';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, x - 9, y - h * 0.68, 18, 16, 3);
    ctx.fill();
    ctx.stroke();

    if (nearPlayer && !ch.opened) {
      const bob = Math.sin(time * 6) * 3;
      ctx.fillStyle = 'rgba(28, 16, 7, 0.95)';
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x - 62, y - 92 + bob, 124, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd447';
      ctx.font = 'bold 12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('[E] OPEN TREASURE', x, y - 78 + bob);
    }
    ctx.restore();
  }

  // ==================== EXIT PORTAL / GANGPLANK ARCH ====================
  function drawExit(ctx, ex, ready, time) {
    ctx.save();
    const x = ex.x;
    const y = ex.y;
    const bob = Math.sin(time * 3.5) * 4;

    // Glow pillar behind ship wheel / archway
    const glow = ctx.createRadialGradient(x, y - 40, 8, x, y - 40, 62);
    glow.addColorStop(0, ready ? 'rgba(92, 255, 168, 0.5)' : 'rgba(255, 200, 90, 0.28)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 40, 62, 0, Math.PI * 2);
    ctx.fill();

    // Wooden arch posts
    ctx.fillStyle = '#5e3819';
    ctx.strokeStyle = '#1d0f05';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 34, y - 82, 10, 82);
    ctx.strokeRect(x - 34, y - 82, 10, 82);
    ctx.fillRect(x + 24, y - 82, 10, 82);
    ctx.strokeRect(x + 24, y - 82, 10, 82);
    drawRoundedRect(ctx, x - 40, y - 92, 80, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Spinning golden ship's wheel inside exit
    ctx.save();
    ctx.translate(x, y - 42);
    ctx.rotate(time * (ready ? 1.4 : 0.35));
    ctx.strokeStyle = ready ? '#ffd447' : '#9c7d48';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 27, Math.sin(a) * 27);
      ctx.stroke();
    }
    ctx.fillStyle = ready ? '#57f29d' : '#c99b52';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Label banner
    ctx.fillStyle = 'rgba(25, 14, 6, 0.9)';
    ctx.strokeStyle = ready ? '#57f29d' : '#ffd447';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, x - 42, y - 122 + bob, 84, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ready ? '#57f29d' : '#ffd447';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ready ? 'EXIT ★' : 'NEED 5 COINS', x, y - 111 + bob);
    ctx.restore();
  }

  // ==================== MAIN PIRATE CHARACTER (All 8+ Animations!) ====================
  function drawPirate(ctx, p, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const by = p.y + p.h;

    // Ground shadow
    if (p.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, by, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hurt blink
    if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0 && p.anim !== 'victory') {
      ctx.globalAlpha = 0.55;
    }

    ctx.translate(cx, by);

    // Squash & stretch for jump/land/victory
    let scaleX = 1;
    let scaleY = 1;
    if (p.anim === 'land') {
      scaleX = 1.2;
      scaleY = 0.82;
    } else if (p.anim === 'jump') {
      scaleX = 0.9;
      scaleY = 1.12;
    } else if (p.anim === 'coin') {
      scaleX = 1.06;
      scaleY = 1.06;
    }

    const facing = p.facing || 1;
    ctx.scale(facing * scaleX, scaleY);

    const t = p.animTime || time;
    let lean = 0;
    let bobY = 0;
    let legL = 0;
    let legR = 0;
    let armL = 0;
    let armR = 0;

    if (p.anim === 'walk') {
      legL = Math.sin(t * 11) * 10;
      legR = -legL;
      armL = -Math.sin(t * 11) * 0.55;
      armR = -armL;
      bobY = -Math.abs(Math.sin(t * 11)) * 3;
      lean = 0.06;
    } else if (p.anim === 'run') {
      legL = Math.sin(t * 16) * 14;
      legR = -legL;
      armL = -Math.sin(t * 16) * 0.9;
      armR = -armL;
      bobY = -Math.abs(Math.sin(t * 16)) * 4.5;
      lean = 0.16;
    } else if (p.anim === 'jump') {
      legL = -6;
      legR = 8;
      armL = -1.2;
      armR = -1.45;
    } else if (p.anim === 'climb') {
      legL = Math.sin(t * 10) * 6;
      legR = -legL;
      armL = -2.0 + Math.sin(t * 10) * 0.55;
      armR = -2.0 - Math.sin(t * 10) * 0.55;
    } else if (p.anim === 'push') {
      legL = Math.sin(t * 9) * 8;
      legR = -legL;
      armL = -0.85;
      armR = -0.95;
      lean = 0.28;
      bobY = -Math.abs(Math.sin(t * 9)) * 2;
    } else if (p.anim === 'coin') {
      armR = -2.5;
      armL = -0.8;
      bobY = -Math.sin(Math.min(1, p.coinAnimTimer / 0.35) * Math.PI) * 8;
    } else if (p.anim === 'hurt') {
      lean = -0.3;
      armL = -1.1;
      armR = 0.8;
      bobY = -4;
    } else if (p.anim === 'victory') {
      bobY = -Math.abs(Math.sin(t * 7)) * 12;
      armR = -2.55 + Math.sin(t * 9) * 0.2;
      armL = -2.1;
    } else {
      // Idle breathing
      bobY = Math.sin(t * 3.2) * 1.4;
      armL = Math.sin(t * 2.4) * 0.08;
      armR = -armL;
    }

    ctx.translate(0, bobY);
    ctx.rotate(lean);

    // Back arm
    ctx.save();
    ctx.translate(-6, -32);
    ctx.rotate(armL);
    ctx.fillStyle = '#f2e8d5';
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -4, 0, 8, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2be91';
    ctx.beginPath(); ctx.arc(0, 17, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Boots & legs
    ctx.fillStyle = '#2f1e14';
    ctx.strokeStyle = '#140b06';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -10 + legL * 0.65, -18, 9, 18, 3);
    ctx.fill(); ctx.stroke();
    drawRoundedRect(ctx, 2 + legR * 0.65, -18, 9, 18, 3);
    ctx.fill(); ctx.stroke();

    // Navy trousers
    ctx.fillStyle = '#233b59';
    drawRoundedRect(ctx, -11, -24, 22, 11, 3);
    ctx.fill(); ctx.stroke();

    // Pirate waistcoat + cream shirt
    ctx.fillStyle = '#f7efe0';
    drawRoundedRect(ctx, -11, -40, 22, 19, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e6e8c';
    ctx.fillRect(-11, -39, 8, 17);
    ctx.fillRect(3, -39, 8, 17);
    // Red waist sash
    ctx.fillStyle = '#cf3229';
    ctx.fillRect(-11, -26, 22, 5);
    ctx.fillRect(-15, -24, 6, 9);

    // Head
    ctx.fillStyle = '#f2be91';
    ctx.strokeStyle = '#2d1a0d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -48, 11.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Flowing red bandana tails
    const wave = Math.sin(time * 8 + (p.anim === 'run' ? 2 : 0)) * 4;
    ctx.fillStyle = '#d9382e';
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.quadraticCurveTo(-20, -50 + wave, -24, -44 + wave);
    ctx.lineTo(-18, -44 + wave * 0.6);
    ctx.closePath();
    ctx.fill();

    // Eyes & expression
    if (p.anim === 'hurt') {
      ctx.strokeStyle = '#1d1007';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -51); ctx.lineTo(6, -47);
      ctx.moveTo(6, -51); ctx.lineTo(2, -47);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1c120b';
      ctx.beginPath();
      ctx.arc(4.5, -49, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5.2, -49.7, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Smile / grin
    ctx.strokeStyle = '#5c2d19';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (p.anim === 'hurt') {
      ctx.arc(3, -42, 3, Math.PI, 0);
    } else {
      ctx.arc(3, -44.5, 3.2, 0.1, Math.PI - 0.1);
    }
    ctx.stroke();

    // Pirate bandana headband + Tricorne hat
    ctx.fillStyle = '#d9382e';
    ctx.fillRect(-11.5, -56, 23, 5);
    ctx.fillStyle = '#241a15';
    ctx.strokeStyle = '#d4a448';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -54);
    ctx.quadraticCurveTo(0, -71, 18, -54);
    ctx.quadraticCurveTo(0, -50, -18, -54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little gold button emblem on hat
    ctx.fillStyle = '#ffd447';
    ctx.beginPath(); ctx.arc(1, -59, 2.6, 0, Math.PI * 2); ctx.fill();

    // Front arm (+ raised cutlass during victory!)
    ctx.save();
    ctx.translate(6, -32);
    ctx.rotate(armR);
    ctx.fillStyle = '#f2e8d5';
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -4, 0, 8, 16, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2be91';
    ctx.beginPath(); ctx.arc(0, 17, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (p.anim === 'victory') {
      ctx.strokeStyle = '#e6f0f5';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 17);
      ctx.quadraticCurveTo(4, 34, -2, 42);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  window.Art = {
    drawRoundedRect,
    drawPlatform,
    drawRope,
    drawCoin,
    drawCapstan,
    drawKey,
    drawDoor,
    drawTrap,
    drawBarrel,
    drawFallingCrate,
    drawGhost,
    drawBoss,
    drawTreasureChest,
    drawExit,
    drawPirate
  };
})();
