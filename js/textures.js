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

