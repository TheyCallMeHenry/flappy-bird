const GAME_W = 432;
const GAME_H = 769;

export class Sky {
  constructor() {
    this.clouds = [];
    this._generateClouds();
  }

  _generateClouds() {
    this.clouds = [];
    for (let i = 0; i < 12; i++) {
      this.clouds.push(this._makeCloud(
        Math.random() * GAME_W * 1.5 - GAME_W * 0.25,
        Math.random() * 250 + 20,
        Math.random() * 0.6 + 0.4,
        Math.random() * 0.3 + 0.05
      ));
    }
  }

  _makeCloud(x, y, scale, speed) {
    const puffs = [];
    const count = Math.floor(Math.random() * 4) + 4;
    for (let i = 0; i < count; i++) {
      puffs.push({
        ox: (Math.random() - 0.5) * 50 * scale,
        oy: (Math.random() - 0.5) * 20 * scale,
        r: (Math.random() * 15 + 15) * scale
      });
    }
    return { x, y, scale, speed, puffs };
  }

  update(dt) {
    for (const c of this.clouds) {
      c.x -= c.speed * dt * 30;
      if (c.x + 60 * c.scale < -20) {
        c.x = GAME_W + 20 + Math.random() * 100;
        c.y = Math.random() * 250 + 20;
      }
    }
  }

  draw(ctx) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_H * 0.7);
    skyGrad.addColorStop(0, '#4ec5f1');
    skyGrad.addColorStop(0.3, '#71d1f4');
    skyGrad.addColorStop(0.6, '#a8e6cf');
    skyGrad.addColorStop(1, '#dcedc1');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    for (const c of this.clouds) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      for (const p of c.puffs) {
        const grad = ctx.createRadialGradient(
          c.x + p.ox + p.r * 0.2, c.y + p.oy - p.r * 0.1, 0,
          c.x + p.ox, c.y + p.oy, p.r
        );
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.7)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.x + p.ox, c.y + p.oy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
