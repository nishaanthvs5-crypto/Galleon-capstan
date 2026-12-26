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

