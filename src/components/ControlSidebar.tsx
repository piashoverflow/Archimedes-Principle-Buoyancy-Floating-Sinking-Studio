import React from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  Droplets,
  Pause,
  Play,
  RotateCcw,
  Ship,
  Snowflake,
  Waves,
} from 'lucide-react';
import {
  MODULE1_LIQUIDS,
  MODULE1_MATERIALS,
  MODULE2_LIQUID_PRESETS,
  MODULE2_OBJECT_PRESETS,
  type Language,
  type Module1State,
  type Module2State,
  type Module3Scenario,
  type Module3State,
  type ModuleId,
} from '../types/simulation';
import type { StudioCopy } from '../i18n/translations';
import { GreenSlider } from './GreenSlider';

interface ControlSidebarProps {
  activeModule: ModuleId;
  language: Language;
  copy: StudioCopy;
  m1: Module1State;
  setM1: React.Dispatch<React.SetStateAction<Module1State>>;
  m2: Module2State;
  setM2: React.Dispatch<React.SetStateAction<Module2State>>;
  m3: Module3State;
  setM3: React.Dispatch<React.SetStateAction<Module3State>>;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  activeModule,
  language,
  copy,
  m1,
  setM1,
  m2,
  setM2,
  m3,
  setM3,
}) => {
  return (
    <aside className="w-full xl:w-[340px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col gap-5 xl:max-h-[calc(100vh-92px)] xl:overflow-y-auto studio-scroll">
      <div className="flex items-center justify-between pb-3 border-b border-sky-100">
        <h2 className="text-sm font-bold text-slate-950 tracking-tight">
          {copy.controlsHeader}
        </h2>
        <span className="text-xs font-medium text-sky-700 font-mono-num">
          M{activeModule}
        </span>
      </div>

      {/* ================= MODULE 1 CONTROLS ================= */}
      {activeModule === 1 && (
        <div className="flex flex-col gap-5">
          {/* Immersion Depth Slider + Quick Controls */}
          <div className="space-y-3">
            <GreenSlider
              id="m1-immersion"
              label={copy.m1.immersionLabel}
              value={Math.round(m1.immersionPct)}
              min={0}
              max={100}
              step={1}
              unit="%"
              minLabel="0%"
              maxLabel="100%"
              onChange={(val) =>
                setM1((prev) => ({ ...prev, immersionPct: val, autoPlaying: false }))
              }
            />
            <div className="flex items-center gap-1.5">
              {[0, 50, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() =>
                    setM1((prev) => ({ ...prev, immersionPct: pct, autoPlaying: false }))
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold font-mono-num border transition-colors cursor-pointer ${
                    Math.round(m1.immersionPct) === pct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-sky-50 text-slate-800 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  setM1((prev) => ({
                    ...prev,
                    immersionPct: prev.immersionPct >= 99 ? 0 : prev.immersionPct,
                    autoPlaying: !prev.autoPlaying,
                  }))
                }
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                {m1.autoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{copy.m1.pauseDip}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{copy.m1.autoDip}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <hr className="border-sky-100" />

          {/* Object Volume Slider */}
          <GreenSlider
            id="m1-volume"
            label={copy.m1.volumeLabel}
            value={m1.volumeCm3}
            min={100}
            max={1000}
            step={50}
            unit="cm³"
            minLabel="100 cm³"
            maxLabel="1000 cm³"
            onChange={(val) => setM1((prev) => ({ ...prev, volumeCm3: val }))}
          />

          <hr className="border-sky-100" />

          {/* Object Material Presets */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900">
              {copy.m1.materialLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {MODULE1_MATERIALS.map((mat) => {
                const active = m1.materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setM1((prev) => ({ ...prev, materialId: mat.id }))}
                    className={`flex flex-col items-start px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs'
                        : 'bg-white border-sky-200 text-slate-800 hover:bg-sky-50'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight">
                      {language === 'bn' ? mat.nameBn : mat.nameEn}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-600 mt-0.5">
                      {mat.density} kg/m³
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Liquid Selector */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-900">
              {copy.m1.liquidLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {MODULE1_LIQUIDS.map((liq) => {
                const active = m1.liquidId === liq.id;
                return (
                  <button
                    key={liq.id}
                    type="button"
                    onClick={() => setM1((prev) => ({ ...prev, liquidId: liq.id }))}
                    className={`flex flex-col items-start px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-50 border-sky-500 text-slate-950 shadow-xs'
                        : 'bg-white border-sky-200 text-slate-800 hover:bg-sky-50'
                    }`}
                  >
                    <span className="text-xs font-bold leading-tight">
                      {language === 'bn' ? liq.nameBn : liq.nameEn}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-600 mt-0.5">
                      {liq.density} kg/m³
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Show Vectors Toggle */}
          <label className="flex items-center justify-between pt-2 border-t border-sky-100 cursor-pointer select-none">
            <span className="text-xs font-semibold text-slate-800">{copy.m1.showVectors}</span>
            <input
              type="checkbox"
              checked={m1.showVectors}
              onChange={(e) => setM1((prev) => ({ ...prev, showVectors: e.target.checked }))}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </label>

          {/* Concept Callout */}
          <p className="text-xs leading-relaxed text-slate-700 bg-sky-50/80 border border-sky-200/80 rounded-xl p-3">
            {copy.m1.pedagogicalNote}
          </p>
        </div>
      )}

      {/* ================= MODULE 2 CONTROLS ================= */}
      {activeModule === 2 && (
        <div className="flex flex-col gap-5">
          {/* Object Density Slider + Presets */}
          <div className="space-y-3">
            <GreenSlider
              id="m2-obj-density"
              label={copy.m2.objectDensity}
              value={Math.min(3000, m2.objectDensity)}
              displayValue={String(m2.objectDensity)}
              badgeNote={
                m2.objectDensity > 3000
                  ? language === 'bn'
                    ? 'লোহা'
                    : 'Iron'
                  : undefined
              }
              min={200}
              max={3000}
              step={10}
              unit="kg/m³"
              minLabel="200"
              maxLabel="3000 (Iron: 7870)"
              onChange={(val) => setM2((prev) => ({ ...prev, objectDensity: val }))}
            />

            <div className="grid grid-cols-3 gap-1.5">
              {MODULE2_OBJECT_PRESETS.map((preset) => {
                const active = Math.abs(m2.objectDensity - preset.density) < 5;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setM2((prev) => ({ ...prev, objectDensity: preset.density }))
                    }
                    className={`px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-sky-50/70 text-slate-800 border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight truncate">
                      {language === 'bn' ? preset.nameBn : preset.nameEn}
                    </div>
                    <div
                      className={`font-mono-num text-[10px] ${
                        active ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {preset.density}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-sky-100" />

          {/* Fluid Density Slider + Presets */}
          <div className="space-y-3">
            <GreenSlider
              id="m2-fluid-density"
              label={copy.m2.fluidDensity}
              value={m2.liquidDensity}
              min={800}
              max={13600}
              step={10}
              unit="kg/m³"
              minLabel="800"
              maxLabel="13600"
              onChange={(val) => setM2((prev) => ({ ...prev, liquidDensity: val }))}
            />

            <div className="grid grid-cols-2 gap-1.5">
              {MODULE2_LIQUID_PRESETS.map((liq) => {
                const active = Math.abs(m2.liquidDensity - liq.density) < 5;
                return (
                  <button
                    key={liq.id}
                    type="button"
                    onClick={() =>
                      setM2((prev) => ({ ...prev, liquidDensity: liq.density }))
                    }
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    <span className="text-[11px] font-bold truncate">
                      {language === 'bn' ? liq.nameBn : liq.nameEn}
                    </span>
                    <span
                      className={`font-mono-num text-[10px] ml-1 shrink-0 ${
                        active ? 'text-sky-100' : 'text-slate-500'
                      }`}
                    >
                      {liq.density}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-sky-100" />

          {/* Object Volume */}
          <GreenSlider
            id="m2-volume"
            label={copy.m2.objectVolume}
            value={m2.volumeCm3}
            min={500}
            max={2000}
            step={100}
            unit="cm³"
            minLabel="500 cm³"
            maxLabel="2000 cm³"
            onChange={(val) => setM2((prev) => ({ ...prev, volumeCm3: val }))}
          />

          {/* Quick Release Actions */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-slate-800">
              {copy.m2.dropActions}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setM2((prev) => ({
                    ...prev,
                    dropTrigger: { type: 'top', nonce: prev.dropTrigger.nonce + 1 },
                  }))
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
                <span>{copy.m2.dropFromTop}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setM2((prev) => ({
                    ...prev,
                    dropTrigger: { type: 'bottom', nonce: prev.dropTrigger.nonce + 1 },
                  }))
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{copy.m2.releaseBottom}</span>
              </button>
            </div>
          </div>

          {/* Vectors Toggle */}
          <label className="flex items-center justify-between pt-2 border-t border-sky-100 cursor-pointer select-none">
            <span className="text-xs font-semibold text-slate-800">{copy.m2.showVectors}</span>
            <input
              type="checkbox"
              checked={m2.showVectors}
              onChange={(e) => setM2((prev) => ({ ...prev, showVectors: e.target.checked }))}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
          </label>

          <p className="text-xs leading-relaxed text-slate-700 bg-sky-50/80 border border-sky-200/80 rounded-xl p-3">
            {copy.m2.pedagogicalNote}
          </p>
        </div>
      )}

      {/* ================= MODULE 3 CONTROLS ================= */}
      {activeModule === 3 && (
        <div className="flex flex-col gap-5">
          {/* Scenario Switcher */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-900">
              {copy.m3.scenarioSelect}
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-sky-100/80 border border-sky-200 rounded-xl">
              {(
                [
                  { id: 'ship', label: copy.m3.shipTab, icon: Ship },
                  { id: 'submarine', label: copy.m3.subTab, icon: Anchor },
                  { id: 'ice', label: copy.m3.iceTab, icon: Snowflake },
                ] as { id: Module3Scenario; label: string; icon: React.FC<{ className?: string }> }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = m3.scenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setM3((prev) => ({
                        ...prev,
                        scenario: item.id,
                        meltingPlaying: false,
                      }))
                    }
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="leading-tight text-center">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-sky-100" />

          {/* Scenario A: Ship Cargo Load */}
          {m3.scenario === 'ship' && (
            <div className="space-y-4">
              <div className="text-xs space-y-1 text-slate-700 bg-sky-50/70 border border-sky-200/80 rounded-xl p-3 font-medium">
                <div>{copy.m3.hullMassFixed}</div>
                <div>{copy.m3.hullVolumeFixed}</div>
              </div>

              <GreenSlider
                id="m3-cargo"
                label={copy.m3.cargoMass}
                value={m3.cargoMassTons}
                min={0}
                max={4000}
                step={250}
                unit="t"
                minLabel="0 t"
                maxLabel="4000 t (Max Safe: 3500 t)"
                onChange={(val) => setM3((prev) => ({ ...prev, cargoMassTons: val }))}
              />

              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1500, 3250, 4000].map((tons) => (
                  <button
                    key={tons}
                    type="button"
                    onClick={() => setM3((prev) => ({ ...prev, cargoMassTons: tons }))}
                    className={`py-1.5 rounded-lg text-xs font-semibold font-mono-num border transition-colors cursor-pointer ${
                      m3.cargoMassTons === tons
                        ? tons > 3500
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    {tons}t
                  </button>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-slate-700 bg-sky-50/80 border border-sky-200/80 rounded-xl p-3">
                {copy.m3.shipNote}
              </p>
            </div>
          )}

          {/* Scenario B: Submarine Ballast Control */}
          {m3.scenario === 'submarine' && (
            <div className="space-y-4">
              <GreenSlider
                id="m3-ballast"
                label={copy.m3.ballastFill}
                value={m3.ballastPct}
                min={0}
                max={100}
                step={1}
                unit="%"
                minLabel="0% (Air)"
                maxLabel="100% (Flooded)"
                onChange={(val) => setM3((prev) => ({ ...prev, ballastPct: val }))}
              />

              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-800">
                  {copy.m3.quickModes}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setM3((prev) => ({ ...prev, ballastPct: 12 }))}
                    className={`flex flex-col items-center gap-1 py-2 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      m3.ballastPct < 45
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>{copy.m3.modeSurface}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setM3((prev) => ({ ...prev, ballastPct: 50 }))}
                    className={`flex flex-col items-center gap-1 py-2 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      Math.abs(m3.ballastPct - 50) <= 2
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    <Waves className="w-3.5 h-3.5" />
                    <span>{copy.m3.modeHover}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setM3((prev) => ({ ...prev, ballastPct: 88 }))}
                    className={`flex flex-col items-center gap-1 py-2 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      m3.ballastPct > 55
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>{copy.m3.modeDive}</span>
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-700 bg-sky-50/80 border border-sky-200/80 rounded-xl p-3">
                {copy.m3.subNote}
              </p>
            </div>
          )}

          {/* Scenario C: Melting Ice Paradox */}
          {m3.scenario === 'ice' && (
            <div className="space-y-4">
              <GreenSlider
                id="m3-melt"
                label={copy.m3.meltProgress}
                value={Math.round(m3.meltPct)}
                min={0}
                max={100}
                step={1}
                unit="%"
                minLabel="0% (Solid Ice)"
                maxLabel="100% (Melted)"
                onChange={(val) =>
                  setM3((prev) => ({ ...prev, meltPct: val, meltingPlaying: false }))
                }
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setM3((prev) => ({
                      ...prev,
                      meltPct: prev.meltPct >= 99 ? 0 : prev.meltPct,
                      meltingPlaying: !prev.meltingPlaying,
                    }))
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  {m3.meltingPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>{copy.m3.pauseMelt}</span>
                    </>
                  ) : (
                    <>
                      <Droplets className="w-4 h-4" />
                      <span>{copy.m3.meltSlowly}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setM3((prev) => ({ ...prev, meltPct: 0, meltingPlaying: false }))
                  }
                  title={copy.m3.resetIce}
                  className="inline-flex items-center justify-center p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-slate-700 hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-700 bg-sky-50/80 border border-sky-200/80 rounded-xl p-3">
                {copy.m3.iceNote}
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
