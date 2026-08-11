const GAME_W = 432;
const GAME_H = 769;

export class Background {
  constructor() {
    this.layers = [
      { speed: 0.15, elements: [], type: 'mountains', baseY: GAME_H * 0.55 },
      { speed: 0.35, elements: [], type: 'hills', baseY: GAME_H * 0.62 },
      { speed: 0.55, elements: [], type: 'trees', baseY: GAME_H * 0.68 }
    ];
    this._generateAll();
  }

  _generateAll() {
    for (const layer of this.layers) {
      this._generateLayer(layer);
    }
  }

  _generateLayer(layer) {
    layer.elements = [];
    if (layer.type === 'mountains') {
      let x = -50;
      while (x < GAME_W + 100) {
        const w = 80 + Math.random() * 100;
        const h = 80 + Math.random() * 100;
        const snowLine = 0.3 + Math.random() * 0.2;
        layer.elements.push({ x, w, h, snowLine, peak: Math.random() * 0.3 });
        x += w * 0.6;
      }
    } else if (layer.type === 'hills') {
      let x = -50;
      while (x < GAME_W + 100) {
        const w = 60 + Math.random() * 80;
        const h = 40 + Math.random() * 50;
        layer.elements.push({ x, w, h });
        x += w * 0.5;
      }
    } else if (layer.type === 'trees') {
      let x = -50;
      while (x < GAME_W + 100) {
        const w = 20 + Math.random() * 30;
        const h = 50 + Math.random() * 60;
        layer.elements.push({ x, w, h, type: Math.random() > 0.4 ? 'pine' : 'oak' });
        x += w * 0.3;
      }
    }
  }

  update(dt) {
    for (const layer of this.layers) {
      for (const el of layer.elements) {
        el.x -= layer.speed * dt * 60;
      }
      this._wrapElements(layer);
    }
  }

  _wrapElements(layer) {
    const first = layer.elements[0];
    if (!first) return;

    // Capture the right-most element BEFORE any wrapping, so all wrapped
    // elements anchor to the same reference and don't cascade.
    const sorted = [...layer.elements].sort((a, b) => b.x - a.x);
    const rightMost = sorted[0];
    const anchorX = rightMost.x + (rightMost.w || 40);

    for (const el of layer.elements) {
      if (el.x + (el.w || 40) < -10) {
        el.x = anchorX + 20 + Math.random() * 40;
        if (layer.type === 'mountains') {
          el.h = 80 + Math.random() * 100;
          el.snowLine = 0.3 + Math.random() * 0.2;
        } else if (layer.type === 'hills') {
          el.h = 40 + Math.random() * 50;
        } else {
          el.h = 50 + Math.random() * 60;
        }
      }
    }
  }

  draw(ctx) {
    for (const layer of this.layers) {
      if (layer.type === 'mountains') this._drawMountains(ctx, layer);
      else if (layer.type === 'hills') this._drawHills(ctx, layer);
      else if (layer.type === 'trees') this._drawTrees(ctx, layer);
    }
  }

  _drawMountains(ctx, layer) {
    for (const m of layer.elements) {
      const cx = m.x + m.w / 2;
      const peakY = layer.baseY - m.h;

      ctx.beginPath();
      ctx.moveTo(m.x, layer.baseY);
      ctx.lineTo(cx, peakY);
      ctx.lineTo(m.x + m.w, layer.baseY);
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(cx, peakY, cx, layer.baseY);
      bodyGrad.addColorStop(0, '#8B9DC3');
      bodyGrad.addColorStop(0.4, '#7B8FB5');
      bodyGrad.addColorStop(1, '#6B7FA5');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      const snowH = m.h * m.snowLine;
      ctx.beginPath();
      ctx.moveTo(cx, peakY);
      const slant = m.w * 0.5;
      ctx.lineTo(cx - slant * 0.35, peakY + snowH);
      ctx.lineTo(cx, peakY + snowH * 0.7);
      ctx.lineTo(cx + slant * 0.35, peakY + snowH);
      ctx.closePath();

      const snowGrad = ctx.createLinearGradient(cx, peakY, cx, peakY + snowH);
      snowGrad.addColorStop(0, '#ffffff');
      snowGrad.addColorStop(0.5, '#e8eef5');
      snowGrad.addColorStop(1, '#d0dce8');
      ctx.fillStyle = snowGrad;
      ctx.fill();
    }
  }

  _drawHills(ctx, layer) {
    for (const h of layer.elements) {
      const cx = h.x + h.w / 2;
      ctx.beginPath();
      ctx.ellipse(cx, layer.baseY, h.w / 2, h.h, 0, Math.PI, 0);

      const grad = ctx.createLinearGradient(cx, layer.baseY - h.h, cx, layer.baseY);
      grad.addColorStop(0, '#5a9e5a');
      grad.addColorStop(1, '#3d7a3d');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  _drawTrees(ctx, layer) {
    for (const t of layer.elements) {
      if (t.type === 'pine') {
        this._drawPine(ctx, t.x, layer.baseY, t.w, t.h);
      } else {
        this._drawOak(ctx, t.x, layer.baseY, t.w, t.h);
      }
    }
  }

  _drawPine(ctx, x, baseY, w, h) {
    const cx = x + w / 2;
    const trunkW = w * 0.15;
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(cx - trunkW / 2, baseY - h * 0.25, trunkW, h * 0.25);

    const tiers = 3;
    for (let i = 0; i < tiers; i++) {
      const tierY = baseY - h * 0.25 - (h * 0.7 / tiers) * i;
      const tierW = w * (1 - i * 0.2);
      const tierH = h * 0.35;

      ctx.beginPath();
      ctx.moveTo(cx, tierY - tierH);
      ctx.lineTo(cx - tierW / 2, tierY);
      ctx.lineTo(cx + tierW / 2, tierY);
      ctx.closePath();

      const grad = ctx.createLinearGradient(cx - tierW / 2, tierY, cx + tierW / 2, tierY);
      grad.addColorStop(0, '#2d6b2d');
      grad.addColorStop(0.5, '#3a8a3a');
      grad.addColorStop(1, '#2d6b2d');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  _drawOak(ctx, x, baseY, w, h) {
    const cx = x + w / 2;
    const trunkW = w * 0.15;
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(cx - trunkW / 2, baseY - h * 0.3, trunkW, h * 0.3);

    const canopyR = w * 0.6;
    const canopyY = baseY - h * 0.55;
    const grad = ctx.createRadialGradient(cx - 3, canopyY - 5, 0, cx, canopyY, canopyR);
    grad.addColorStop(0, '#4aad4a');
    grad.addColorStop(0.7, '#358a35');
    grad.addColorStop(1, '#2a6e2a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, canopyY, canopyR, 0, Math.PI * 2);
    ctx.fill();
  }
}
