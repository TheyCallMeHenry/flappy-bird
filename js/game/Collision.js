export class Collision {
  static checkBirdPipe(birdBounds, pipes, pipeWidth, gapSize) {
    for (const p of pipes) {
      // Top pipe
      if (this._rectsOverlap(birdBounds, {
        x: p.x,
        y: 0,
        w: pipeWidth,
        h: p.gapY
      })) return true;

      // Bottom pipe
      if (this._rectsOverlap(birdBounds, {
        x: p.x,
        y: p.gapY + gapSize,
        w: pipeWidth,
        h: 2000
      })) return true;
    }
    return false;
  }

  static checkBirdGround(birdBounds, groundY) {
    return birdBounds.y + birdBounds.h > groundY;
  }

  static checkBirdCeiling(birdBounds) {
    return birdBounds.y < 0;
  }

  static _rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }
}
