import type { MaterialPreset } from '../types/simulation';

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y1: number,
  y2: number,
  color: string,
  label: string,
  side: 'left' | 'right' = 'right'
) {
  const dy = y2 - y1;
  if (Math.abs(dy) < 4) return;

  const dir = dy > 0 ? 1 : -1;
  const headLen = Math.min(13, Math.abs(dy) * 0.45);
  const headHalf = 6.5;

  ctx.save();
  // Soft white halo for crisp readability over liquid/metal
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y1);
  ctx.lineTo(x, y2 - dir * (headLen * 0.6));
  ctx.stroke();

  // Main shaft
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(x, y1);
  ctx.lineTo(x, y2 - dir * (headLen * 0.7));
  ctx.stroke();

  // Arrowhead
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y2);
  ctx.lineTo(x - headHalf, y2 - dir * headLen);
  ctx.lineTo(x + headHalf, y2 - dir * headLen);
  ctx.closePath();
  ctx.fill();

  // Label pill
  if (label) {
    ctx.font = '700 12px "IBM Plex Mono", "Plus Jakarta Sans", sans-serif';
    const textWidth = ctx.measureText(label).width;
    const padX = 7;
    const boxW = textWidth + padX * 2;
    const boxH = 22;
    const midY = y1 + dy * 0.55;
    const boxX = side === 'right' ? x + 10 : x - 10 - boxW;
    const boxY = midY - boxH / 2;

    roundRectPath(ctx, boxX, boxY, boxW, boxH, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, boxX + padX, midY + 0.5);
  }
  ctx.restore();
}

export function drawTexturedBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  material: MaterialPreset,
  labelText?: string,
  highlighted = false
) {
  ctx.save();

  // Subtle shadow
  ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
  ctx.shadowBlur = highlighted ? 14 : 8;
  ctx.shadowOffsetY = 4;

  roundRectPath(ctx, x, y, w, h, 8);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, material.colorTop);
  grad.addColorStop(0.5, material.colorMid);
  grad.addColorStop(1, material.colorBot);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Clip inside block for surface texture details
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.clip();

  if (material.texture === 'metallic') {
    // Diagonal brushed metal reflection
    const sheen = ctx.createLinearGradient(x, y, x + w, y);
    sheen.addColorStop(0, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(0.32, 'rgba(255,255,255,0.34)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    sheen.addColorStop(0.78, 'rgba(255,255,255,0.18)');
    sheen.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
  } else if (material.texture === 'wood') {
    ctx.strokeStyle = 'rgba(102, 58, 20, 0.22)';
    ctx.lineWidth = 1.5;
    for (let gy = y + 8; gy < y + h; gy += 11) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.bezierCurveTo(x + w * 0.35, gy - 3, x + w * 0.65, gy + 3, x + w, gy);
      ctx.stroke();
    }
  } else if (material.texture === 'cork') {
    ctx.fillStyle = 'rgba(120, 80, 40, 0.25)';
    for (let i = 0; i < 24; i++) {
      const px = x + ((i * 37) % Math.max(10, Math.floor(w - 8))) + 4;
      const py = y + ((i * 53) % Math.max(10, Math.floor(h - 8))) + 4;
      ctx.beginPath();
      ctx.arc(px, py, (i % 3) + 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (material.texture === 'brick') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    const rows = 3;
    const rowH = h / rows;
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(x, y + r * rowH);
      ctx.lineTo(x + w, y + r * rowH);
      ctx.stroke();
    }
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? w * 0.5 : w * 0.25;
      ctx.beginPath();
      ctx.moveTo(x + offset, y + r * rowH);
      ctx.lineTo(x + offset, y + (r + 1) * rowH);
      ctx.stroke();
    }
  } else if (material.texture === 'ice') {
    // Translucent crystal facets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 4);
    ctx.lineTo(x + w * 0.55, y + 4);
    ctx.lineTo(x + w * 0.25, y + h * 0.45);
    ctx.lineTo(x + 4, y + h * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (material.texture === 'stone') {
    ctx.fillStyle = 'rgba(41, 37, 36, 0.16)';
    for (let i = 0; i < 18; i++) {
      const px = x + ((i * 29) % Math.max(10, Math.floor(w - 6))) + 3;
      const py = y + ((i * 43) % Math.max(10, Math.floor(h - 6))) + 3;
      ctx.fillRect(px, py, 3, 2);
    }
  }

  // Top bevel highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(x, y, w, 4);
  ctx.restore();

  // Crisp outline
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.strokeStyle = highlighted ? '#059669' : material.borderColor;
  ctx.lineWidth = highlighted ? 2.6 : 1.8;
  ctx.stroke();

  // Optional centered label
  if (labelText) {
    ctx.font = '700 11px "IBM Plex Mono", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isLight =
      material.id === 'aluminum' ||
      material.id === 'ice' ||
      material.id === 'cork' ||
      material.id === 'neutral';
    ctx.fillStyle = isLight ? '#0f172a' : '#f8fafc';
    ctx.fillText(labelText, x + w / 2, y + h / 2);
  }

  ctx.restore();
}

export function drawLabGridBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#f8fcff');
  bg.addColorStop(1, '#eef7ff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural dot matrix
  ctx.fillStyle = 'rgba(14, 116, 144, 0.08)';
  const step = 28;
  for (let gx = step; gx < w; gx += step) {
    for (let gy = step; gy < h; gy += step) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
