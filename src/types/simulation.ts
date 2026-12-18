export type Language = 'bn' | 'en';

export type ModuleId = 1 | 2 | 3;

export type Module3Scenario = 'ship' | 'submarine' | 'ice';

export const GRAVITY = 9.8; // m/s²

export interface MaterialPreset {
  id: string;
  density: number; // kg/m³
  nameBn: string;
  nameEn: string;
  colorTop: string;
  colorMid: string;
  colorBot: string;
  borderColor: string;
  texture: 'metallic' | 'stone' | 'wood' | 'cork' | 'ice' | 'brick' | 'polymer';
}

export interface LiquidPreset {
  id: string;
  density: number; // kg/m³
  nameBn: string;
  nameEn: string;
  surfaceColor: string;
  bodyTop: string;
  bodyBottom: string;
  streamColor: string;
  meniscusColor: string;
  viscosity: number; // visual damping multiplier
}

export const MODULE1_MATERIALS: MaterialPreset[] = [
  {
    id: 'aluminum',
    density: 2700,
    nameBn: 'অ্যালুমিনিয়াম',
    nameEn: 'Aluminum',
    colorTop: '#e2e8f0',
    colorMid: '#cbd5e1',
    colorBot: '#94a3b8',
    borderColor: '#475569',
    texture: 'metallic',
  },
  {
    id: 'iron',
    density: 7870,
    nameBn: 'লোহা',
    nameEn: 'Iron',
    colorTop: '#64748b',
    colorMid: '#475569',
    colorBot: '#334155',
    borderColor: '#1e293b',
    texture: 'metallic',
  },
  {
    id: 'stone',
    density: 2500,
    nameBn: 'পাথর',
    nameEn: 'Stone',
    colorTop: '#a8a29e',
    colorMid: '#78716c',
    colorBot: '#57534e',
    borderColor: '#44403c',
    texture: 'stone',
  },
  {
    id: 'copper',
    density: 8960,
    nameBn: 'তামা',
    nameEn: 'Copper',
    colorTop: '#fdba74',
    colorMid: '#ea580c',
    colorBot: '#9a3412',
    borderColor: '#7c2d12',
    texture: 'metallic',
  },
];

export const MODULE1_LIQUIDS: LiquidPreset[] = [
  {
    id: 'water',
    density: 1000,
    nameBn: 'বিশুদ্ধ পানি',
    nameEn: 'Pure Water',
    surfaceColor: '#38bdf8',
    bodyTop: 'rgba(56, 189, 248, 0.52)',
    bodyBottom: 'rgba(2, 132, 199, 0.72)',
    streamColor: 'rgba(14, 165, 233, 0.85)',
    meniscusColor: '#0284c7',
    viscosity: 1.0,
  },
  {
    id: 'kerosene',
    density: 800,
    nameBn: 'কেরোসিন',
    nameEn: 'Kerosene',
    surfaceColor: '#fde047',
    bodyTop: 'rgba(253, 224, 71, 0.45)',
    bodyBottom: 'rgba(217, 119, 6, 0.58)',
    streamColor: 'rgba(234, 179, 8, 0.82)',
    meniscusColor: '#ca8a04',
    viscosity: 0.9,
  },
  {
    id: 'brine',
    density: 1200,
    nameBn: 'লবণাক্ত পানি',
    nameEn: 'Brine Solution',
    surfaceColor: '#2dd4bf',
    bodyTop: 'rgba(45, 212, 191, 0.52)',
    bodyBottom: 'rgba(15, 118, 110, 0.72)',
    streamColor: 'rgba(20, 184, 166, 0.85)',
    meniscusColor: '#0f766e',
    viscosity: 1.15,
  },
  {
    id: 'glycerin',
    density: 1260,
    nameBn: 'গ্লিসারিন',
    nameEn: 'Glycerin',
    surfaceColor: '#c084fc',
    bodyTop: 'rgba(192, 132, 252, 0.42)',
    bodyBottom: 'rgba(126, 34, 206, 0.58)',
    streamColor: 'rgba(168, 85, 247, 0.80)',
    meniscusColor: '#7e22ce',
    viscosity: 1.8,
  },
];

export const MODULE2_OBJECT_PRESETS: MaterialPreset[] = [
  {
    id: 'cork',
    density: 240,
    nameBn: 'কর্ক',
    nameEn: 'Cork',
    colorTop: '#e7cba9',
    colorMid: '#cfa374',
    colorBot: '#a97b4c',
    borderColor: '#785028',
    texture: 'cork',
  },
  {
    id: 'wood',
    density: 600,
    nameBn: 'কাঠ',
    nameEn: 'Wood',
    colorTop: '#d99b66',
    colorMid: '#b8763e',
    colorBot: '#8f5524',
    borderColor: '#663a14',
    texture: 'wood',
  },
  {
    id: 'ice',
    density: 917,
    nameBn: 'বরফ',
    nameEn: 'Ice',
    colorTop: '#e0f2fe',
    colorMid: '#bae6fd',
    colorBot: '#7dd3fc',
    borderColor: '#0284c7',
    texture: 'ice',
  },
  {
    id: 'neutral',
    density: 1000,
    nameBn: 'সুষম ব্লক',
    nameEn: 'Neutral',
    colorTop: '#a7f3d0',
    colorMid: '#34d399',
    colorBot: '#059669',
    borderColor: '#065f46',
    texture: 'polymer',
  },
  {
    id: 'brick',
    density: 1800,
    nameBn: 'ইট',
    nameEn: 'Brick',
    colorTop: '#f87171',
    colorMid: '#dc2626',
    colorBot: '#991b1b',
    borderColor: '#7f1d1d',
    texture: 'brick',
  },
  {
    id: 'iron',
    density: 7870,
    nameBn: 'লোহা',
    nameEn: 'Iron',
    colorTop: '#64748b',
    colorMid: '#475569',
    colorBot: '#1e293b',
    borderColor: '#0f172a',
    texture: 'metallic',
  },
];

