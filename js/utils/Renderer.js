export class Renderer {
  static drawRoundRect(ctx, x, y, w, h, radius) {
    radius = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  static createRadialGradient(ctx, cx, cy, r, stops) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    return grad;
  }

  static createLinearGradient(ctx, x0, y0, x1, y1, stops) {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    return grad;
  }

  static shadow(ctx, blur, offset, color = 'rgba(0,0,0,0.3)') {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = offset.x || 0;
    ctx.shadowOffsetY = offset.y || 0;
  }

  static clearShadow(ctx) {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }
}
