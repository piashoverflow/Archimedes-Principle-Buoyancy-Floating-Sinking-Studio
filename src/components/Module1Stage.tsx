import React, { useEffect, useRef, useState } from 'react';
import {
  GRAVITY,
  MODULE1_LIQUIDS,
  MODULE1_MATERIALS,
  type Language,
  type Module1State,
} from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';
import {
  drawLabGridBackground,
  drawTexturedBlock,
  drawVectorArrow,
  roundRectPath,
} from '../utils/canvasHelpers';

interface Module1StageProps {
  state: Module1State;
  language: Language;
  copy: StudioCopy;
  onImmersionChange: (pct: number) => void;
  onAutoPlayStop: () => void;
}

interface PourDrop {
  t: number; // 0..1 progress along parabola
  speed: number;
  radius: number;
  offset: number;
}

export const Module1Stage: React.FC<Module1StageProps> = ({
  state,
  language,
  copy,
  onImmersionChange,
  onAutoPlayStop,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHoveringBlock, setIsHoveringBlock] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Keep latest props in ref for smooth 60fps loop without recreating RAF
  const stateRef = useRef(state);
  stateRef.current = state;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const langRef = useRef(language);
  langRef.current = language;
  const onImmersionRef = useRef(onImmersionChange);
  onImmersionRef.current = onImmersionChange;
  const onAutoPlayStopRef = useRef(onAutoPlayStop);
  onAutoPlayStopRef.current = onAutoPlayStop;

  // Dynamic visual animation state
  const animRef = useRef({
    displayedImmersion: state.immersionPct,
    beakerVolumeRatio: state.immersionPct / 100,
    flowIntensity: 0,
    ripplePhase: 0,
    drops: [] as PourDrop[],
    blockBounds: { x: 0, y: 0, w: 0, h: 0 },
    dragRange: { yTop: 0, yBottom: 0 },
    dragging: false,
    dragOffsetY: 0,
  });

  // Pointer interaction helpers
  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const hitTestBlock = (px: number, py: number) => {
    const b = animRef.current.blockBounds;
    const pad = 14;
    return (
      px >= b.x - pad &&
      px <= b.x + b.w + pad &&
      py >= b.y - pad &&
      py <= b.y + b.h + pad
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (hitTestBlock(pt.x, pt.y)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      if (stateRef.current.autoPlaying) {
        onAutoPlayStopRef.current();
      }
      animRef.current.dragging = true;
      animRef.current.dragOffsetY = pt.y - animRef.current.blockBounds.y;
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (animRef.current.dragging) {
      const { yTop, yBottom } = animRef.current.dragRange;
      const targetTopY = pt.y - animRef.current.dragOffsetY;
      const span = Math.max(1, yBottom - yTop);
      const rawPct = ((targetTopY - yTop) / span) * 100;
      const clampedPct = Math.round(Math.max(0, Math.min(100, rawPct)));
      onImmersionRef.current(clampedPct);
    } else {
      const hit = hitTestBlock(pt.x, pt.y);
      setIsHoveringBlock(hit);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (animRef.current.dragging) {
      animRef.current.dragging = false;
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
      height = Math.max(460, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const c = copyRef.current;
      const lang = langRef.current;
      const a = animRef.current;

      // Auto-dip playback logic
      if (s.autoPlaying && !a.dragging) {
        const nextVal = s.immersionPct + dt * 24;
        if (nextVal >= 100) {
          onImmersionRef.current(100);
          onAutoPlayStopRef.current();
        } else {
          onImmersionRef.current(Number(nextVal.toFixed(1)));
        }
      }

      // Smoothly interpolate visual immersion and compute flow stream intensity
      const prevImm = a.displayedImmersion;
      const diff = s.immersionPct - prevImm;
      a.displayedImmersion += diff * Math.min(1, dt * 14);
      if (Math.abs(diff) < 0.05) a.displayedImmersion = s.immersionPct;

      const deltaImm = a.displayedImmersion - prevImm;
      if (deltaImm > 0.02) {
        a.flowIntensity = Math.min(1, a.flowIntensity + dt * 6.5 + deltaImm * 0.14);
      } else {
        a.flowIntensity = Math.max(0, a.flowIntensity - dt * 2.4);
      }

      // Beaker collected liquid tracks current submerged volume cleanly
      const targetRatio = a.displayedImmersion / 100;
      a.beakerVolumeRatio += (targetRatio - a.beakerVolumeRatio) * Math.min(1, dt * 7);
      a.ripplePhase += dt * (2.6 + a.flowIntensity * 6);

      // Update pouring droplet particles
      if (a.flowIntensity > 0.08 && Math.random() < a.flowIntensity * 0.75) {
        a.drops.push({
          t: 0,
          speed: 1.55 + Math.random() * 0.45,
          radius: 2.2 + Math.random() * 2.2,
          offset: (Math.random() - 0.5) * 3.5,
        });
      }
      a.drops.forEach((d) => {
        d.t += dt * d.speed;
      });
      a.drops = a.drops.filter((d) => d.t <= 1.02);

      // Physics calculation
      const mat = MODULE1_MATERIALS.find((m) => m.id === s.materialId) || MODULE1_MATERIALS[0];
      const liq = MODULE1_LIQUIDS.find((l) => l.id === s.liquidId) || MODULE1_LIQUIDS[0];
      const volM3 = s.volumeCm3 * 1e-6;
      const subFrac = a.displayedImmersion / 100;
      const vSubCm3 = s.volumeCm3 * subFrac;
      const wAir = volM3 * mat.density * GRAVITY;
      const buoyancy = volM3 * subFrac * liq.density * GRAVITY;
      const wFluid = Math.max(0, wAir - buoyancy);
      const wDisplaced = volM3 * a.beakerVolumeRatio * liq.density * GRAVITY;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Background
      drawLabGridBackground(ctx, width, height);

      // Responsive layout geometry
      const benchY = height - 56;
      const centerX = width * 0.45;

      // Lab bench surface
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, height);
      benchGrad.addColorStop(0, '#dbeafe');
      benchGrad.addColorStop(0.12, '#e2e8f0');
      benchGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, width, height - benchY);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(width, benchY);
      ctx.stroke();

      // 2. Retort Stand (left side of Eureka Can)
      const standX = Math.max(46, centerX - 165);
      const standTopY = 38;
      // Heavy base
      roundRectPath(ctx, standX - 24, benchY - 14, 118, 14, 4);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Vertical steel pole
      const poleGrad = ctx.createLinearGradient(standX - 5, 0, standX + 5, 0);
      poleGrad.addColorStop(0, '#64748b');
      poleGrad.addColorStop(0.45, '#e2e8f0');
      poleGrad.addColorStop(1, '#475569');
      ctx.fillStyle = poleGrad;
      ctx.fillRect(standX - 5, standTopY, 10, benchY - 14 - standTopY);
      // Horizontal arm extending to centerX
      const armY = 58;
      ctx.fillStyle = '#475569';
      ctx.fillRect(standX - 8, armY - 9, 16, 18);
      roundRectPath(ctx, standX + 4, armY - 5, centerX - standX + 12, 10, 4);
      ctx.fillStyle = '#64748b';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 3. Eureka Overflow Can Geometry
      const canW = Math.min(168, Math.max(128, width * 0.24));
      const canH = Math.min(188, Math.max(150, height * 0.34));
      const canX = centerX - canW / 2;
      const canY = benchY - canH;
      const spoutY = canY + 46; // Liquid brim level inside can
      const spoutLen = 46;
      const spoutDrop = 20;
      const spoutTipX = canX + canW + spoutLen;
      const spoutTipY = spoutY + spoutDrop;

      // 4. Lower Digital Scale & Catch Beaker Geometry (to the right of Eureka Can)
      const scaleW = Math.min(156, Math.max(122, width * 0.22));
      const scaleH = 54;
      const beakerW = scaleW * 0.72;
      const beakerH = 114;
      const scaleX = Math.min(width - scaleW - 22, spoutTipX - scaleW * 0.36);
      const scaleY = benchY - scaleH;
      const beakerX = scaleX + (scaleW - beakerW) / 2;
      const beakerY = scaleY - beakerH - 4;

      // 5. Block dimensions & vertical immersion mapping
      const volScale = 0.78 + ((s.volumeCm3 - 100) / 900) * 0.34;
      const blockW = Math.round(58 * volScale);
      const blockH = Math.round(62 * volScale);
      const blockX = centerX - blockW / 2;

      // 0% immersion -> block bottom just above liquid surface (spoutY - 12)
      // 100% immersion -> block top well below liquid surface (spoutY + 22)
      const yTopZero = spoutY - blockH - 18;
      const yTopFull = Math.min(canY + canH - blockH - 14, spoutY + 26);
      // Note: Exact physical transition happens between (spoutY - blockH) and spoutY.
      // Let's map 0% cleanly to block hovering slightly above surface and 1..100% smoothly submerging.
      let blockY: number;
      if (a.displayedImmersion <= 0.1) {
        blockY = yTopZero;
      } else {
        // 0..100% linearly submerges block from bottom touching spoutY to top at spoutY + 18
        const touchY = spoutY - blockH;
        const deepY = Math.min(canY + canH - blockH - 16, spoutY + 20);
        // Smooth transition from hover gap into touch over first 4%
        const entryBlend = Math.min(1, a.displayedImmersion / 5);
        const submergedY = touchY + (a.displayedImmersion / 100) * (deepY - touchY);
        blockY = yTopZero * (1 - entryBlend) + submergedY * entryBlend;
      }
      // Actually keep direct 1-to-1 linear drag range from touch-hover to deep
      a.blockBounds = { x: blockX, y: blockY, w: blockW, h: blockH };
      a.dragRange = { yTop: yTopZero, yBottom: yTopFull };

      // 6. Upper Digital Spring Balance (mounted on arm at centerX)
      const sbW = 94;
      const sbH = 116;
      const sbX = centerX - sbW / 2;
      const sbY = armY + 12;

      // Hanger ring
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(centerX, armY + 6, 6, 0, Math.PI * 2);
      ctx.stroke();

      // Balance body
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      roundRectPath(ctx, sbX, sbY, sbW, sbH, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Digital LCD screen inside spring balance
      roundRectPath(ctx, sbX + 8, sbY + 10, sbW - 16, 36, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${wFluid.toFixed(2)} N`, centerX, sbY + 24);
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(
        subFrac > 0.005 ? `ΔW: -${buoyancy.toFixed(2)} N` : 'W_air',
        centerX,
        sbY + 38
      );

      // Internal glass slot showing animated spring coil
      roundRectPath(ctx, centerX - 15, sbY + 52, 30, 56, 6);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Draw helical spring coils (stretch proportional to wFluid / maxRef)
      const stretchRatio = Math.min(1, Math.max(0.18, wFluid / Math.max(wAir, 1)));
      const springTop = sbY + 57;
      const springLen = 18 + stretchRatio * 28;
      const coils = 7;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, springTop);
      for (let i = 0; i <= coils; i++) {
        const cy = springTop + (i / coils) * springLen;
        const cx = centerX + (i === 0 || i === coils ? 0 : i % 2 === 0 ? -8 : 8);
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();

      // Red pointer bar at bottom of spring
      const pointerY = springTop + springLen;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 11, pointerY);
      ctx.lineTo(centerX + 11, pointerY);
      ctx.stroke();

      // Hook & suspension cord from spring balance to block top
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(centerX, pointerY);
      ctx.lineTo(centerX, sbY + sbH + 8);
      ctx.stroke();

      // Suspension wire to block
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(centerX, sbY + sbH + 8);
      ctx.lineTo(centerX, blockY - 6);
      ctx.stroke();

      // Block top eyelet ring
      ctx.strokeStyle = mat.borderColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(centerX, blockY - 3, 5, 0, Math.PI * 2);
      ctx.stroke();

      // 7. Eureka Overflow Can — Back Liquid Layer
      // Liquid inside can sits right at spoutY
      const liqGrad = ctx.createLinearGradient(0, spoutY, 0, canY + canH);
      liqGrad.addColorStop(0, liq.bodyTop);
      liqGrad.addColorStop(1, liq.bodyBottom);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(canX + 4, spoutY);
      // Gentle surface wave
      for (let wx = canX + 4; wx <= canX + canW - 4; wx += 6) {
        const waveAmp = 1.2 + a.flowIntensity * 2.6;
        const wy = spoutY + Math.sin(wx * 0.08 + a.ripplePhase) * waveAmp;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(canX + canW - 4, canY + canH - 4);
      ctx.lineTo(canX + 4, canY + canH - 4);
      ctx.closePath();
      ctx.fillStyle = liqGrad;
      ctx.fill();
      ctx.restore();

      // 8. Draw Suspended Block (behind front glass wall)
      drawTexturedBlock(
        ctx,
        blockX,
        blockY,
        blockW,
        blockH,
        mat,
        `${mat.density}`,
        isHoveringBlock || a.dragging
      );

      // Subtle translucent liquid tint over submerged portion of block
      const submergedTop = Math.max(blockY, spoutY);
      if (submergedTop < blockY + blockH) {
        ctx.save();
        ctx.fillStyle = liq.bodyTop;
        ctx.globalAlpha = 0.42;
        ctx.fillRect(blockX, submergedTop, blockW, blockY + blockH - submergedTop);
        ctx.restore();
      }

      // 9. Eureka Can Glass Walls & Side Spout
      ctx.save();
      // Glass highlight left edge
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(canX + 8, canY + 8, 8, canH - 18);

      // Main container walls (open top, spout gap on right)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(canX, canY);
      ctx.lineTo(canX, canY + canH);
      ctx.lineTo(canX + canW, canY + canH);
      ctx.lineTo(canX + canW, spoutY + 12);
      // Lower spout lip
      ctx.lineTo(spoutTipX, spoutTipY + 7);
      ctx.stroke();

      // Upper right wall & upper spout lip
      ctx.beginPath();
      ctx.moveTo(canX + canW, canY);
      ctx.lineTo(canX + canW, spoutY - 2);
      ctx.lineTo(spoutTipX + 2, spoutTipY - 4);
      ctx.stroke();

      // Spout fluid inside channel when pouring
      if (a.flowIntensity > 0.04) {
        ctx.save();
        ctx.strokeStyle = liq.streamColor;
        ctx.lineWidth = Math.max(2, 6.5 * a.flowIntensity);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(canX + canW - 4, spoutY + 4);
        ctx.lineTo(spoutTipX, spoutTipY + 1);
        ctx.stroke();
        ctx.restore();
      }

      // Meniscus surface line inside Eureka can
      ctx.strokeStyle = liq.meniscusColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let wx = canX + 4; wx <= canX + canW - 4; wx += 5) {
        const waveAmp = 1.2 + a.flowIntensity * 2.6;
        const wy = spoutY + Math.sin(wx * 0.08 + a.ripplePhase) * waveAmp;
        if (wx === canX + 4) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();

      // 10. Animated Parabolic Overflow Stream & Droplets into Catch Beaker
      const maxBeakerFillH = beakerH - 18;
      const beakerLiquidH = Math.max(0, a.beakerVolumeRatio * maxBeakerFillH * (s.volumeCm3 / 1000 * 0.65 + 0.35));
      const beakerLiquidY = beakerY + beakerH - 4 - beakerLiquidH;
      const landingX = beakerX + beakerW * 0.42;
      const landingY = beakerLiquidY;

      if (a.flowIntensity > 0.03) {
        ctx.save();
        // Smooth parabolic liquid stream
        const ctrlX = spoutTipX + (landingX - spoutTipX) * 0.68;
        const ctrlY = spoutTipY + 12;

        // Outer translucent stream
        ctx.strokeStyle = liq.streamColor;
        ctx.lineWidth = 2.5 + a.flowIntensity * 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(spoutTipX, spoutTipY + 1);
        ctx.quadraticCurveTo(ctrlX, ctrlY, landingX, landingY);
        ctx.stroke();

        // Bright inner specular highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = Math.max(1, a.flowIntensity * 2.2);
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -now * 0.14;
        ctx.beginPath();
        ctx.moveTo(spoutTipX, spoutTipY + 1);
        ctx.quadraticCurveTo(ctrlX, ctrlY, landingX, landingY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Splash crown at landing point
        ctx.strokeStyle = liq.meniscusColor;
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 2; r++) {
          const rad = ((now * 0.04 + r * 10) % 16) + 3;
          ctx.globalAlpha = Math.max(0, 1 - rad / 19) * a.flowIntensity;
          ctx.beginPath();
          ctx.ellipse(landingX, landingY, rad, rad * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw individual droplets along parabola
      ctx.save();
      ctx.fillStyle = liq.streamColor;
      const ctrlX = spoutTipX + (landingX - spoutTipX) * 0.68;
      const ctrlY = spoutTipY + 12;
      for (const d of a.drops) {
        const omt = 1 - d.t;
        const dx = omt * omt * spoutTipX + 2 * omt * d.t * ctrlX + d.t * d.t * landingX + d.offset;
        const dy = omt * omt * (spoutTipY + 1) + 2 * omt * d.t * ctrlY + d.t * d.t * landingY;
        ctx.beginPath();
        ctx.arc(dx, dy, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 11. Catch Beaker (with graduated ticks & displaced liquid)
      ctx.save();
      if (beakerLiquidH > 1) {
        const bGrad = ctx.createLinearGradient(0, beakerLiquidY, 0, beakerY + beakerH);
        bGrad.addColorStop(0, liq.bodyTop);
        bGrad.addColorStop(1, liq.bodyBottom);

        ctx.beginPath();
        ctx.moveTo(beakerX + 3, beakerLiquidY);
        for (let wx = beakerX + 3; wx <= beakerX + beakerW - 3; wx += 5) {
          const wy =
            beakerLiquidY +
            Math.sin(wx * 0.14 + a.ripplePhase * 1.4) * (0.8 + a.flowIntensity * 2.2);
          ctx.lineTo(wx, wy);
        }
        ctx.lineTo(beakerX + beakerW - 3, beakerY + beakerH - 3);
        ctx.lineTo(beakerX + 3, beakerY + beakerH - 3);
        ctx.closePath();
        ctx.fillStyle = bGrad;
        ctx.fill();

        // Surface line
        ctx.strokeStyle = liq.meniscusColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(beakerX + 3, beakerLiquidY);
        ctx.lineTo(beakerX + beakerW - 3, beakerLiquidY);
        ctx.stroke();
      }

      // Beaker walls
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(beakerX - 4, beakerY);
      ctx.lineTo(beakerX, beakerY + 6);
      ctx.lineTo(beakerX, beakerY + beakerH);
      ctx.lineTo(beakerX + beakerW, beakerY + beakerH);
      ctx.lineTo(beakerX + beakerW, beakerY);
      ctx.stroke();

      // Graduation tick lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
      ctx.lineWidth = 1.2;
      for (let i = 1; i <= 5; i++) {
        const ty = beakerY + beakerH - (i / 6) * (beakerH - 12);
        ctx.beginPath();
        ctx.moveTo(beakerX + beakerW - (i % 2 === 0 ? 14 : 9), ty);
        ctx.lineTo(beakerX + beakerW - 2, ty);
        ctx.stroke();
      }

      // Volume tag inside catch beaker
      if (vSubCm3 >= 5) {
        ctx.font = '700 10.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(vSubCm3)} cm³`, beakerX + beakerW / 2, beakerY + beakerH - 12);
      }
      ctx.restore();

      // 12. Lower Digital Weighing Scale
      ctx.save();
      // Stainless steel weighing pan
      roundRectPath(ctx, scaleX + 12, scaleY - 5, scaleW - 24, 7, 3);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Scale chassis
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      roundRectPath(ctx, scaleX, scaleY, scaleW, scaleH, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Digital LCD readout
      roundRectPath(ctx, scaleX + 12, scaleY + 10, scaleW - 24, 34, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fill();

      ctx.font = '700 15px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${wDisplaced.toFixed(2)} N`, scaleX + scaleW / 2, scaleY + 23);

      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('TARE: 0.00 N', scaleX + scaleW / 2, scaleY + 36);
      ctx.restore();

      // 13. Component Apparatus Labels (clean unboxed text)
      ctx.save();
      ctx.font = '600 11.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      ctx.fillText(c.m1.springBalance, centerX, sbY - 12);
      ctx.fillText(c.m1.eurekaCan, centerX, benchY + 22);
      ctx.fillText(c.m1.digitalScale, scaleX + scaleW / 2, benchY + 22);
      ctx.fillText(c.m1.catchBeaker, beakerX + beakerW / 2, beakerY - 12);
      ctx.restore();

      // 14. Optional Free-Body Force Vectors on Block
      if (s.showVectors) {
        const cx = blockX + blockW / 2;
        const cy = blockY + blockH / 2;
        const pxPerN = Math.min(7.5, 95 / Math.max(wAir, 6));
        const lenW = Math.min(115, Math.max(24, wAir * pxPerN));
        const lenU = Math.min(115, buoyancy * pxPerN);
        const lenT = Math.min(115, wFluid * pxPerN);

        // Downward Weight W (rose-red)
        drawVectorArrow(ctx, cx, cy, cy + lenW, '#e11d48', `W = ${wAir.toFixed(2)} N`, 'left');
        // Upward Tension T (sky-blue)
        if (wFluid > 0.05) {
          drawVectorArrow(ctx, cx - 10, cy, cy - lenT, '#0284c7', `T = ${wFluid.toFixed(2)} N`, 'left');
        }
        // Upward Buoyancy U (emerald-green)
        if (buoyancy > 0.05) {
          drawVectorArrow(
            ctx,
            cx + 12,
            cy + blockH * 0.15,
            cy + blockH * 0.15 - Math.max(22, lenU),
            '#059669',
            `U = ${buoyancy.toFixed(2)} N`,
            'right'
          );
        }
      }

      // 15. Top-right Archimedes Verification Banner on Canvas
      const isVerified = subFrac > 0.01;
      const badgeW = Math.min(285, width * 0.44);
      const badgeH = isVerified ? 54 : 38;
      const badgeX = width - badgeW - 18;
      const badgeY = 16;

      ctx.save();
      roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 12);
      ctx.fillStyle = isVerified ? 'rgba(236, 253, 245, 0.96)' : 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.strokeStyle = isVerified ? '#059669' : '#bae6fd';
      ctx.lineWidth = isVerified ? 1.8 : 1.4;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      if (isVerified) {
        ctx.font = '700 12.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#047857';
        ctx.fillText(`✓ ${c.m1.verifiedTitle}`, badgeX + 14, badgeY + 19);

        ctx.font = '600 11.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#065f46';
        ctx.fillText(
          `ΔW = ${buoyancy.toFixed(2)} N = W_disp (${wDisplaced.toFixed(2)} N)`,
          badgeX + 14,
          badgeY + 38
        );
      } else {
        ctx.font = '600 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText(c.m1.lowerToVerify, badgeX + 14, badgeY + 19);
      }
      ctx.restore();

      // Liquid medium indicator top-left
      ctx.save();
      const liqLabel = lang === 'bn' ? liq.nameBn : liq.nameEn;
      const matLabel = lang === 'bn' ? mat.nameBn : mat.nameEn;
      ctx.font = '600 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(`${matLabel} (${mat.density} kg/m³)  ·  ${liqLabel} (${liq.density} kg/m³)`, 18, 26);
      ctx.restore();

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isHoveringBlock]);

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
          isDragging ? 'cursor-grabbing' : isHoveringBlock ? 'cursor-grab' : 'cursor-default'
        }`}
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm border border-sky-200 px-3.5 py-1 rounded-full text-xs font-medium text-slate-700 shadow-xs whitespace-nowrap">
        {copy.dragHintM1}
      </div>
    </div>
  );
};
