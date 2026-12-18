import React, { useEffect, useRef, useState } from 'react';
import {
  GRAVITY,
  getFluidStyleByDensity,
  getObjectStyleByDensity,
  type Language,
  type Module2LiveMetrics,
  type Module2State,
} from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';
import {
  drawLabGridBackground,
  drawTexturedBlock,
  drawVectorArrow,
  roundRectPath,
} from '../utils/canvasHelpers';

interface Module2StageProps {
  state: Module2State;
  language: Language;
  copy: StudioCopy;
  onLiveMetrics: (metrics: Module2LiveMetrics) => void;
}

interface Bubble {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
}

export const Module2Stage: React.FC<Module2StageProps> = ({
  state,
  language,
  copy,
  onLiveMetrics,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const langRef = useRef(language);
  langRef.current = language;
  const onLiveMetricsRef = useRef(onLiveMetrics);
  onLiveMetricsRef.current = onLiveMetrics;

  // Physics state in normalized tank coordinates:
  // surfaceBaseY = 0, tankFloor = 1.0 (represents 100 cm depth), airTop = -0.36
  const physRef = useRef({
    // blockCenterY in tank units (0 = resting waterline, 1 = bottom)
    y: 0.05,
    vy: 0, // tank units / sec
    waveAmp: 0,
    wavePhase: 0,
    bubbles: [] as Bubble[],
    dragging: false,
    dragOffsetPx: 0,
    blockBounds: { x: 0, y: 0, w: 0, h: 0 },
    tankGeo: { x: 0, y: 0, w: 0, h: 0, surfacePx: 0, floorPx: 0, pxPerUnit: 260 },
    lastDropNonce: state.dropTrigger.nonce,
    lastMetricsEmit: 0,
  });

  // React to drop triggers from sidebar buttons
  useEffect(() => {
    const p = physRef.current;
    if (state.dropTrigger.nonce !== p.lastDropNonce) {
      p.lastDropNonce = state.dropTrigger.nonce;
      p.vy = 0;
      if (state.dropTrigger.type === 'top') {
        p.y = -0.22;
      } else if (state.dropTrigger.type === 'bottom') {
        p.y = 0.82;
      } else {
        p.y = 0.45;
      }
      p.waveAmp = Math.max(p.waveAmp, 4);
    }
  }, [state.dropTrigger]);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const hitTestBlock = (px: number, py: number) => {
    const b = physRef.current.blockBounds;
    const pad = 12;
    return px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (hitTestBlock(pt.x, pt.y)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      const p = physRef.current;
      p.dragging = true;
      p.vy = 0;
      p.dragOffsetPx = pt.y - (p.blockBounds.y + p.blockBounds.h / 2);
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const p = physRef.current;
    if (p.dragging) {
      const targetCenterPx = pt.y - p.dragOffsetPx;
      const newY = (targetCenterPx - p.tankGeo.surfacePx) / Math.max(1, p.tankGeo.pxPerUnit);
      const halfBlockUnit = (p.blockBounds.h / 2) / Math.max(1, p.tankGeo.pxPerUnit);
      const clampedY = Math.max(-0.26, Math.min(1.0 - halfBlockUnit, newY));
      const deltaY = clampedY - p.y;
      p.y = clampedY;
      // Add subtle water ripple if crossing surface while dragging
      if (Math.abs(clampedY) < halfBlockUnit * 1.4 && Math.abs(deltaY) > 0.004) {
        p.waveAmp = Math.min(9, p.waveAmp + Math.abs(deltaY) * 28);
      }
    } else {
      setIsHovering(hitTestBlock(pt.x, pt.y));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = physRef.current;
    if (p.dragging) {
      p.dragging = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let rafId = 0;
    let lastTime = performance.now();
    let width = container.clientWidth;
    let height = container.clientHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = Math.max(480, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const c = copyRef.current;
      const lang = langRef.current;
      const p = physRef.current;

      const fluidStyle = getFluidStyleByDensity(s.liquidDensity);
      const objStyle = getObjectStyleByDensity(s.objectDensity);

      // Tank layout geometry
      const tankW = Math.min(340, Math.max(230, width * 0.56));
      const tankTopY = 64;
      const tankFloorY = height - 62;
      const tankH = tankFloorY - tankTopY;
      const tankX = (width - tankW) / 2;
      // Resting fluid surface sits 28% down from top of tank
      const baseSurfaceY = tankTopY + tankH * 0.28;
      const fluidDepthPx = tankFloorY - baseSurfaceY; // represents 1.00 tank depth unit (100 cm)

      // Block pixel dimensions scaled gently by volumeCm3
      const volScale = 0.85 + ((s.volumeCm3 - 500) / 1500) * 0.34;
      const blockW = Math.round(86 * volScale);
      const blockH = Math.round(78 * volScale);
      const blockUnitH = blockH / Math.max(1, fluidDepthPx);

      p.tankGeo = {
        x: tankX,
        y: tankTopY,
        w: tankW,
        h: tankH,
        surfacePx: baseSurfaceY,
        floorPx: tankFloorY,
        pxPerUnit: fluidDepthPx,
      };

      // Sub-stepped physics integration for smooth, jitter-free buoyancy across extreme density ratios
      const volM3 = s.volumeCm3 * 1e-6;
      const massObj = volM3 * s.objectDensity;
      const weightN = massObj * GRAVITY;
      const maxBuoyancyN = volM3 * s.liquidDensity * GRAVITY;

      // Water surface rises proportionally to displaced block volume (up to ~7% of tank depth)
      const calcSubmergedFrac = (centerY: number) => {
        const top = centerY - blockUnitH / 2;
        const bot = centerY + blockUnitH / 2;
        // Surface rises slightly when submerged
        const approxFrac = Math.max(0, Math.min(1, bot / blockUnitH));
        const surfaceShift = -0.065 * approxFrac * (s.volumeCm3 / 1500);
        if (bot <= surfaceShift) return 0;
        if (top >= surfaceShift) return 1;
        return Math.max(0, Math.min(1, (bot - surfaceShift) / blockUnitH));
      };

      const prevY = p.y;
      const subSteps = 6;
      const subDt = dt / subSteps;

      if (!p.dragging) {
        for (let step = 0; step < subSteps; step++) {
          const fSub = calcSubmergedFrac(p.y);
          const uForce = fSub * maxBuoyancyN;
          // Fluid added mass prevents numerical overshoot for very light objects in heavy fluids (e.g. Cork in Mercury)
          const addedMass = 0.55 * fSub * volM3 * s.liquidDensity;
          const effMass = Math.max(0.08, massObj + addedMass);

          // Linear + quadratic drag
          const dragCoeff = (1.6 + 4.2 * fSub * fluidStyle.viscosity) * effMass;
          const quadDrag = 2.8 * fSub * fluidStyle.viscosity * effMass * Math.abs(p.vy);
          const netForce = weightN - uForce;

          // Scale gravity acceleration smoothly into tank visual units (1 unit ~ 1.0 m)
          const accel = (netForce / effMass) * 0.34 - (dragCoeff * p.vy + quadDrag * p.vy) / effMass;

          p.vy += accel * subDt;
          p.y += p.vy * subDt;

          // Ceiling clamp
          const minCenterY = -0.26;
          if (p.y < minCenterY) {
            p.y = minCenterY;
            if (p.vy < 0) p.vy = 0;
          }

          // Floor collision clamp
          const maxCenterY = 1.0 - blockUnitH / 2;
          if (p.y >= maxCenterY) {
            p.y = maxCenterY;
            if (p.vy > 0) {
              p.vy = -p.vy * 0.14;
              if (Math.abs(p.vy) < 0.04) p.vy = 0;
            }
          }
        }
      }

      // Compute final frame physical quantities
      const fSub = calcSubmergedFrac(p.y);
      const currentBuoyancy = fSub * maxBuoyancyN;
      const restingOnFloor = !p.dragging && p.y >= 1.0 - blockUnitH / 2 - 0.004 && weightN > currentBuoyancy;
      const normalForce = restingOnFloor ? Math.max(0, weightN - currentBuoyancy) : 0;

      // Trigger ripples when splashing through surface
      const wasAbove = prevY + blockUnitH / 2 < 0.02;
      const isBelow = p.y + blockUnitH / 2 >= 0.02;
      const crossing = (wasAbove && isBelow) || (Math.abs(p.y) < blockUnitH * 0.65 && Math.abs(p.vy) > 0.15);
      if (crossing) {
        p.waveAmp = Math.min(10, p.waveAmp + Math.abs(p.vy) * 4.5 + 1.2);
      }
      p.waveAmp *= Math.pow(0.28, dt);
      p.wavePhase += dt * 5.2;

      // Spawn underwater air bubbles when moving rapidly underwater
      const surfaceShiftUnit = -0.065 * fSub * (s.volumeCm3 / 1500);
      const currentSurfacePx = baseSurfaceY + surfaceShiftUnit * fluidDepthPx;
      const blockCenterPx = baseSurfaceY + p.y * fluidDepthPx;
      const blockTopPx = blockCenterPx - blockH / 2;
      const blockLeftPx = tankX + (tankW - blockW) / 2;
      p.blockBounds = { x: blockLeftPx, y: blockTopPx, w: blockW, h: blockH };

      if (fSub > 0.25 && (Math.abs(p.vy) > 0.12 || p.dragging) && Math.random() < 0.32) {
        p.bubbles.push({
          x: blockLeftPx + Math.random() * blockW,
          y: Math.max(currentSurfacePx + 8, blockTopPx + blockH * (0.3 + Math.random() * 0.7)),
          vy: 38 + Math.random() * 44,
          r: 2 + Math.random() * 3.2,
          alpha: 0.75,
        });
      }
      p.bubbles.forEach((b) => {
        b.y -= b.vy * dt;
        b.x += Math.sin(now * 0.008 + b.r * 5) * 14 * dt;
        if (b.y <= currentSurfacePx + 2) b.alpha = 0;
      });
      p.bubbles = p.bubbles.filter((b) => b.alpha > 0.05);

      // Emit throttled live telemetry to React panel
      if (now - p.lastMetricsEmit > 70) {
        p.lastMetricsEmit = now;
        onLiveMetricsRef.current({
          submergedPct: fSub * 100,
          currentBuoyancy,
          normalForce,
          velocity: p.vy,
          depthCm: Math.max(0, Math.min(100, (p.y + blockUnitH / 2) * 100)),
          restingOnFloor,
        });
      }

      // --- DRAWING ---
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Background
      drawLabGridBackground(ctx, width, height);

      // Lab bench base under tank
      const benchY = tankFloorY + 6;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, height);
      benchGrad.addColorStop(0, '#dbeafe');
      benchGrad.addColorStop(0.2, '#e2e8f0');
      benchGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, width, height - benchY);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(width, benchY);
      ctx.stroke();

      // 2. Tank Glass Interior Backdrop
      ctx.save();
      roundRectPath(ctx, tankX, tankTopY, tankW, tankH, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
      ctx.fill();
      ctx.restore();

      // 3. Liquid Body (Back Layer)
      ctx.save();
      const liqGrad = ctx.createLinearGradient(0, currentSurfacePx, 0, tankFloorY);
      liqGrad.addColorStop(0, fluidStyle.bodyTop);
      liqGrad.addColorStop(1, fluidStyle.bodyBottom);

      ctx.beginPath();
      ctx.moveTo(tankX + 3, currentSurfacePx);
      for (let wx = tankX + 3; wx <= tankX + tankW - 3; wx += 6) {
        const rel = (wx - (tankX + tankW / 2)) / (tankW / 2);
        const wy =
          currentSurfacePx +
          Math.sin(wx * 0.045 + p.wavePhase) * (1.2 + p.waveAmp * (1 - Math.abs(rel) * 0.35)) +
          Math.cos(wx * 0.09 - p.wavePhase * 1.3) * (0.6 + p.waveAmp * 0.4);
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(tankX + tankW - 3, tankFloorY - 3);
      ctx.lineTo(tankX + 3, tankFloorY - 3);
      ctx.closePath();
      ctx.fillStyle = liqGrad;
      ctx.fill();
      ctx.restore();

      // Initial resting water level dashed guide
      ctx.save();
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(tankX + 4, baseSurfaceY);
      ctx.lineTo(tankX + tankW - 4, baseSurfaceY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 4. Test Block
      drawTexturedBlock(
        ctx,
        blockLeftPx,
        blockTopPx,
        blockW,
        blockH,
        objStyle,
        `${s.objectDensity} kg/m³`,
        isHovering || p.dragging
      );

      // Liquid overlay on submerged portion of block for crisp optical depth
      const subStartPx = Math.max(blockTopPx, currentSurfacePx);
      if (subStartPx < blockTopPx + blockH) {
        ctx.save();
        ctx.fillStyle = fluidStyle.bodyTop;
        ctx.globalAlpha = s.liquidDensity > 5000 ? 0.62 : 0.36;
        ctx.fillRect(blockLeftPx, subStartPx, blockW, blockTopPx + blockH - subStartPx);
        ctx.restore();
      }

      // 5. Rising Air Bubbles
      ctx.save();
      for (const b of p.bubbles) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${b.alpha})`;
        ctx.fillStyle = `rgba(224, 242, 254, ${b.alpha * 0.5})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 6. Liquid Surface Meniscus Line
      ctx.save();
      ctx.strokeStyle = fluidStyle.meniscusColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let wx = tankX + 3; wx <= tankX + tankW - 3; wx += 5) {
        const rel = (wx - (tankX + tankW / 2)) / (tankW / 2);
        const wy =
          currentSurfacePx +
          Math.sin(wx * 0.045 + p.wavePhase) * (1.2 + p.waveAmp * (1 - Math.abs(rel) * 0.35)) +
          Math.cos(wx * 0.09 - p.wavePhase * 1.3) * (0.6 + p.waveAmp * 0.4);
        if (wx === tankX + 3) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();

      // 7. Tank Glass Walls, Specular Glint & Graduated Depth Ruler
      ctx.save();
      // Left specular reflection bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.fillRect(tankX + 10, tankTopY + 8, 10, tankH - 16);

      // Thick lab glass walls (open top)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(tankX, tankTopY);
      ctx.lineTo(tankX, tankFloorY);
      ctx.lineTo(tankX + tankW, tankFloorY);
      ctx.lineTo(tankX + tankW, tankTopY);
      ctx.stroke();

      // Calibrated depth ticks on left edge of tank (0 cm at surface down to 100 cm at floor)
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let cm = 0; cm <= 100; cm += 20) {
        const ty = baseSurfaceY + (cm / 100) * fluidDepthPx;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tankX - 10, ty);
        ctx.lineTo(tankX, ty);
        ctx.stroke();
        ctx.fillText(`${cm} cm`, tankX - 14, ty);
      }
      ctx.restore();

      // 8. Attached Free-Body Vectors (W, U, and N if resting on floor)
      if (s.showVectors) {
        const centerX = blockLeftPx + blockW / 2;
        const centerG_Y = blockTopPx + blockH / 2;
        // Center of buoyancy sits at vertical midpoint of submerged portion
        const centerB_Y =
          fSub > 0.01 ? subStartPx + (blockTopPx + blockH - subStartPx) / 2 : centerG_Y;

        // Normalize arrow lengths visually so both arrows remain crisp even at Mercury densities
        const refForce = Math.max(weightN, currentBuoyancy, 10);
        const maxArrowLen = Math.min(125, height * 0.24);
        const scale = maxArrowLen / refForce;

        const lenW = Math.max(26, Math.min(maxArrowLen, weightN * scale));
        const lenU = currentBuoyancy > 0.05 ? Math.max(20, Math.min(maxArrowLen, currentBuoyancy * scale)) : 0;

        // Downward Weight W (Rose-Red) from G
        drawVectorArrow(
          ctx,
          centerX - 6,
          centerG_Y,
          centerG_Y + lenW,
          '#e11d48',
          `W = ${weightN.toFixed(1)} N`,
          'left'
        );

        // Center of gravity dot
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(centerX - 6, centerG_Y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Upward Buoyancy U (Emerald-Green) from B
        if (lenU > 0) {
          drawVectorArrow(
            ctx,
            centerX + 8,
            centerB_Y,
            centerB_Y - lenU,
            '#059669',
            `U = ${currentBuoyancy.toFixed(1)} N`,
            'right'
          );
          ctx.fillStyle = '#059669';
          ctx.beginPath();
          ctx.arc(centerX + 8, centerB_Y, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Upward Normal Force N (Amber) when resting on floor
        if (normalForce > 0.15) {
          const lenN = Math.max(22, Math.min(maxArrowLen * 0.8, normalForce * scale));
          drawVectorArrow(
            ctx,
            centerX - 24,
            blockTopPx + blockH,
            blockTopPx + blockH - lenN,
            '#d97706',
            `N = ${normalForce.toFixed(1)} N`,
            'left'
          );
        }
      }

      // 9. Top Status Strip on Canvas
      const isFloat = s.objectDensity < s.liquidDensity - 5;
      const isNeutral = Math.abs(s.objectDensity - s.liquidDensity) <= 5;
      const stateTitle = isFloat
        ? c.m2.stateFloat
        : isNeutral
          ? c.m2.stateNeutral
          : c.m2.stateSink;
      const badgeColor = isFloat ? '#059669' : isNeutral ? '#0284c7' : '#e11d48';
      const badgeBg = isFloat
        ? 'rgba(236, 253, 245, 0.96)'
        : isNeutral
          ? 'rgba(240, 249, 255, 0.96)'
          : 'rgba(255, 241, 242, 0.96)';
      const stateGlyph = isFloat ? '▲' : isNeutral ? '◆' : '▼';

      ctx.save();
      ctx.font = '700 12.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      const titleW = ctx.measureText(`${stateGlyph} ${stateTitle}`).width;
      const pillW = Math.min(width - 36, titleW + 28);
      const pillX = width - pillW - 18;
      const pillY = 14;
      roundRectPath(ctx, pillX, pillY, pillW, 34, 10);
      ctx.fillStyle = badgeBg;
      ctx.fill();
      ctx.strokeStyle = badgeColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = badgeColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${stateGlyph} ${stateTitle}`, pillX + pillW / 2, pillY + 17);

      // Top-left fluid/object comparison summary
      const liqName = lang === 'bn' ? fluidStyle.nameBn : fluidStyle.nameEn;
      ctx.font = '600 12px "IBM Plex Mono", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(
        `ρ_obj: ${s.objectDensity}  vs  ρ_liq: ${s.liquidDensity} kg/m³ (${liqName})`,
        18,
        30
      );
      ctx.restore();

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isHovering]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[480px] rounded-2xl overflow-hidden bg-white border border-sky-200 shadow-sm"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`block w-full h-full touch-none select-none ${
          isDragging ? 'cursor-grabbing' : isHovering ? 'cursor-grab' : 'cursor-default'
        }`}
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm border border-sky-200 px-3.5 py-1 rounded-full text-xs font-medium text-slate-700 shadow-xs whitespace-nowrap">
        {copy.dragHintM2}
      </div>
    </div>
  );
};
