const GAME_W = 432;
const GAME_H = 769;

export class Bird {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = GAME_W * 0.28;
    this.y = GAME_H * 0.4;
    this.velocity = 0;
    this.rotation = 0;
    this.targetRotation = 0;
    this.flapPower = -8.5;
    this.gravity = 0.38;
    this.maxFallSpeed = 10;
    this.wingPhase = 0;
    this.wingDir = 1;
    this.alive = true;
    this.radius = 17;
  }

  flap() {
    if (!this.alive) return;
    this.velocity = this.flapPower;
    this.targetRotation = -25;
  }

  update(dt) {
    const frameDt = dt * 60;
    this.velocity += this.gravity * frameDt;
    if (this.velocity > this.maxFallSpeed) this.velocity = this.maxFallSpeed;
    this.y += this.velocity * frameDt;

    // Smooth rotation
    if (this.velocity < 0) {
      this.targetRotation = Math.max(-30, this.velocity * 3);
    } else {
      this.targetRotation = Math.min(90, this.velocity * 6);
    }
    this.rotation += (this.targetRotation - this.rotation) * 0.15 * frameDt;

    // Wing animation
    this.wingPhase += 0.2 * frameDt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(3, 4, this.radius + 2, this.radius * 0.8 + 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body - main ellipse with 3D gradient
    const bodyGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, this.radius);
    bodyGrad.addColorStop(0, '#FFE066');
    bodyGrad.addColorStop(0.4, '#FFD700');
    bodyGrad.addColorStop(0.8, '#FFC107');
    bodyGrad.addColorStop(1, '#E5A800');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius + 2, this.radius * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body outline
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Belly highlight
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(2, 4, this.radius * 0.5, this.radius * 0.4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    const wingY = Math.sin(this.wingPhase) * 5;
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.ellipse(-6, 2 + wingY, 10, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Eye white
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(8, -5, 7, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(10, -4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye shine
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(11, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#FF6B35';
    ctx.beginPath();
    ctx.moveTo(14, -1);
    ctx.lineTo(24, 1);
    ctx.lineTo(14, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#CC5500';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Beak line
    ctx.strokeStyle = '#CC5500';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.lineTo(22, 1.5);
    ctx.stroke();

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.radius * 0.7,
      y: this.y - this.radius * 0.7,
      w: this.radius * 1.4,
      h: this.radius * 1.4
    };
  }
}
