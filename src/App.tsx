import { useCallback, useState } from 'react';
import { TRANSLATIONS } from './i18n/translations';
import type {
  Language,
  Module1State,
  Module2LiveMetrics,
  Module2State,
  Module3State,
  Module3SubmarineLive,
  ModuleId,
} from './types/simulation';
import { Header } from './components/Header';
import { ControlSidebar } from './components/ControlSidebar';
import { TelemetryPanel } from './components/TelemetryPanel';
import { Module1Stage } from './components/Module1Stage';
import { Module2Stage } from './components/Module2Stage';
import { Module3Stage } from './components/Module3Stage';

const INITIAL_M1: Module1State = {
  immersionPct: 45,
  volumeCm3: 500,
  materialId: 'aluminum',
  liquidId: 'water',
  showVectors: true,
  autoPlaying: false,
};

const INITIAL_M2: Module2State = {
  objectDensity: 600,
  liquidDensity: 1000,
  volumeCm3: 1000,
  showVectors: true,
  dropTrigger: { type: 'center', nonce: 0 },
};

const INITIAL_M2_LIVE: Module2LiveMetrics = {
  submergedPct: 60,
  currentBuoyancy: 5.88,
  normalForce: 0,
  velocity: 0,
  depthCm: 10,
  restingOnFloor: false,
};

const INITIAL_M3: Module3State = {
  scenario: 'ship',
  cargoMassTons: 1250,
  ballastPct: 50,
  meltPct: 0,
  meltingPlaying: false,
};

const INITIAL_M3_SUB_LIVE: Module3SubmarineLive = {
  depthMeters: 28,
  velocity: 0,
  state: 'hovering',
};

export default function App() {
  const [language, setLanguage] = useState<Language>('bn');
  const [activeModule, setActiveModule] = useState<ModuleId>(1);

  const [m1, setM1] = useState<Module1State>(INITIAL_M1);
  const [m2, setM2] = useState<Module2State>(INITIAL_M2);
  const [m2Live, setM2Live] = useState<Module2LiveMetrics>(INITIAL_M2_LIVE);
  const [m3, setM3] = useState<Module3State>(INITIAL_M3);
  const [m3SubLive, setM3SubLive] = useState<Module3SubmarineLive>(INITIAL_M3_SUB_LIVE);

  const copy = TRANSLATIONS[language];

  const handleReset = useCallback(() => {
    if (activeModule === 1) {
      setM1({ ...INITIAL_M1, immersionPct: 0 });
    } else if (activeModule === 2) {
      setM2((prev) => ({
        ...INITIAL_M2,
        dropTrigger: { type: 'top', nonce: prev.dropTrigger.nonce + 1 },
      }));
    } else {
      setM3((prev) => ({
        ...INITIAL_M3,
        scenario: prev.scenario,
      }));
    }
  }, [activeModule]);

  const handleImmersionChange = useCallback((pct: number) => {
    setM1((prev) => ({ ...prev, immersionPct: pct }));
  }, []);

  const handleM1AutoStop = useCallback(() => {
    setM1((prev) => ({ ...prev, autoPlaying: false }));
  }, []);

  const handleMeltChange = useCallback((pct: number) => {
    setM3((prev) => ({ ...prev, meltPct: pct }));
  }, []);

  const handleMeltStop = useCallback(() => {
    setM3((prev) => ({ ...prev, meltingPlaying: false }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-950">
      <Header
        activeModule={activeModule}
        language={language}
        copy={copy}
        onModuleChange={setActiveModule}
        onLanguageChange={setLanguage}
        onReset={handleReset}
      />

      {/* Global 3-Column Studio Workspace */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto p-4 lg:p-5 flex flex-col xl:flex-row gap-4 items-stretch">
        {/* Left Vertical Control Sidebar (Fixed 340px on desktop) */}
        <ControlSidebar
          activeModule={activeModule}
          language={language}
          copy={copy}
          m1={m1}
          setM1={setM1}
          m2={m2}
          setM2={setM2}
          m3={m3}
          setM3={setM3}
        />

        {/* Center Interactive 60 FPS Canvas Stage (Flexible width) */}
        <section
          aria-label="Interactive Physics Simulation Stage"
          className="flex-1 min-w-0 flex flex-col min-h-[500px] xl:h-[calc(100vh-92px)]"
        >
          {activeModule === 1 && (
            <Module1Stage
              state={m1}
              language={language}
              copy={copy}
              onImmersionChange={handleImmersionChange}
              onAutoPlayStop={handleM1AutoStop}
            />
          )}
          {activeModule === 2 && (
            <Module2Stage
              state={m2}
              language={language}
              copy={copy}
              onLiveMetrics={setM2Live}
            />
          )}
          {activeModule === 3 && (
            <Module3Stage
              state={m3}
              language={language}
              copy={copy}
              onMeltChange={handleMeltChange}
              onMeltStop={handleMeltStop}
              onSubmarineLive={setM3SubLive}
            />
          )}
        </section>

        {/* Right Telemetry Panel (Fixed 330px on desktop) */}
        <TelemetryPanel
          activeModule={activeModule}
          language={language}
          copy={copy}
          m1={m1}
          m2={m2}
          m2Live={m2Live}
          m3={m3}
          m3SubLive={m3SubLive}
        />
      </main>
    </div>
  );
}
