import React, { useEffect, useRef } from 'react';
import {
  GRAVITY,
  type Language,
  type Module3State,
  type Module3SubmarineLive,
} from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';
import {
  drawLabGridBackground,
  drawVectorArrow,
  roundRectPath,
} from '../utils/canvasHelpers';

interface Module3StageProps {
  state: Module3State;
  language: Language;
  copy: StudioCopy;
  onMeltChange: (pct: number) => void;
  onMeltStop: () => void;
  onSubmarineLive: (live: Module3SubmarineLive) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

const CONTAINER_COLORS = [
  '#e11d48',
  '#0284c7',
  '#d97706',
  '#059669',
  '#4f46e5',
  '#ea580c',
  '#0d9488',
  '#b91c1c',
];

export const Module3Stage: React.FC<Module3StageProps> = ({
  state,
  language,
  copy,
  onMeltChange,
  onMeltStop,
  onSubmarineLive,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const langRef = useRef(language);
  langRef.current = language;
  const onMeltChangeRef = useRef(onMeltChange);
  onMeltChangeRef.current = onMeltChange;
  const onMeltStopRef = useRef(onMeltStop);
  onMeltStopRef.current = onMeltStop;
  const onSubLiveRef = useRef(onSubmarineLive);
  onSubLiveRef.current = onSubmarineLive;

  const animRef = useRef({
    // Ship dynamic animation
    shipDraftVisual: 2.0,
    shipSinkProgress: 0,
    shipTilt: 0,
    // Submarine dynamic animation
    subDepth: 28, // meters (0..80)
    subVel: 0,
    prevBallast: state.ballastPct,
    propAngle: 0,
    // Ice melt droplets
    particles: [] as Particle[],
    wavePhase: 0,
    lastSubEmit: 0,
  });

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

    const drawOceanBackdrop = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      surfaceY: number,
      seabedY: number,
      wavePhase: number,
      deepMode = false
    ) => {
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, surfaceY);
      sky.addColorStop(0, '#f0f9ff');
      sky.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, surfaceY + 12);

      // Ocean gradient
      const sea = ctx.createLinearGradient(0, surfaceY, 0, seabedY);
      if (deepMode) {
        sea.addColorStop(0, 'rgba(56, 189, 248, 0.56)');
        sea.addColorStop(0.45, 'rgba(2, 132, 199, 0.72)');
        sea.addColorStop(1, 'rgba(12, 74, 110, 0.88)');
      } else {
        sea.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
        sea.addColorStop(0.55, 'rgba(14, 165, 233, 0.62)');
        sea.addColorStop(1, 'rgba(3, 105, 161, 0.78)');
      }

      ctx.beginPath();
      ctx.moveTo(0, surfaceY);
      for (let x = 0; x <= w; x += 8) {
        const wy =
          surfaceY +
          Math.sin(x * 0.025 + wavePhase) * 3.5 +
          Math.cos(x * 0.055 - wavePhase * 1.3) * 1.6;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, seabedY);
      ctx.lineTo(0, seabedY);
      ctx.closePath();
      ctx.fillStyle = sea;
      ctx.fill();

