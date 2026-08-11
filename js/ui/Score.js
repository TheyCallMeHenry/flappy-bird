const GAME_W = 432;
const GAME_H = 769;

export class ScoreUI {
  constructor(ctx) {
    this.ctx = ctx;
    this.score = 0;
  }

  reset() {
    this.score = 0;
  }

  increment() {
    this.score++;
  }

  draw() {
    const text = String(this.score);
    this.ctx.save();
    this.ctx.font = 'bold 52px "Segoe UI", system-ui, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    // Shadow
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
    this.ctx.fillText(text, GAME_W / 2 + 2, 52);

    // Outline
    this.ctx.strokeStyle = '#543e00';
    this.ctx.lineWidth = 4;
    this.ctx.strokeText(text, GAME_W / 2, 50);

    // Fill
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillText(text, GAME_W / 2, 50);

    this.ctx.restore();
  }
}
