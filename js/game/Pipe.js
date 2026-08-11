const GAME_W = 432;
const GAME_H = 769;
const GROUND_H = 112;

export class PipeManager {
  constructor() {
    this.pipes = [];
    this.gapSize = 150;
    this.pipeWidth = 62;
    this.spawnInterval = 100;
    this.spawnTimer = 0;
    this.speed = 3;
    this.passed = new Set();
  }

  reset() {
    this.pipes = [];
    this.spawnTimer = 0;
    this.passed = new Set();
  }

  update(dt) {
    const frameDt = dt * 60;
    this.spawnTimer += frameDt;

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      const minY = 80;
      const maxY = GAME_H - GROUND_H - this.gapSize - 80;
      const gapY = Math.random() * (maxY - minY) + minY;
      this.pipes.push({
        x: GAME_W + 10,
        gapY,
        scored: false
      });
    }

    for (const p of this.pipes) {
      p.x -= this.speed * frameDt;
    }

    this.pipes = this.pipes.filter(p => p.x + this.pipeWidth > -10);
  }

  draw(ctx) {
    for (const p of this.pipes) {
      this._drawPipe(ctx, p.x, 0, p.gapY, true);
      const bottomPipeY = p.gapY + this.gapSize;
      const bottomPipeH = (GAME_H - GROUND_H) - bottomPipeY;
      this._drawPipe(ctx, p.x, bottomPipeY, bottomPipeH, false);
    }
  }

  _drawPipe(ctx, x, y, height, isTop) {
    if (height <= 0) return;

    const capH = 28;
    const capOverhang = 6;

    // Cap position: bottom of top pipe, top of bottom pipe
    const capY = isTop ? y + height - capH : y;

    // Pipe body (the part not covered by the cap)
    const bodyH = height - capH;
    const bodyY = isTop ? y : y + capH;

    const bodyGrad = ctx.createLinearGradient(x, 0, x + this.pipeWidth, 0);
    bodyGrad.addColorStop(0, '#5a9e2f');
    bodyGrad.addColorStop(0.15, '#73c83e');
    bodyGrad.addColorStop(0.35, '#82d64a');
    bodyGrad.addColorStop(0.6, '#6ab835');
    bodyGrad.addColorStop(0.85, '#4d8e28');
    bodyGrad.addColorStop(1, '#3a7220');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, bodyY, this.pipeWidth, bodyH);

    // Pipe body outline
    ctx.strokeStyle = '#2d5a14';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, bodyY, this.pipeWidth, bodyH);
    const capGrad = ctx.createLinearGradient(x - capOverhang, 0, x + this.pipeWidth + capOverhang, 0);
    capGrad.addColorStop(0, '#4d8e28');
    capGrad.addColorStop(0.15, '#73c83e');
    capGrad.addColorStop(0.3, '#8ae050');
    capGrad.addColorStop(0.5, '#73c83e');
    capGrad.addColorStop(0.7, '#6ab835');
    capGrad.addColorStop(0.85, '#5a9e2f');
    capGrad.addColorStop(1, '#3a7220');
    ctx.fillStyle = capGrad;

    // Rounded cap
    const r = 4;
    ctx.beginPath();
    ctx.moveTo(x - capOverhang + r, capY);
    ctx.lineTo(x + this.pipeWidth + capOverhang - r, capY);
    ctx.quadraticCurveTo(x + this.pipeWidth + capOverhang, capY,
      x + this.pipeWidth + capOverhang, capY + r);
    ctx.lineTo(x + this.pipeWidth + capOverhang, capY + capH - r);
    ctx.quadraticCurveTo(x + this.pipeWidth + capOverhang, capY + capH,
      x + this.pipeWidth + capOverhang - r, capY + capH);
    ctx.lineTo(x - capOverhang + r, capY + capH);
    ctx.quadraticCurveTo(x - capOverhang, capY + capH,
      x - capOverhang, capY + capH - r);
    ctx.lineTo(x - capOverhang, capY + r);
    ctx.quadraticCurveTo(x - capOverhang, capY,
      x - capOverhang + r, capY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2d5a14';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cap highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x - capOverhang + 4, capY + 3, 8, capH - 6);
  }

  getCollidablePipes() {
    return this.pipes;
  }

  getPipeWidth() {
    return this.pipeWidth;
  }

  getGapSize() {
    return this.gapSize;
  }
}