export const MODULE2_LIQUID_PRESETS: LiquidPreset[] = [
  {
    id: 'kerosene',
    density: 800,
    nameBn: 'কেরোসিন',
    nameEn: 'Kerosene',
    surfaceColor: '#fde047',
    bodyTop: 'rgba(253, 224, 71, 0.42)',
    bodyBottom: 'rgba(202, 138, 4, 0.56)',
    streamColor: '#eab308',
    meniscusColor: '#ca8a04',
    viscosity: 0.9,
  },
  {
    id: 'water',
    density: 1000,
    nameBn: 'বিশুদ্ধ পানি',
    nameEn: 'Pure Water',
    surfaceColor: '#38bdf8',
    bodyTop: 'rgba(56, 189, 248, 0.48)',
    bodyBottom: 'rgba(2, 132, 199, 0.68)',
    streamColor: '#0ea5e9',
    meniscusColor: '#0284c7',
    viscosity: 1.0,
  },
  {
    id: 'seawater',
    density: 1025,
    nameBn: 'সমুদ্রের পানি',
    nameEn: 'Sea Water',
    surfaceColor: '#2dd4bf',
    bodyTop: 'rgba(45, 212, 191, 0.48)',
    bodyBottom: 'rgba(13, 148, 136, 0.70)',
    streamColor: '#14b8a6',
    meniscusColor: '#0f766e',
    viscosity: 1.08,
  },
  {
    id: 'glycerin',
    density: 1260,
    nameBn: 'গ্লিসারিন',
    nameEn: 'Glycerin',
    surfaceColor: '#c084fc',
    bodyTop: 'rgba(192, 132, 252, 0.40)',
    bodyBottom: 'rgba(126, 34, 206, 0.56)',
    streamColor: '#a855f7',
    meniscusColor: '#7e22ce',
    viscosity: 1.65,
  },
  {
    id: 'mercury',
    density: 13600,
    nameBn: 'পারদ',
    nameEn: 'Mercury',
    surfaceColor: '#e2e8f0',
    bodyTop: 'rgba(148, 163, 184, 0.85)',
    bodyBottom: 'rgba(71, 85, 105, 0.96)',
    streamColor: '#94a3b8',
    meniscusColor: '#334155',
    viscosity: 1.4,
  },
];

export interface Module1State {
  immersionPct: number; // 0 to 100
  volumeCm3: number; // 100 to 1000
  materialId: string;
  liquidId: string;
  showVectors: boolean;
  autoPlaying: boolean;
}

export interface Module2State {
  objectDensity: number; // 200 to 7870
  liquidDensity: number; // 800 to 13600
  volumeCm3: number; // 500 to 2000
  showVectors: boolean;
  dropTrigger: { type: 'top' | 'bottom' | 'center'; nonce: number };
}

export interface Module2LiveMetrics {
  submergedPct: number; // 0..100 live
  currentBuoyancy: number; // N
  normalForce: number; // N
  velocity: number; // m/s
  depthCm: number;
  restingOnFloor: boolean;
}

export interface Module3State {
  scenario: Module3Scenario;
  // Ship scenario
  cargoMassTons: number; // 0 to 4000 tonnes (steel hull = 1000 t, enclosed vol = 4500 m³)
  // Submarine scenario
  ballastPct: number; // 0 to 100%
  // Ice scenario
  meltPct: number; // 0 to 100%
  meltingPlaying: boolean;
}

export interface Module3SubmarineLive {
  depthMeters: number; // 0 (surface) to 80 (seabed)
  velocity: number;
  state: 'surfacing' | 'hovering' | 'diving' | 'surface' | 'seabed';
}

export function getFluidStyleByDensity(density: number): LiquidPreset {
  const exact = MODULE2_LIQUID_PRESETS.find((l) => Math.abs(l.density - density) < 15);
  if (exact) return exact;
  if (density >= 5000) {
    return MODULE2_LIQUID_PRESETS[4]; // Mercury-like metallic fluid
  }
  if (density >= 1180) {
    return MODULE2_LIQUID_PRESETS[3]; // Glycerin tint
  }
  if (density >= 1015) {
    return MODULE2_LIQUID_PRESETS[2]; // Sea water teal
  }
  if (density <= 880) {
    return MODULE2_LIQUID_PRESETS[0]; // Kerosene amber
  }
  return MODULE2_LIQUID_PRESETS[1]; // Pure water blue
}

export function getObjectStyleByDensity(density: number): MaterialPreset {
  const exact = MODULE2_OBJECT_PRESETS.find((m) => Math.abs(m.density - density) < 15);
  if (exact) return exact;
  if (density < 400) return MODULE2_OBJECT_PRESETS[0];
  if (density < 820) return MODULE2_OBJECT_PRESETS[1];
  if (density < 960) return MODULE2_OBJECT_PRESETS[2];
  if (density < 1200) return MODULE2_OBJECT_PRESETS[3];
  if (density < 3200) return MODULE2_OBJECT_PRESETS[4];
  return MODULE2_OBJECT_PRESETS[5];
}
