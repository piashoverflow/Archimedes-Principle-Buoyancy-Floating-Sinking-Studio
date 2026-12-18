import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowDownCircle, ArrowUpCircle, MinusCircle } from 'lucide-react';
import {
  GRAVITY,
  MODULE1_LIQUIDS,
  MODULE1_MATERIALS,
  type Language,
  type Module1State,
  type Module2LiveMetrics,
  type Module2State,
  type Module3State,
  type Module3SubmarineLive,
  type ModuleId,
} from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';

interface TelemetryPanelProps {
  activeModule: ModuleId;
  language: Language;
  copy: StudioCopy;
  m1: Module1State;
  m2: Module2State;
  m2Live: Module2LiveMetrics;
  m3: Module3State;
  m3SubLive: Module3SubmarineLive;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  activeModule,
  copy,
  m1,
  m2,
  m2Live,
  m3,
  m3SubLive,
}) => {
  // --- MODULE 1 CALCULATIONS ---
  const m1Mat = MODULE1_MATERIALS.find((m) => m.id === m1.materialId) || MODULE1_MATERIALS[0];
  const m1Liq = MODULE1_LIQUIDS.find((l) => l.id === m1.liquidId) || MODULE1_LIQUIDS[0];
  const m1VolM3 = m1.volumeCm3 * 1e-6;
  const m1SubFrac = m1.immersionPct / 100;
  const m1VSubCm3 = m1.volumeCm3 * m1SubFrac;
  const m1VSubM3 = m1VSubCm3 * 1e-6;
  const m1WAir = m1VolM3 * m1Mat.density * GRAVITY;
  const m1Buoyancy = m1VSubM3 * m1Liq.density * GRAVITY;
  const m1WFluid = Math.max(0, m1WAir - m1Buoyancy);
  const m1Verified = m1.immersionPct > 0.5;

  // --- MODULE 2 CALCULATIONS ---
  const m2VolM3 = m2.volumeCm3 * 1e-6;
  const m2W = m2VolM3 * m2.objectDensity * GRAVITY;
  const m2UMax = m2VolM3 * m2.liquidDensity * GRAVITY;
  const m2IsFloat = m2.objectDensity < m2.liquidDensity - 5;
  const m2IsNeutral = Math.abs(m2.objectDensity - m2.liquidDensity) <= 5;
  const m2EqSubPct = m2IsFloat ? (m2.objectDensity / m2.liquidDensity) * 100 : 100;
  const m2VSubLive = (m2Live.submergedPct / 100) * m2.volumeCm3;

  // --- MODULE 3 CALCULATIONS ---
  // Ship
  const shipHullMass = 1000;
  const shipHullVol = 4500;
  const shipTotalMass = shipHullMass + m3.cargoMassTons;
  const shipAvgDensity = (shipTotalMass * 1000) / shipHullVol;
  const shipIsSunk = shipTotalMass > shipHullVol;
  const shipDraftM = shipIsSunk ? 9.0 : (shipTotalMass / shipHullVol) * 9.0;
  const shipFreeboardM = Math.max(0, 9.0 - shipDraftM);
  const shipDisplacedM3 = Math.min(shipHullVol, shipTotalMass);

  // Submarine
  const subDryMass = 1750;
  const subBallastMass = (m3.ballastPct / 100) * 600;
  const subTotalMass = subDryMass + subBallastMass;
  const subVol = 2000;
  const subAvgDensity = (subTotalMass * 1000) / subVol;

  // Melting Ice
  const iceInitVol = 200; // cm³
  const iceMassG = iceInitVol * 0.917; // 183.4 g
  const meltFrac = m3.meltPct / 100;
  const iceSubmergedRemaining = iceMassG * (1 - meltFrac); // cm³
  const iceMeltedWater = iceMassG * meltFrac; // cm³
  const totalVolBelowSurface = 600 + iceSubmergedRemaining + iceMeltedWater; // always 783.4 cm³

  return (
    <aside className="w-full xl:w-[330px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col gap-4 xl:max-h-[calc(100vh-92px)] xl:overflow-y-auto studio-scroll">
      <div className="flex items-center justify-between pb-3 border-b border-sky-100">
        <h2 className="text-sm font-bold text-slate-950 tracking-tight">
          {copy.telemetryHeader}
        </h2>
        <span className="text-xs font-medium text-emerald-700 font-mono-num">
          g = 9.8 m/s²
        </span>
      </div>

      {/* ================= MODULE 1 TELEMETRY ================= */}
      {activeModule === 1 && (
        <div className="flex flex-col gap-4">
          {/* Verification Status Box */}
          <div
            className={`rounded-xl p-3 border transition-colors ${
              m1Verified
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-sky-50/70 border-sky-200 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  m1Verified ? 'text-emerald-600' : 'text-sky-500'
                }`}
              />
              <span className="text-xs font-bold">
                {m1Verified ? copy.m1.verifiedTitle : copy.m1.lowerToVerify}
              </span>
            </div>
            {m1Verified && (
              <div className="mt-1.5 font-mono-num text-xs font-semibold text-emerald-800">
                ΔW = {m1Buoyancy.toFixed(2)} N = W_disp ({m1Buoyancy.toFixed(2)} N)
              </div>
            )}
          </div>

          {/* Weight in Air vs Weight in Fluid Comparator Bars */}
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{copy.m1.weightInAir}</span>
                <span className="font-mono-num font-bold text-slate-950">
                  {m1WAir.toFixed(2)} N
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full w-full" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{copy.m1.apparentWeight}</span>
                <span className="font-mono-num font-bold text-sky-700">
                  {m1WFluid.toFixed(2)} N
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all duration-150"
                  style={{ width: `${m1WAir > 0 ? (m1WFluid / m1WAir) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{copy.m1.buoyantForce}</span>
                <span className="font-mono-num font-bold text-emerald-700">
                  {m1Buoyancy.toFixed(2)} N
                </span>
              </div>
              <div className="h-2.5 w-full bg-emerald-50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-150"
                  style={{
                    width: `${m1WAir > 0 ? Math.min(100, (m1Buoyancy / m1WAir) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Key Metric Table */}
          <div className="divide-y divide-sky-100 border-t border-b border-sky-100 text-xs">
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m1.submergedVolume}</span>
              <span className="font-mono-num font-bold text-slate-950">
                {Math.round(m1VSubCm3)} cm³ ({m1VSubM3.toExponential(2)} m³)
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m1.weightLoss}</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {m1Buoyancy.toFixed(2)} N
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m1.displacedWeight}</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {m1Buoyancy.toFixed(2)} N
              </span>
            </div>
          </div>

          {/* Step-by-Step Equation Substitution */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-900">{copy.m1.stepByStep}</h3>
            <div className="bg-slate-950 text-sky-50 rounded-xl p-3.5 font-mono-num text-[11.5px] leading-relaxed space-y-2">
              <div>
                <div className="text-sky-300">W_air = V · ρ_obj · g</div>
                <div className="text-slate-300">
                  = {m1VolM3.toFixed(4)} × {m1Mat.density} × 9.8 ={' '}
                  <span className="text-rose-300 font-bold">{m1WAir.toFixed(2)} N</span>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-2">
                <div className="text-emerald-300">U = V_sub · ρ_liq · g</div>
                <div className="text-slate-300">
                  = {m1VSubM3.toFixed(4)} × {m1Liq.density} × 9.8 ={' '}
                  <span className="text-emerald-400 font-bold">{m1Buoyancy.toFixed(2)} N</span>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-2">
                <div className="text-sky-300">W_fluid = W_air − U</div>
                <div className="text-slate-300">
                  = {m1WAir.toFixed(2)} − {m1Buoyancy.toFixed(2)} ={' '}
                  <span className="text-white font-bold">{m1WFluid.toFixed(2)} N</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODULE 2 TELEMETRY ================= */}
      {activeModule === 2 && (
        <div className="flex flex-col gap-4">
          {/* Float / Neutral / Sink State Classification */}
          <div
            className={`rounded-xl p-3 border ${
              m2IsFloat
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : m2IsNeutral
                  ? 'bg-sky-50 border-sky-300 text-sky-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2">
              {m2IsFloat ? (
                <ArrowUpCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : m2IsNeutral ? (
                <MinusCircle className="w-4 h-4 text-sky-600 shrink-0" />
              ) : (
                <ArrowDownCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span className="text-xs font-bold">
                {m2IsFloat
                  ? copy.m2.stateFloat
                  : m2IsNeutral
                    ? copy.m2.stateNeutral
                    : copy.m2.stateSink}
              </span>
            </div>
            <div className="mt-1 font-mono-num text-[11px] font-semibold opacity-90">
              {m2IsFloat
                ? copy.m2.condFloat
                : m2IsNeutral
                  ? copy.m2.condNeutral
                  : copy.m2.condSink}
            </div>
          </div>

          {/* Submerged Percentage Gauge */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-700">{copy.m2.liveSubmerged}</span>
              <span className="font-mono-num text-base font-extrabold text-emerald-700">
                {m2Live.submergedPct.toFixed(1)}%
              </span>
            </div>
            <div className="h-3 w-full bg-sky-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-100"
                style={{ width: `${Math.min(100, Math.max(0, m2Live.submergedPct))}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-600 font-mono-num">
              <span>{copy.m2.eqSubmerged}:</span>
              <span className="font-bold text-slate-900">{m2EqSubPct.toFixed(1)}%</span>
            </div>
          </div>

          {/* Live Forces Table */}
          <div className="divide-y divide-sky-100 border-t border-b border-sky-100 text-xs">
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m2.weightW}</span>
              <span className="font-mono-num font-bold text-rose-600">
                {m2W.toFixed(2)} N
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m2.maxBuoyancy}</span>
              <span className="font-mono-num font-bold text-sky-700">
                {m2UMax.toFixed(2)} N
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m2.currentBuoyancy}</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {m2Live.currentBuoyancy.toFixed(2)} N
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">{copy.m2.submergedVol}</span>
              <span className="font-mono-num font-bold text-slate-950">
                {Math.round(m2VSubLive)} / {m2.volumeCm3} cm³
              </span>
            </div>
            {m2Live.normalForce > 0.05 && (
              <div className="py-2 flex justify-between">
                <span className="text-slate-600">{copy.m2.normalForce}</span>
                <span className="font-mono-num font-bold text-amber-700">
                  {m2Live.normalForce.toFixed(2)} N
                </span>
              </div>
            )}
          </div>

          {/* Equation Substitution Card */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-900">{copy.m2.forceEquation}</h3>
            <div className="bg-slate-950 text-sky-50 rounded-xl p-3.5 font-mono-num text-[11.5px] leading-relaxed space-y-2">
              <div>
                <div className="text-rose-300">W = V_obj · ρ_obj · g</div>
                <div className="text-slate-300">
                  = {m2VolM3.toFixed(4)} × {m2.objectDensity} × 9.8 ={' '}
                  <span className="text-rose-300 font-bold">{m2W.toFixed(2)} N</span>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-2">
                <div className="text-emerald-300">U_max = V_obj · ρ_liq · g</div>
                <div className="text-slate-300">
                  = {m2VolM3.toFixed(4)} × {m2.liquidDensity} × 9.8 ={' '}
                  <span className="text-emerald-400 font-bold">{m2UMax.toFixed(2)} N</span>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-2">
                {m2IsFloat ? (
                  <>
                    <div className="text-sky-300">V_sub / V_obj = ρ_obj / ρ_liq</div>
                    <div className="text-slate-300">
                      = {m2.objectDensity} / {m2.liquidDensity} ={' '}
                      <span className="text-emerald-400 font-bold">
                        {m2EqSubPct.toFixed(1)}%
                      </span>
                    </div>
                  </>
                ) : m2IsNeutral ? (
                  <>
                    <div className="text-sky-300">U = W (Neutral Equilibrium)</div>
                    <div className="text-emerald-300">
                      {m2UMax.toFixed(2)} N = {m2W.toFixed(2)} N
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-amber-300">N = W − U_max</div>
                    <div className="text-slate-300">
                      = {m2W.toFixed(2)} − {m2UMax.toFixed(2)} ={' '}
                      <span className="text-amber-300 font-bold">
                        {Math.max(0, m2W - m2UMax).toFixed(2)} N
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODULE 3 TELEMETRY ================= */}
      {activeModule === 3 && (
        <div className="flex flex-col gap-4">
          {/* Scenario A: Ship Telemetry */}
          {m3.scenario === 'ship' && (
            <>
              <div
                className={`rounded-xl p-3 border flex items-center gap-2 ${
                  shipIsSunk
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : shipTotalMass >= 3800
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                }`}
              >
                {shipIsSunk || shipTotalMass >= 3800 ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span className="text-xs font-bold">
                  {shipIsSunk
                    ? copy.m3.capsizedAlert
                    : shipTotalMass >= 3800
                      ? copy.m3.overloadWarn
                      : copy.m3.safeFloat}
                </span>
              </div>

              {/* Hull Average Density Bar vs 1000 kg/m³ */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">{copy.m3.avgDensity}</span>
                  <span
                    className={`font-mono-num font-bold ${
                      shipIsSunk ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {Math.round(shipAvgDensity)} / 1000 kg/m³
                  </span>
                </div>
                <div className="h-3 w-full bg-sky-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      shipIsSunk
                        ? 'bg-rose-600'
                        : shipTotalMass >= 3800
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, (shipAvgDensity / 1000) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-sky-100 border-t border-b border-sky-100 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.totalMass}</span>
                  <span className="font-mono-num font-bold text-slate-950">
                    {shipTotalMass.toLocaleString()} t
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.displacedWater}</span>
                  <span className="font-mono-num font-bold text-sky-700">
                    {shipDisplacedM3.toLocaleString()} m³
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.draftDepth}</span>
                  <span className="font-mono-num font-bold text-slate-950">
                    {shipDraftM.toFixed(2)} m
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.freeboardHeight}</span>
                  <span
                    className={`font-mono-num font-bold ${
                      shipFreeboardM < 1.2 ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {shipFreeboardM.toFixed(2)} m
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 text-sky-50 rounded-xl p-3.5 font-mono-num text-[11.5px] leading-relaxed space-y-2">
                <div>
                  <div className="text-sky-300">ρ_avg = (m_hull + m_cargo) / V_hull</div>
                  <div className="text-slate-300">
                    = ({shipHullMass} + {m3.cargoMassTons})×10³ / {shipHullVol} ={' '}
                    <span
                      className={
                        shipIsSunk ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'
                      }
                    >
                      {Math.round(shipAvgDensity)} kg/m³
                    </span>
                  </div>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <div className="text-slate-400">Solid Iron Block:</div>
                  <div className="text-rose-300">ρ_iron = 7870 kg/m³ &gt; 1000 kg/m³</div>
                </div>
              </div>
            </>
          )}

          {/* Scenario B: Submarine Telemetry */}
          {m3.scenario === 'submarine' && (
            <>
              <div
                className={`rounded-xl p-3 border text-xs font-bold ${
                  Math.abs(subAvgDensity - 1025) < 12
                    ? 'bg-sky-50 border-sky-300 text-sky-950'
                    : subAvgDensity < 1025
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                {Math.abs(subAvgDensity - 1025) < 12
                  ? copy.m3.subStateHover
                  : subAvgDensity < 1025
                    ? copy.m3.subStateSurface
                    : copy.m3.subStateDive}
              </div>

              <div className="divide-y divide-sky-100 border-t border-b border-sky-100 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.subDepth}</span>
                  <span className="font-mono-num font-bold text-sky-700">
                    {m3SubLive.depthMeters.toFixed(1)} m
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.ballastWaterMass}</span>
                  <span className="font-mono-num font-bold text-slate-950">
                    {Math.round(subBallastMass)} t
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.totalMass}</span>
                  <span className="font-mono-num font-bold text-slate-950">
                    {Math.round(subTotalMass)} t
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.subAvgDensity}</span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {Math.round(subAvgDensity)} kg/m³
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.seaWaterDensity}</span>
                  <span className="font-mono-num font-bold text-slate-700">1025 kg/m³</span>
                </div>
              </div>

              <div className="bg-slate-950 text-sky-50 rounded-xl p-3.5 font-mono-num text-[11.5px] leading-relaxed space-y-2">
                <div>
                  <div className="text-sky-300">ρ_sub = (m_hull + m_ballast) / V_sub</div>
                  <div className="text-slate-300">
                    = ({subDryMass} + {Math.round(subBallastMass)})×10³ / {subVol}
                  </div>
                  <div className="text-emerald-400 font-bold">
                    = {Math.round(subAvgDensity)} kg/m³ (Sea: 1025)
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Scenario C: Melting Ice Telemetry */}
          {m3.scenario === 'ice' && (
            <>
              <div className="rounded-xl p-3 border bg-emerald-50 border-emerald-300 text-emerald-950">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold">{copy.m3.iceProofTitle}</span>
                </div>
                <div className="mt-1 font-mono-num text-xs font-semibold text-emerald-800">
                  V_total = {totalVolBelowSurface.toFixed(1)} mL · Δh = 0.00 cm
                </div>
              </div>

              {/* Dual Conservation Bar: Submerged Ice vs Melted Water summing to constant 183.4 cm³ */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                  <span>V_sub + V_melted</span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {(iceSubmergedRemaining + iceMeltedWater).toFixed(1)} cm³ (const)
                  </span>
                </div>
                <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-sky-300 transition-all duration-100"
                    style={{ width: `${(1 - meltFrac) * 100}%` }}
                  />
                  <div
                    className="h-full bg-emerald-600 transition-all duration-100"
                    style={{ width: `${meltFrac * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] font-mono-num text-slate-600">
                  <span>Ice V_sub: {iceSubmergedRemaining.toFixed(1)} cm³</span>
                  <span>Melted: {iceMeltedWater.toFixed(1)} cm³</span>
                </div>
              </div>

              <div className="divide-y divide-sky-100 border-t border-b border-sky-100 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.initialIceVol}</span>
                  <span className="font-mono-num font-bold text-slate-950">200.0 cm³</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.iceMass}</span>
                  <span className="font-mono-num font-bold text-slate-950">
                    {iceMassG.toFixed(1)} g
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.submergedIceVol}</span>
                  <span className="font-mono-num font-bold text-sky-700">
                    {iceSubmergedRemaining.toFixed(1)} cm³
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.meltedWaterVol}</span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {iceMeltedWater.toFixed(1)} cm³
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">{copy.m3.waterLevelDelta}</span>
                  <span className="font-mono-num font-extrabold text-emerald-700">0.00 cm</span>
                </div>
              </div>

              <div className="bg-slate-950 text-sky-50 rounded-xl p-3.5 font-mono-num text-[11.5px] leading-relaxed space-y-2">
                <div>
                  <div className="text-sky-300">V_sub,0 = (ρ_ice / ρ_w) · V_ice</div>
                  <div className="text-slate-300">
                    = 0.917 × 200 = <span className="text-sky-300 font-bold">183.4 cm³</span>
                  </div>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <div className="text-emerald-300">V_water = m_ice / ρ_w</div>
                  <div className="text-slate-300">
                    = 183.4 g / 1.0 g/cm³ ={' '}
                    <span className="text-emerald-400 font-bold">183.4 cm³</span>
                  </div>
                </div>
                <div className="border-t border-slate-800 pt-2 text-emerald-300 font-bold">
                  ∴ V_water = V_sub,0  ⇒  Δh = 0.00 cm
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
};
