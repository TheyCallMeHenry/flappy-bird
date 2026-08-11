const GAME_W = 432;
const GAME_H = 769;
const GROUND_H = 112;

export class Ground {
  constructor() {
    this.offset = 0;
    this.speed = 3;
    this.stripeWidth = 24;
    this.bushes = [];
    this._generateBushes();
  }

  _generateBushes() {
    this.bushes = [];
    for (let x = 0; x < GAME_W + 60; x += 25 + Math.random() * 35) {
      // Each bush is a cluster of 2-4 leaf blobs
      const blobs = [];
      const count = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        blobs.push({
          ox: (Math.random() - 0.5) * 16,
          oy: (Math.random() - 0.5) * 4,
          rx: 5 + Math.random() * 7,
          ry: 3 + Math.random() * 5
        });
      }
      this.bushes.push({
        x,
        blobs,
        shade: Math.random() * 0.12
      });
    }
  }

  reset() {
    this.offset = 0;
  }

  update(dt) {
    this.offset = (this.offset + this.speed * dt * 60) % this.stripeWidth;

    for (const b of this.bushes) {
      b.x -= this.speed * dt * 60;
    }

    while (this.bushes.length > 0 && this.bushes[0].x + 20 < -20) {
      this.bushes.shift();
    }
    const last = this.bushes[this.bushes.length - 1];
    if (last && last.x + 20 < GAME_W + 20) {
      const blobs = [];
      const count = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        blobs.push({
          ox: (Math.random() - 0.5) * 16,
          oy: (Math.random() - 0.5) * 4,
          rx: 5 + Math.random() * 7,
          ry: 3 + Math.random() * 5
        });
      }
      this.bushes.push({
        x: last.x + 25 + Math.random() * 35,
        blobs,
        shade: Math.random() * 0.12
      });
    }
  }

  draw(ctx) {
    const groundY = GAME_H - GROUND_H;

    // Dirt base
    const dirtGrad = ctx.createLinearGradient(0, groundY, 0, GAME_H);
    dirtGrad.addColorStop(0, '#DEB887');
    dirtGrad.addColorStop(0.15, '#D2A86E');
    dirtGrad.addColorStop(1, '#B8956A');
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, groundY, GAME_W, GROUND_H);

    // Top grass strip
    const grassGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 28);
    grassGrad.addColorStop(0, '#5EBD3E');
    grassGrad.addColorStop(0.5, '#4CA832');
    grassGrad.addColorStop(1, '#3D8B28');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, groundY, GAME_W, 28);

    // Grass highlight line
    ctx.fillStyle = '#73D94E';
    ctx.fillRect(0, groundY, GAME_W, 3);

    // Dirt stripes for motion
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let x = -this.offset; x < GAME_W; x += this.stripeWidth) {
      ctx.fillRect(x, groundY + 28, this.stripeWidth / 2, GROUND_H - 28);
    }

    // Small detail dots in dirt
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let i = 0; i < 20; i++) {
      const dx = (i * 37 + this.offset * 0.5) % GAME_W;
      const dy = groundY + 40 + (i * 23) % (GROUND_H - 50);
      ctx.beginPath();
      ctx.arc(dx, dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bushes on top of grass — multi-blob clusters
    for (const b of this.bushes) {
      const bx = b.x;
      const by = groundY + 3;
      const baseG = Math.floor(160 - b.shade * 80);

      for (const blob of b.blobs) {
        const px = bx + blob.ox;
        const py = by + blob.oy;

        const grad = ctx.createRadialGradient(
          px - 1, py - 1, 0,
          px, py, blob.rx
        );
        grad.addColorStop(0, `rgb(90,${baseG + 30},50)`);
        grad.addColorStop(0.6, `rgb(55,${baseG},35)`);
        grad.addColorStop(1, `rgb(35,${baseG - 25},20)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(px, py, blob.rx, blob.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  getTopY() {
    return GAME_H - GROUND_H;
  }
}
