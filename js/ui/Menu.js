const GAME_W = 432;
const GAME_H = 769;

export class MenuUI {
  constructor(ctx) {
    this.ctx = ctx;
    this.buttons = [];
    this.logoBobPhase = 0;
    this.flashAlpha = 0;
  }

  setButtons(buttons) {
    this.buttons = buttons;
  }

  update(dt) {
    this.logoBobPhase += dt * 2;
    if (this.flashAlpha > 0) this.flashAlpha -= dt * 3;
  }

  flash() {
    this.flashAlpha = 1;
  }

  hit() {
    this.flashAlpha = 0.6;
  }

  drawTitle() {
    this.ctx.save();

    const bobY = Math.sin(this.logoBobPhase) * 8;
    const cx = GAME_W / 2;
    const cy = 160 + bobY;

    // Title shadow
    this.ctx.font = 'bold 56px "Segoe UI", system-ui, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
    this.ctx.fillText('Flappy Bird', cx + 3, cy + 3);

    // Title outline
    this.ctx.strokeStyle = '#543e00';
    this.ctx.lineWidth = 5;
    this.ctx.strokeText('Flappy Bird', cx, cy);

    // Title fill
    const titleGrad = this.ctx.createLinearGradient(cx, cy - 30, cx, cy + 30);
    titleGrad.addColorStop(0, '#FFE066');
    titleGrad.addColorStop(1, '#FFB300');
    this.ctx.fillStyle = titleGrad;
    this.ctx.fillText('Flappy Bird', cx, cy);

    // Hit flash
    if (this.flashAlpha > 0) {
      this.ctx.fillStyle = `rgba(255,255,255,${this.flashAlpha})`;
      this.ctx.fillRect(0, 0, GAME_W, GAME_H);
    }

    this.ctx.restore();
  }

  drawButtons() {
    for (const btn of this.buttons) {
      this._drawButton(btn.x, btn.y, btn.w, btn.h, btn.label, btn.highlight);
    }
  }

  _drawButton(x, y, w, h, label, highlight) {
    this.ctx.save();

    // Shadow
    this.ctx.fillStyle = 'rgba(0,0,0,0.25)';
    this._roundRect(x + 3, y + 4, w, h, 8);
    this.ctx.fill();

    // Button body
    const grad = this.ctx.createLinearGradient(x, y, x, y + h);
    if (highlight) {
      grad.addColorStop(0, '#FFE082');
      grad.addColorStop(1, '#FFB300');
    } else {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#e0e0e0');
    }
    this.ctx.fillStyle = grad;
    this._roundRect(x, y, w, h, 8);
    this.ctx.fill();

    // Border
    this.ctx.strokeStyle = highlight ? '#E6A000' : '#999';
    this.ctx.lineWidth = 2;
    this._roundRect(x, y, w, h, 8);
    this.ctx.stroke();

    // Label
    this.ctx.fillStyle = highlight ? '#5d4000' : '#333';
    this.ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(label, x + w / 2, y + h / 2);

    this.ctx.restore();
  }

  _roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }

  hitTest(mx, my) {
    for (const btn of this.buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w &&
          my >= btn.y && my <= btn.y + btn.h) {
        return btn.id;
      }
    }
    return null;
  }
}