      // Surface foam highlight
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const wy =
          surfaceY +
          Math.sin(x * 0.025 + wavePhase) * 3.5 +
          Math.cos(x * 0.055 - wavePhase * 1.3) * 1.6;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // Seabed floor
      const bed = ctx.createLinearGradient(0, seabedY, 0, h);
      bed.addColorStop(0, '#cbd5e1');
      bed.addColorStop(0.25, '#94a3b8');
      bed.addColorStop(1, '#64748b');
      ctx.fillStyle = bed;
      ctx.fillRect(0, seabedY, w, h - seabedY);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, seabedY);
      ctx.lineTo(w, seabedY);
      ctx.stroke();
    };

    const renderShipScenario = (
      ctx: CanvasRenderingContext2D,
      dt: number,
      now: number,
      s: Module3State,
      c: StudioCopy
    ) => {
      const a = animRef.current;
      const surfaceY = height * 0.44;
      const seabedY = height - 48;

      drawOceanBackdrop(ctx, width, height, surfaceY, seabedY, a.wavePhase, false);

      // Physics for Hull (1000 t steel, 4500 m³ internal volume, 9.0 m hull depth)
      const hullMass = 1000;
      const hullVol = 4500;
      const maxHullDepthM = 9.0;
      const totalMass = hullMass + s.cargoMassTons;
      const isSunk = totalMass > hullVol; // > 4500 t (ρ_avg > 1000 kg/m³)
      const targetDraft = Math.min(maxHullDepthM, (totalMass / hullVol) * maxHullDepthM);

      a.shipDraftVisual += (targetDraft - a.shipDraftVisual) * Math.min(1, dt * 6);
      const targetSink = isSunk ? 1 : 0;
      a.shipSinkProgress += (targetSink - a.shipSinkProgress) * Math.min(1, dt * 1.6);
      const targetTilt = isSunk
        ? 0.24
        : Math.sin(now * 0.0018) * (0.018 + (s.cargoMassTons / 4000) * 0.014);
      a.shipTilt += (targetTilt - a.shipTilt) * Math.min(1, dt * 4);

      // Spawn bubbles if ship is sinking
      if (isSunk && a.shipSinkProgress < 0.96 && Math.random() < 0.45) {
        a.particles.push({
          x: width * 0.64 + (Math.random() - 0.5) * 130,
          y: surfaceY + a.shipSinkProgress * (seabedY - surfaceY - 50),
          vx: (Math.random() - 0.5) * 18,
          vy: -(45 + Math.random() * 55),
          r: 2.2 + Math.random() * 3.8,
          alpha: 0.85,
        });
      }

      // --- LEFT: SOLID IRON BLOCK (1000 t) SUNK ON SEABED ---
      const solidW = 68;
      const solidH = 56;
      const solidX = Math.max(36, width * 0.16 - solidW / 2);
      const solidY = seabedY - solidH;

      ctx.save();
      roundRectPath(ctx, solidX, solidY, solidW, solidH, 6);
      const steelGrad = ctx.createLinearGradient(solidX, solidY, solidX + solidW, solidY + solidH);
      steelGrad.addColorStop(0, '#64748b');
      steelGrad.addColorStop(0.5, '#334155');
      steelGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = steelGrad;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('1000 t', solidX + solidW / 2, solidY + solidH / 2 - 7);
      ctx.font = '600 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('7870 kg/m³', solidX + solidW / 2, solidY + solidH / 2 + 8);

      // Solid block vectors (W >> U)
      drawVectorArrow(ctx, solidX + solidW / 2 - 8, solidY + 12, solidY + 52, '#e11d48', 'W', 'left');
      drawVectorArrow(ctx, solidX + solidW / 2 + 12, solidY + 26, solidY + 6, '#059669', 'U', 'right');

      // Solid block label above
      ctx.font = '700 11.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(c.m3.solidBlockLabel, solidX + solidW / 2, solidY - 22);
      ctx.restore();

      // Vertical divider line between solid comparison & ship zone
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(width * 0.32, 62);
      ctx.lineTo(width * 0.32, seabedY - 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // --- RIGHT: HOLLOW CARGO SHIP HULL (1000 t steel + cargo) ---
      const shipCenterX = width * 0.65;
      const hullTopW = Math.min(270, width * 0.44);
      const hullBotW = hullTopW * 0.74;
      const hullH = 92; // corresponds to 9.0 m hull depth
      const pxPerMeter = hullH / maxHullDepthM;
      const bobY = isSunk ? 0 : Math.sin(now * 0.0028) * 3.2;

      const draftPx = a.shipDraftVisual * pxPerMeter;
      const maxSinkDrop = seabedY - surfaceY - hullH + 8;
      const deckY = surfaceY - (hullH - draftPx) + bobY + a.shipSinkProgress * maxSinkDrop;

      ctx.save();
      ctx.translate(shipCenterX, deckY + hullH * 0.5);
      ctx.rotate(a.shipTilt);
      ctx.translate(-shipCenterX, -(deckY + hullH * 0.5));

      const leftTopX = shipCenterX - hullTopW / 2;
      const rightTopX = shipCenterX + hullTopW / 2;
      const leftBotX = shipCenterX - hullBotW / 2;
      const rightBotX = shipCenterX + hullBotW / 2;
      const hullBotY = deckY + hullH;

      // Bridge / cabin superstructure on stern (left side of deck)
      const bridgeW = 46;
      const bridgeH = 44;
      const bridgeX = leftTopX + 18;
      const bridgeY = deckY - bridgeH;
      roundRectPath(ctx, bridgeX, bridgeY, bridgeW, bridgeH, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Bridge windows
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(bridgeX + 8, bridgeY + 10, bridgeW - 16, 10);
      // Red funnel
      roundRectPath(ctx, bridgeX + 12, bridgeY - 18, 16, 18, 3);
      ctx.fillStyle = '#e11d48';
      ctx.fill();
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Stackable Cargo Containers on deck (each container represents 250 t, max 16 containers = 4000 t)
      const numContainers = Math.round(s.cargoMassTons / 250);
      const cols = 4;
      const cargoZoneStart = bridgeX + bridgeW + 10;
      const cargoZoneW = rightTopX - 18 - cargoZoneStart;
      const contW = Math.max(24, cargoZoneW / cols - 4);
      const contH = 16;

      for (let i = 0; i < numContainers; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = cargoZoneStart + col * (contW + 4);
        const cy = deckY - (row + 1) * (contH + 2);
        roundRectPath(ctx, cx, cy, contW, contH, 2.5);
        ctx.fillStyle = CONTAINER_COLORS[i % CONTAINER_COLORS.length];
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Corrugated ribs
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + contW * 0.33, cy + 2);
        ctx.lineTo(cx + contW * 0.33, cy + contH - 2);
        ctx.moveTo(cx + contW * 0.66, cy + 2);
        ctx.lineTo(cx + contW * 0.66, cy + contH - 2);
        ctx.stroke();
      }

      // Outer Steel Hull Shell
      ctx.beginPath();
      ctx.moveTo(leftTopX, deckY);
      ctx.lineTo(rightTopX, deckY);
      ctx.lineTo(rightBotX, hullBotY);
      ctx.lineTo(leftBotX, hullBotY);
      ctx.closePath();

      const hullGrad = ctx.createLinearGradient(0, deckY, 0, hullBotY);
      hullGrad.addColorStop(0, '#334155');
      hullGrad.addColorStop(0.55, '#1e293b');
      hullGrad.addColorStop(0.56, '#be123c'); // Anti-fouling red below waterline
      hullGrad.addColorStop(1, '#881337');
      ctx.fillStyle = hullGrad;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Cutaway Interior Hollow Air Cavity (shows why average density is low!)
      const wall = 13;
      ctx.beginPath();
      ctx.moveTo(leftTopX + wall + 4, deckY + 8);
      ctx.lineTo(rightTopX - wall - 4, deckY + 8);
      ctx.lineTo(rightBotX - wall, hullBotY - wall);
      ctx.lineTo(leftBotX + wall, hullBotY - wall);
      ctx.closePath();
      ctx.fillStyle = isSunk ? 'rgba(14, 165, 233, 0.72)' : 'rgba(240, 249, 255, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Label inside hollow cavity
      ctx.font = '700 11.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = isSunk ? '#ffffff' : '#0369a1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        isSunk
          ? langRef.current === 'bn'
            ? 'পানি ঢুকে গেছে!'
            : 'FLOODED!'
          : langRef.current === 'bn'
            ? 'ফাঁপা বায়ু গহ্বর (4500 m³)'
            : 'Hollow Air Cavity (4500 m³)',
        shipCenterX,
        deckY + hullH * 0.44
      );
      const avgDensity = (totalMass * 1000) / hullVol;
      ctx.font = '600 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = isSunk ? '#fef08a' : '#334155';
      ctx.fillText(`ρ_avg = ${Math.round(avgDensity)} kg/m³`, shipCenterX, deckY + hullH * 0.66);

      // Plimsoll Load Line mark on bow
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rightTopX - 24, deckY + hullH * 0.25, 5, 0, Math.PI * 2);
      ctx.moveTo(rightTopX - 32, deckY + hullH * 0.25);
      ctx.lineTo(rightTopX - 16, deckY + hullH * 0.25);
      ctx.stroke();

      ctx.restore();

      // Ship Force Vectors (outside tilt transform so they stay cleanly vertical)
      const weightMN = (totalMass * 1000 * GRAVITY) / 1e6;
      const displacedTons = Math.min(hullVol, totalMass);
      const buoyancyMN = (displacedTons * 1000 * GRAVITY) / 1e6;
      const vecScale = 1.85;

      drawVectorArrow(
        ctx,
        shipCenterX - 16,
        deckY + hullH * 0.48,
        deckY + hullH * 0.48 + Math.min(105, weightMN * vecScale),
        '#e11d48',
        `W = ${weightMN.toFixed(1)} MN`,
        'left'
      );
      drawVectorArrow(
        ctx,
        shipCenterX + 16,
        deckY + hullH * 0.65,
        deckY + hullH * 0.65 - Math.min(105, buoyancyMN * vecScale),
        '#059669',
        `U = ${buoyancyMN.toFixed(1)} MN`,
        'right'
      );

      // Draft & Freeboard bracket beside hull when floating
      if (!isSunk) {
        const bracketX = shipCenterX + hullTopW / 2 + 24;
        if (bracketX < width - 70) {
          ctx.save();
          // Freeboard (above surface)
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bracketX, deckY);
          ctx.lineTo(bracketX, surfaceY);
          ctx.stroke();
          // Draft (below surface)
          ctx.strokeStyle = '#0284c7';
          ctx.beginPath();
          ctx.moveTo(bracketX, surfaceY);
          ctx.lineTo(bracketX, deckY + hullH);
          ctx.stroke();

          ctx.font = '600 10.5px "IBM Plex Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#059669';
          ctx.fillText(`f=${(maxHullDepthM - a.shipDraftVisual).toFixed(1)}m`, bracketX + 6, (deckY + surfaceY) / 2);
          ctx.fillStyle = '#0369a1';
          ctx.fillText(`d=${a.shipDraftVisual.toFixed(1)}m`, bracketX + 6, (surfaceY + deckY + hullH) / 2);
          ctx.restore();
        }
      }

      // Update & draw bubbles
      ctx.save();
      for (const pt of a.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.y < surfaceY + 4) pt.alpha = 0;
        if (pt.alpha > 0.05) {
          ctx.strokeStyle = `rgba(255,255,255,${pt.alpha})`;
          ctx.fillStyle = `rgba(224,242,254,${pt.alpha * 0.45})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      a.particles = a.particles.filter((pt) => pt.alpha > 0.05);
      ctx.restore();

      // Top Status Banner
      const isWarning = !isSunk && totalMass >= 3800;
      const statusText = isSunk
        ? c.m3.capsizedAlert
        : isWarning
          ? c.m3.overloadWarn
          : c.m3.safeFloat;
      const statusColor = isSunk ? '#e11d48' : isWarning ? '#d97706' : '#059669';
      const statusBg = isSunk
        ? 'rgba(255,241,242,0.96)'
        : isWarning
          ? 'rgba(255,251,235,0.96)'
          : 'rgba(236,253,245,0.96)';

      ctx.save();
      ctx.font = '700 12.5px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      const tw = ctx.measureText(statusText).width;
      const bw = Math.min(width - 36, tw + 32);
      roundRectPath(ctx, width - bw - 18, 14, bw, 34, 10);
      ctx.fillStyle = statusBg;
      ctx.fill();
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = statusColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(statusText, width - bw / 2 - 18, 31);

      // Left title
      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(c.m3.shipTitle, 18, 31);
      ctx.restore();
    };

    const renderSubmarineScenario = (
      ctx: CanvasRenderingContext2D,
      dt: number,
      now: number,
      s: Module3State,
      c: StudioCopy
    ) => {
      const a = animRef.current;
      const surfaceY = 92;
      const seabedY = height - 48;
      const waterSpan = seabedY - surfaceY;
      const maxDepthM = 80;

      drawOceanBackdrop(ctx, width, height, surfaceY, seabedY, a.wavePhase, true);

      // Submarine physics:
      // Dry hull = 1750 t, Ballast capacity = 600 t, Displaced volume = 2000 m³, Seawater = 1025 kg/m³
      // Max buoyancy = 2050 t * g (Neutral at exactly 50% ballast!)
      const dryMass = 1750;
      const ballastMass = (s.ballastPct / 100) * 600;
      const totalMass = dryMass + ballastMass;
      const displacedVol = 2000;
      const seaDensity = 1025;
      const avgDensity = (totalMass * 1000) / displacedVol;

      // Net vertical force in tonnes-force
      // If near surface (depth < 8m), conning tower emerges so buoyancy tapers off to equal weight when surfacing
      const emergenceFactor = a.subDepth < 6 ? Math.max(0.84, 0.84 + (a.subDepth / 6) * 0.16) : 1.0;
      const effectiveBuoyancyTons = 2050 * emergenceFactor;
      const netForceTons = totalMass - effectiveBuoyancyTons;

      // Smooth vertical acceleration & drag
      const accel = (netForceTons / totalMass) * 42 - a.subVel * 1.9;
      a.subVel += accel * dt;
      a.subDepth += a.subVel * dt;

      if (a.subDepth < 0) {
        a.subDepth = 0;
        if (a.subVel < 0) a.subVel = 0;
      }
      if (a.subDepth > maxDepthM) {
        a.subDepth = maxDepthM;
        if (a.subVel > 0) a.subVel = 0;
      }

      // Snap tiny residual drift when neutral
      if (Math.abs(s.ballastPct - 50) < 0.6 && Math.abs(a.subVel) < 0.35) {
        a.subVel *= 0.85;
      }

      a.propAngle += dt * (4 + Math.abs(a.subVel) * 0.8);

      // Depth gauge ticks on left edge
      ctx.save();
      ctx.font = '600 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      for (let d = 0; d <= maxDepthM; d += 20) {
        const ty = surfaceY + (d / maxDepthM) * (waterSpan - 44) + 18;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, ty);
        ctx.lineTo(30, ty);
        ctx.stroke();
        ctx.fillText(`${d} m`, 36, ty);
      }
      ctx.restore();

      // Submarine screen coordinates
      const subX = width * 0.52;
      const subY = surfaceY + 18 + (a.subDepth / maxDepthM) * (waterSpan - 62);
      const subLen = Math.min(276, width * 0.48);
      const subH = 74;

      // Spawn bubbles when ballast slider changes (blowing or venting)
      const ballastDelta = s.ballastPct - a.prevBallast;
      a.prevBallast = s.ballastPct;
      if (Math.abs(ballastDelta) > 0.1 || (Math.abs(a.subVel) > 1.2 && Math.random() < 0.35)) {
        const blowing = ballastDelta < 0 || a.subVel < -1.2;
        for (let k = 0; k < 2; k++) {
          a.particles.push({
            x: subX + (Math.random() - 0.5) * subLen * 0.52,
            y: blowing ? subY + subH * 0.45 : subY - subH * 0.42,
            vx: (Math.random() - 0.5) * 20,
            vy: -(40 + Math.random() * 55),
            r: 2 + Math.random() * 3.5,
            alpha: 0.85,
          });
        }
      }

      // Draw Bubbles behind/around sub
      ctx.save();
      for (const pt of a.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.y < surfaceY + 4) pt.alpha = 0;
        if (pt.alpha > 0.05) {
          ctx.strokeStyle = `rgba(255,255,255,${pt.alpha})`;
          ctx.fillStyle = `rgba(224,242,254,${pt.alpha * 0.45})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      a.particles = a.particles.filter((pt) => pt.alpha > 0.05);
      ctx.restore();

      // Draw Detailed Cutaway Submarine
      ctx.save();
      const pitch = Math.max(-0.14, Math.min(0.14, a.subVel * 0.012));
      ctx.translate(subX, subY);
      ctx.rotate(pitch);

      // Conning tower (Sail) & Periscope
      roundRectPath(ctx, -26, -subH / 2 - 28, 52, 32, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Periscope mast
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(4, -subH / 2 - 28);
      ctx.lineTo(4, -subH / 2 - 44);
      ctx.lineTo(14, -subH / 2 - 44);
      ctx.stroke();

      // Rear stabilizer fins & spinning propeller
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-subLen / 2 + 12, -16);
      ctx.lineTo(-subLen / 2 - 10, -28);
      ctx.lineTo(-subLen / 2 - 4, 0);
      ctx.lineTo(-subLen / 2 - 10, 28);
      ctx.lineTo(-subLen / 2 + 12, 16);
      ctx.closePath();
      ctx.fill();

      // Spinning propeller blades
      const bladeH = 14 * Math.abs(Math.sin(a.propAngle)) + 4;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-subLen / 2 - 16, -bladeH, 6, bladeH * 2);

      // Outer streamlined pressure hull
      ctx.beginPath();
      ctx.ellipse(0, 0, subLen / 2, subH / 2, 0, 0, Math.PI * 2);
      const hullGrad = ctx.createLinearGradient(0, -subH / 2, 0, subH / 2);
      hullGrad.addColorStop(0, '#475569');
      hullGrad.addColorStop(0.45, '#1e293b');
      hullGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = hullGrad;
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Two transparent cutaway Ballast Tanks (fore & aft)
      const tankW = subLen * 0.25;
      const tankH = subH * 0.58;
      const tankPositions = [-subLen * 0.23, subLen * 0.18];

      tankPositions.forEach((txCenter) => {
        const tx = txCenter - tankW / 2;
        const ty = -tankH / 2;

        // Compressed air cavity background
        roundRectPath(ctx, tx, ty, tankW, tankH, 8);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();

        // Seawater fill level inside ballast tank
        const fillH = (s.ballastPct / 100) * tankH;
        if (fillH > 1) {
          ctx.save();
          roundRectPath(ctx, tx, ty, tankW, tankH, 8);
          ctx.clip();
          const waterGrad = ctx.createLinearGradient(0, ty + tankH - fillH, 0, ty + tankH);
          waterGrad.addColorStop(0, '#0284c7');
          waterGrad.addColorStop(1, '#0369a1');
          ctx.fillStyle = waterGrad;
          ctx.fillRect(tx, ty + tankH - fillH, tankW, fillH);
          ctx.restore();
        }

        // Tank glass rim
        roundRectPath(ctx, tx, ty, tankW, tankH, 8);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      });

      // Center Control Room Window
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Ballast label on hull
      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(`BALLAST: ${Math.round(s.ballastPct)}%`, 0, subH / 2 + 16);
      ctx.restore();

      // Live W & U Force Vectors
      const wMN = (totalMass * 1000 * GRAVITY) / 1e6;
      const uMN = (effectiveBuoyancyTons * 1000 * GRAVITY) / 1e6;
      const scale = 3.6;

      drawVectorArrow(
        ctx,
        subX - 18,
        subY,
        subY + Math.min(95, wMN * scale),
        '#e11d48',
        `W = ${wMN.toFixed(1)} MN`,
        'left'
      );
      drawVectorArrow(
        ctx,
        subX + 18,
        subY,
        subY - Math.min(95, uMN * scale),
        '#059669',
        `U = ${uMN.toFixed(1)} MN`,
        'right'
      );

      // Emit throttled telemetry
      if (now - a.lastSubEmit > 90) {
        a.lastSubEmit = now;
        const st: Module3SubmarineLive['state'] =
          a.subDepth <= 1.2 && s.ballastPct < 49
            ? 'surface'
            : a.subDepth >= maxDepthM - 1.2 && s.ballastPct > 51
              ? 'seabed'
              : Math.abs(s.ballastPct - 50) <= 1.5
                ? 'hovering'
                : s.ballastPct < 50
                  ? 'surfacing'
                  : 'diving';
        onSubLiveRef.current({
          depthMeters: a.subDepth,
          velocity: a.subVel,
          state: st,
        });
      }

      // Top Status Banner
      const isNeutral = Math.abs(avgDensity - seaDensity) < 12;
      const isPositive = avgDensity < seaDensity - 12;
      const stateLabel = isNeutral
        ? c.m3.subStateHover
        : isPositive
          ? c.m3.subStateSurface
          : c.m3.subStateDive;
      const sColor = isNeutral ? '#0284c7' : isPositive ? '#059669' : '#e11d48';
      const sBg = isNeutral
        ? 'rgba(240,249,255,0.95)'
        : isPositive
          ? 'rgba(236,253,245,0.95)'
          : 'rgba(255,241,242,0.95)';

      ctx.save();
      ctx.font = '700 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      const tw = ctx.measureText(stateLabel).width;
      const bw = Math.min(width - 36, tw + 28);
      roundRectPath(ctx, width - bw - 18, 14, bw, 34, 10);
      ctx.fillStyle = sBg;
      ctx.fill();
      ctx.strokeStyle = sColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = sColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stateLabel, width - bw / 2 - 18, 31);

      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(c.m3.subTitle, 18, 31);
      ctx.restore();
    };

    const renderIceScenario = (
      ctx: CanvasRenderingContext2D,
      dt: number,
      now: number,
      s: Module3State,
      c: StudioCopy
    ) => {
      const a = animRef.current;

      // Auto-melt playback
      if (s.meltingPlaying) {
        const nextMelt = s.meltPct + dt * 16;
        if (nextMelt >= 100) {
          onMeltChangeRef.current(100);
          onMeltStopRef.current();
        } else {
          onMeltChangeRef.current(Number(nextMelt.toFixed(1)));
        }
      }

      drawLabGridBackground(ctx, width, height);

      const benchY = height - 54;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, height);
      benchGrad.addColorStop(0, '#dbeafe');
      benchGrad.addColorStop(0.18, '#e2e8f0');
      benchGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, width, height - benchY);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(width, benchY);
      ctx.stroke();

      // Graduated Water Cylinder centered slightly left to give room for ×4 Optical Magnifier Loupe
      const cylW = Math.min(200, Math.max(155, width * 0.28));
      const cylH = Math.min(340, height - 130);
      const cylX = width * 0.44 - cylW / 2;
      const cylY = benchY - cylH;

      // Cylinder holds 0..1000 mL. Water + submerged ice = 600 + 183.4 = 783.4 mL CONSTANT!
      const constantLevelFraction = 783.4 / 1000;
      const liquidHeight = constantLevelFraction * (cylH - 20);
      const meniscusY = cylY + cylH - 4 - liquidHeight;

      // Cylinder glass background
      ctx.save();
      roundRectPath(ctx, cylX, cylY, cylW, cylH, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
      ctx.restore();

      // Water body (level stays DEAD CONSTANT at meniscusY!)
      ctx.save();
      const wGrad = ctx.createLinearGradient(0, meniscusY, 0, cylY + cylH);
      wGrad.addColorStop(0, 'rgba(56, 189, 248, 0.50)');
      wGrad.addColorStop(1, 'rgba(2, 132, 199, 0.72)');
      ctx.fillStyle = wGrad;
      ctx.fillRect(cylX + 3, meniscusY, cylW - 6, cylY + cylH - 3 - meniscusY);
      ctx.restore();

      // Floating Ice Cube shrinking smoothly from 100% down to 0% as meltPct goes 0->100
      const remainingFrac = Math.max(0, 1 - s.meltPct / 100);
      if (remainingFrac > 0.005) {
        // Linear scale proportional to remaining volume^(1/3) so visual 3D volume matches physics!
        const linScale = Math.cbrt(remainingFrac);
        const iceW = 104 * linScale;
        const iceH = 92 * linScale;
        const submergedH = iceH * 0.917; // EXACT 91.7% submerged!
        const bob = Math.sin(now * 0.0025) * (1.2 * linScale);
        const iceX = cylX + (cylW - iceW) / 2;
        const iceY = meniscusY - (iceH - submergedH) + bob;

        // Spawn gentle cold melt-water shimmer droplets descending from melting ice
        if (s.meltingPlaying && Math.random() < 0.35) {
          a.particles.push({
            x: iceX + Math.random() * iceW,
            y: iceY + iceH - 2,
            vx: (Math.random() - 0.5) * 8,
            vy: 26 + Math.random() * 24,
            r: 2 + Math.random() * 2,
            alpha: 0.7,
          });
        }

        ctx.save();
        roundRectPath(ctx, iceX, iceY, iceW, iceH, Math.max(3, 10 * linScale));
        const iceGrad = ctx.createLinearGradient(iceX, iceY, iceX + iceW, iceY + iceH);
        iceGrad.addColorStop(0, 'rgba(240, 249, 255, 0.96)');
        iceGrad.addColorStop(0.45, 'rgba(186, 230, 253, 0.88)');
        iceGrad.addColorStop(1, 'rgba(125, 211, 252, 0.82)');
        ctx.fillStyle = iceGrad;
        ctx.fill();

        // Facet crystalline highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.moveTo(iceX + 4, iceY + 4);
        ctx.lineTo(iceX + iceW * 0.6, iceY + 4);
        ctx.lineTo(iceX + iceW * 0.22, iceY + iceH * 0.45);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        roundRectPath(ctx, iceX, iceY, iceW, iceH, Math.max(3, 10 * linScale));
        ctx.stroke();

        // Percentage labels when large enough
        if (linScale > 0.52) {
          ctx.font = '700 10.5px "IBM Plex Mono", monospace';
          ctx.fillStyle = '#0369a1';
          ctx.textAlign = 'center';
          ctx.fillText('91.7%', iceX + iceW / 2, meniscusY + submergedH * 0.52);
          ctx.fillStyle = '#0f172a';
          ctx.fillText('8.3%', iceX + iceW / 2, iceY - 8);
        }
        ctx.restore();
      }

      // Draw downward melt shimmer droplets
      ctx.save();
      for (const pt of a.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.alpha -= dt * 0.7;
        if (pt.y > cylY + cylH - 8) pt.alpha = 0;
        if (pt.alpha > 0.05) {
          ctx.fillStyle = `rgba(224, 242, 254, ${pt.alpha})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      a.particles = a.particles.filter((pt) => pt.alpha > 0.05);
      ctx.restore();

      // Water meniscus line
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cylX + 3, meniscusY);
      ctx.lineTo(cylX + cylW - 3, meniscusY);
      ctx.stroke();
      ctx.restore();

      // Graduated Cylinder Walls & Markings (0 to 1000 mL)
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.fillRect(cylX + 8, cylY + 8, 9, cylH - 16);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cylX - 5, cylY);
      ctx.lineTo(cylX, cylY + 6);
      ctx.lineTo(cylX, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY + 6);
      ctx.lineTo(cylX + cylW + 5, cylY);
      ctx.stroke();

      // Cylinder base foot
      roundRectPath(ctx, cylX - 16, benchY - 7, cylW + 32, 7, 3);
      ctx.fillStyle = '#475569';
      ctx.fill();

      // Graduation ticks (every 100 mL)
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let ml = 100; ml <= 1000; ml += 100) {
        const ty = cylY + cylH - 4 - (ml / 1000) * (cylH - 20);
        const major = ml % 200 === 0;
        ctx.strokeStyle = major ? '#334155' : '#94a3b8';
        ctx.lineWidth = major ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(cylX + cylW - (major ? 18 : 10), ty);
        ctx.lineTo(cylX + cylW - 2, ty);
        ctx.stroke();
        if (major) {
          ctx.fillText(`${ml} mL`, cylX + cylW - 22, ty);
        }
      }
      ctx.restore();

      // --- RED LASER LEVEL EMITTER (LEFT) & BEAM LOCKED ON MENISCUS ---
      const emitterX = Math.max(20, cylX - 88);
      ctx.save();
      // Emitter stand
      ctx.fillStyle = '#475569';
      ctx.fillRect(emitterX + 16, meniscusY + 8, 6, benchY - meniscusY - 8);
      roundRectPath(ctx, emitterX + 2, benchY - 8, 34, 8, 3);
      ctx.fill();

      // Emitter housing
      roundRectPath(ctx, emitterX, meniscusY - 12, 42, 24, 5);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Glowing diode tip
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(emitterX + 42, meniscusY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Crisp horizontal laser beam across entire meniscus!
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.25)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(emitterX + 44, meniscusY);
      ctx.lineTo(cylX + cylW + 24, meniscusY);
      ctx.stroke();

      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(emitterX + 44, meniscusY);
      ctx.lineTo(cylX + cylW + 24, meniscusY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#be123c';
      ctx.textAlign = 'center';
      ctx.fillText('LASER h₀', emitterX + 21, meniscusY - 20);
      ctx.restore();

      // --- RIGHT: ×4 OPTICAL MAGNIFIER LOUPE PROVING Δh = 0.00 cm ---
      const loupeR = Math.min(64, Math.max(46, width * 0.095));
      const loupeX = Math.min(width - loupeR - 24, cylX + cylW + loupeR + 46);
      const loupeY = meniscusY;

      if (loupeX - loupeR > cylX + cylW + 10) {
        ctx.save();
        // Connector line from meniscus to loupe
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cylX + cylW, meniscusY);
        ctx.lineTo(loupeX - loupeR, loupeY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Circular clip for zoomed optical view
        ctx.save();
        ctx.beginPath();
        ctx.arc(loupeX, loupeY, loupeR, 0, Math.PI * 2);
        ctx.clip();

        // Zoomed air above
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(loupeX - loupeR, loupeY - loupeR, loupeR * 2, loupeR);
        // Zoomed water below
        ctx.fillStyle = 'rgba(56, 189, 248, 0.58)';
        ctx.fillRect(loupeX - loupeR, loupeY, loupeR * 2, loupeR);

        // Zoomed meniscus curve
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(loupeX - loupeR, loupeY);
        ctx.lineTo(loupeX + loupeR, loupeY);
        ctx.stroke();

        // Zoomed Laser Line dead-on center
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(loupeX - loupeR, loupeY);
        ctx.lineTo(loupeX + loupeR, loupeY);
        ctx.stroke();

        // Zoomed precision ruler ticks
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        for (let dy = -40; dy <= 40; dy += 10) {
          ctx.beginPath();
          ctx.moveTo(loupeX + loupeR - (dy === 0 ? 22 : 12), loupeY + dy);
          ctx.lineTo(loupeX + loupeR, loupeY + dy);
          ctx.stroke();
        }

        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#047857';
        ctx.textAlign = 'center';
        ctx.fillText('783.4 mL', loupeX, loupeY - 18);
        ctx.fillStyle = '#0f172a';
        ctx.fillText('Δh = 0.00 cm', loupeX, loupeY + 24);
        ctx.restore();

        // Loupe metallic rim
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(loupeX, loupeY, loupeR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 11px "IBM Plex Mono", sans-serif';
        ctx.fillStyle = '#0369a1';
        ctx.textAlign = 'center';
        ctx.fillText('×4 ZOOM', loupeX, loupeY + loupeR + 18);
        ctx.restore();
      }

      // Top Emerald Proof Banner
      ctx.save();
      const proofText = `✓ ${c.m3.laserLocked}`;
      ctx.font = '700 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      const tw = ctx.measureText(proofText).width;
      const bw = Math.min(width - 36, tw + 28);
      roundRectPath(ctx, width - bw - 18, 14, bw, 34, 10);
      ctx.fillStyle = 'rgba(236, 253, 245, 0.96)';
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#047857';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(proofText, width - bw / 2 - 18, 31);

      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(c.m3.iceTitle, 18, 31);
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const c = copyRef.current;
      animRef.current.wavePhase += dt * 2.2;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      if (s.scenario === 'ship') {
        renderShipScenario(ctx, dt, now, s, c);
      } else if (s.scenario === 'submarine') {
        renderSubmarineScenario(ctx, dt, now, s, c);
      } else {
        renderIceScenario(ctx, dt, now, s, c);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [language]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[480px] rounded-2xl overflow-hidden bg-white border border-sky-200 shadow-sm"
    >
      <canvas ref={canvasRef} className="block w-full h-full select-none" />
    </div>
  );
};
