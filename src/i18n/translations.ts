import type { Language } from '../types/simulation';

export interface StudioCopy {
  studioTitle: string;
  reset: string;
  tabs: {
    m1Short: string;
    m1Full: string;
    m2Short: string;
    m2Full: string;
    m3Short: string;
    m3Full: string;
  };
  controlsHeader: string;
  telemetryHeader: string;
  dragHintM1: string;
  dragHintM2: string;
  // Module 1
  m1: {
    immersionLabel: string;
    autoDip: string;
    pauseDip: string;
    volumeLabel: string;
    materialLabel: string;
    liquidLabel: string;
    showVectors: string;
    verifiedTitle: string;
    verifiedFormula: string;
    lowerToVerify: string;
    weightInAir: string;
    apparentWeight: string;
    weightLoss: string;
    displacedWeight: string;
    submergedVolume: string;
    buoyantForce: string;
    stepByStep: string;
    springBalance: string;
    eurekaCan: string;
    catchBeaker: string;
    digitalScale: string;
    pedagogicalNote: string;
  };
  // Module 2
  m2: {
    objectDensity: string;
    objectPresets: string;
    fluidDensity: string;
    fluidPresets: string;
    objectVolume: string;
    dropActions: string;
    dropFromTop: string;
    releaseBottom: string;
    placeCenter: string;
    showVectors: string;
    stateFloat: string;
    stateNeutral: string;
    stateSink: string;
    condFloat: string;
    condNeutral: string;
    condSink: string;
    weightW: string;
    maxBuoyancy: string;
    currentBuoyancy: string;
    normalForce: string;
    submergedVol: string;
    submergedFraction: string;
    eqSubmerged: string;
    liveSubmerged: string;
    forceEquation: string;
    densityCompare: string;
    pedagogicalNote: string;
  };
  // Module 3
  m3: {
    scenarioSelect: string;
    shipTab: string;
    subTab: string;
    iceTab: string;
    // Ship
    shipTitle: string;
    cargoMass: string;
    hullMassFixed: string;
    hullVolumeFixed: string;
    solidBlockLabel: string;
    hollowShipLabel: string;
    safeFloat: string;
    overloadWarn: string;
    capsizedAlert: string;
    totalMass: string;
    avgDensity: string;
    displacedWater: string;
    draftDepth: string;
    freeboardHeight: string;
    shipNote: string;
    // Sub
    subTitle: string;
    ballastFill: string;
    quickModes: string;
    modeSurface: string;
    modeHover: string;
    modeDive: string;
    subDepth: string;
    subStateSurface: string;
    subStateHover: string;
    subStateDive: string;
    ballastWaterMass: string;
    subAvgDensity: string;
    seaWaterDensity: string;
    subNote: string;
    // Ice
    iceTitle: string;
    meltProgress: string;
    meltSlowly: string;
    pauseMelt: string;
    resetIce: string;
    initialIceVol: string;
    iceMass: string;
    submergedIceVol: string;
    meltedWaterVol: string;
    waterLevelDelta: string;
    laserLocked: string;
    iceProofTitle: string;
    iceNote: string;
  };
}

export const TRANSLATIONS: Record<Language, StudioCopy> = {
  bn: {
    studioTitle: 'আর্কিমিডিসের নীতি, প্লবতা ও বস্তুর ভাসন-নিমজ্জন স্টুডিও',
    reset: 'রিসেট',
    tabs: {
      m1Short: 'মডিউল ১: আর্কিমিডিসের নীতি',
      m1Full: 'মডিউল ১: আর্কিমিডিসের নীতি ও ওজন হারানো পরীক্ষা',
      m2Short: 'মডিউল ২: প্লবতা ও ভাসন-নিমজ্জন',
      m2Full: 'মডিউল ২: প্লবতা ও ভেসে থাকা-ডুবে যাওয়ার ৩ শর্ত',
      m3Short: 'মডিউল ৩: জাহাজ, সাবমেরিন ও বরফ',
      m3Full: 'মডিউল ৩: জাহাজ ভাসা, সাবমেরিন ও বরফ গলার সমস্যা',
    },
    controlsHeader: 'পরীক্ষণ নিয়ন্ত্রণ প্যানেল',
    telemetryHeader: 'লাইভ পরিমাপ ও সমীকরণ',
    dragHintM1: 'ব্লকটি ধরে নিচে-উপরে টানুন অথবা স্লাইডার ব্যবহার করুন',
    dragHintM2: 'ব্লকটি টেনে পানির যেকোনো গভীরতায় নিয়ে ছেড়ে দিন',
    m1: {
      immersionLabel: 'নিমজ্জনের গভীরতা',
      autoDip: 'স্বয়ংক্রিয়ভাবে ডুবাও',
      pauseDip: 'বিরতি',
      volumeLabel: 'বস্তুর আয়তন (V)',
      materialLabel: 'বস্তুর উপাদান',
      liquidLabel: 'তরলের ধরন',
      showVectors: 'বল ভেক্টর দেখাও (W, U, T)',
      verifiedTitle: 'আর্কিমিডিসের নীতি প্রমাণিত',
      verifiedFormula: 'ΔW = W_displaced = U',
      lowerToVerify: 'প্রমাণ দেখতে ব্লকটি তরলে নামান',
      weightInAir: 'বাতাসে ওজন (W_air)',
      apparentWeight: 'তরলে আপাত ওজন (W_fluid)',
      weightLoss: 'হারানো ওজন (ΔW)',
      displacedWeight: 'অপসারিত তরলের ওজন',
      submergedVolume: 'নিমজ্জিত আয়তন (V_sub)',
      buoyantForce: 'প্লবতা বল (U)',
      stepByStep: 'ধাপে ধাপে গাণিতিক বিশ্লেষণ',
      springBalance: 'ডিজিটাল স্প্রিং নিক্তি',
      eurekaCan: 'উপচে পড়া পাত্র',
      catchBeaker: 'সংগ্রহ বিকার',
      digitalScale: 'ডিজিটাল পাল্লা',
      pedagogicalNote:
        'বস্তু যত বেশি তরলে ডোবে, ঠিক ততটুকু আয়তনের তরল নল দিয়ে বিকারে পড়ে। স্প্রিং নিক্তির কমে যাওয়া পাঠ সর্বদা বিকারের পাল্লার পাঠের সমান!',
    },
    m2: {
      objectDensity: 'বস্তুর ঘনত্ব (ρ_obj)',
      objectPresets: 'বস্তুর নমুনা',
      fluidDensity: 'তরলের ঘনত্ব (ρ_liq)',
      fluidPresets: 'তরলের নমুনা',
      objectVolume: 'বস্তুর আয়তন (V_obj)',
      dropActions: 'ব্লক ছেড়ে পরীক্ষা করুন',
      dropFromTop: 'উপর থেকে ছাড়ো',
      releaseBottom: 'তলদেশ থেকে ছাড়ো',
      placeCenter: 'মাঝখানে রাখো',
      showVectors: 'মুক্ত-বস্তু বল ভেক্টর দেখাও',
      stateFloat: 'আংশিক নিমজ্জিত হয়ে ভাসছে',
      stateNeutral: 'সম্পূর্ণ নিমজ্জিত হয়ে ভাসছে (সুষম)',
      stateSink: 'তলদেশে ডুবে গেছে',
      condFloat: 'W < U_max এবং ρ_obj < ρ_liq',
      condNeutral: 'W = U_max এবং ρ_obj = ρ_liq',
      condSink: 'W > U_max এবং ρ_obj > ρ_liq',
      weightW: 'বস্তুর ওজন (W)',
      maxBuoyancy: 'সর্বোচ্চ প্লবতা (U_max)',
      currentBuoyancy: 'বর্তমান প্লবতা (U)',
      normalForce: 'তলদেশের প্রতিক্রিয়া বল (N)',
      submergedVol: 'নিমজ্জিত আয়তন (V_sub)',
      submergedFraction: 'নিমজ্জিত অংশের শতকরা হার',
      eqSubmerged: 'সাম্যাবস্থায় নিমজ্জিত',
      liveSubmerged: 'বর্তমান নিমজ্জিত',
      forceEquation: 'ভাসন-নিমজ্জনের শর্ত ও সমীকরণ',
      densityCompare: 'ঘনত্বের তুলনা',
      pedagogicalNote:
        'হালকা বস্তুকে পানির নিচে টেনে ছেড়ে দিলে ঊর্ধ্বমুখী প্লবতা (U) ওজন (W) থেকে বড় হওয়ায় বস্তু উপরে উঠে আসে এবং U = W না হওয়া পর্যন্ত দুলতে থাকে।',
    },
    m3: {
      scenarioSelect: 'বাস্তব প্রয়োগ নির্বাচন করুন',
      shipTab: 'জাহাজ ও কার্গো',
      subTab: 'সাবমেরিন',
      iceTab: 'বরফ গলার ধাঁধা',
      shipTitle: 'লোহার পেরেক ডোবে, কিন্তু লোহার জাহাজ ভাসে',
      cargoMass: 'কার্গো বোঝাইয়ের ভর (m_cargo)',
      hullMassFixed: 'ফাঁপা লোহার কাঠামোর ভর: 1000 t',
      hullVolumeFixed: 'জাহাজের অভ্যন্তরীণ আয়তন: 4500 m³',
      solidBlockLabel: 'নিরেট লোহার খণ্ড (1000 t)',
      hollowShipLabel: 'ফাঁপা লোহার জাহাজ (1000 t + কার্গো)',
      safeFloat: 'নিরাপদে ভাসছে',
      overloadWarn: 'সতর্কতা: সীমার কাছাকাছি',
      capsizedAlert: 'অতিরিক্ত ভারে জাহাজ ডুবে গেছে!',
      totalMass: 'মোট ভর (m_total)',
      avgDensity: 'গড় ঘনত্ব (ρ_avg)',
      displacedWater: 'অপসারিত পানির আয়তন',
      draftDepth: 'জলরেখার গভীরতা (Draft)',
      freeboardHeight: 'নিরাপদ উচ্চতা (Freeboard)',
      shipNote:
        'একই 1000 টন লোহাকে ফাঁপা জাহাজের আকার দিলে এর গড় ঘনত্ব পানির ঘনত্বের (1000 kg/m³) চেয়ে অনেক কমে যায়। কার্গো বাড়লে জাহাজ আরও গভীরে নামে।',
      subTitle: 'সাবমেরিনের ব্যালাস্ট ট্যাংক নিয়ন্ত্রণ',
      ballastFill: 'ব্যালাস্ট ট্যাংকে পানির পরিমাণ',
      quickModes: 'দ্রুত অপারেশন মোড',
      modeSurface: 'ভেসে ওঠা',
      modeHover: 'স্থির ভাসমান',
      modeDive: 'ডুব দেওয়া',
      subDepth: 'বর্তমান গভীরতা',
      subStateSurface: 'ভেসে উঠছে / উপরিভাগে (ρ_avg < ρ_sea)',
      subStateHover: 'নিরপেক্ষ সাম্যাবস্থা (ρ_avg = ρ_sea)',
      subStateDive: 'গভীরে নামছে (ρ_avg > ρ_sea)',
      ballastWaterMass: 'ব্যালাস্ট পানির ভর',
      subAvgDensity: 'সাবমেরিনের গড় ঘনত্ব',
      seaWaterDensity: 'সমুদ্রের পানির ঘনত্ব',
      subNote:
        'ব্যালাস্ট ট্যাংকে সমুদ্রের পানি ঢোকালে সাবমেরিনের ভর ও গড় ঘনত্ব বেড়ে যায় ফলে এটি ডুবে। আবার সংকুচিত বাতাস দিয়ে পানি বের করলে এটি ভেসে ওঠে।',
      iceTitle: 'পানিতে ভাসমান বরফ গলে গেলে পানির উচ্চতা',
      meltProgress: 'বরফ গলার অগ্রগতি',
      meltSlowly: 'বরফ গলাও (ধীরে ধীরে)',
      pauseMelt: 'বিরতি',
      resetIce: 'নতুন বরফ বসাও',
      initialIceVol: 'প্রাথমিক বরফের আয়তন',
      iceMass: 'বরফের ভর (m_ice)',
      submergedIceVol: 'নিমজ্জিত বরফের আয়তন (V_sub)',
      meltedWaterVol: 'গলে তৈরি পানির আয়তন',
      waterLevelDelta: 'পানির উচ্চতার পরিবর্তন (Δh)',
      laserLocked: 'লেজার রেখা স্থির: পানির উচ্চতা অপরিবর্তিত!',
      iceProofTitle: 'গাণিতিক প্রমাণ (Δh = 0.00 cm)',
      iceNote:
        'বরফের 91.7% অংশ পানির নিচে ডুবে থাকে। গলে যাওয়ার পর বরফ থেকে উৎপন্ন পানির আয়তন ঠিক ঐ নিমজ্জিত অংশের আয়তনের সমান হয়, তাই পানির উচ্চতা বাড়ে না বা কমে না।',
    },
  },
  en: {
    studioTitle: "Archimedes' Principle, Buoyancy & Floating-Sinking Studio",
    reset: 'Reset',
    tabs: {
      m1Short: "Module 1: Archimedes' Lab",
      m1Full: "Module 1: Archimedes' Principle & Eureka Overflow Lab",
      m2Short: 'Module 2: Buoyancy & 3 Conditions',
      m2Full: 'Module 2: Buoyancy & 3 Conditions of Floatation',
      m3Short: 'Module 3: Ship, Sub & Ice Lab',
      m3Full: 'Module 3: Ship Hull, Submarine & Melting Ice Lab',
    },
    controlsHeader: 'Experiment Controls',
    telemetryHeader: 'Live Telemetry & Equations',
    dragHintM1: 'Drag the suspended block up/down directly or use the slider',
    dragHintM2: 'Grab and release the test block at any depth in the fluid',
    m1: {
      immersionLabel: 'Immersion Depth',
      autoDip: 'Auto-Lower Block',
      pauseDip: 'Pause',
      volumeLabel: 'Object Volume (V)',
      materialLabel: 'Object Material',
      liquidLabel: 'Fluid Medium',
      showVectors: 'Show Force Vectors (W, U, T)',
      verifiedTitle: "Archimedes' Principle Verified",
      verifiedFormula: 'ΔW = W_displaced = U',
      lowerToVerify: 'Lower block into liquid to verify',
      weightInAir: 'Weight in Air (W_air)',
      apparentWeight: 'Apparent Weight (W_fluid)',
      weightLoss: 'Apparent Weight Loss (ΔW)',
      displacedWeight: 'Displaced Fluid Weight',
      submergedVolume: 'Submerged Volume (V_sub)',
      buoyantForce: 'Buoyant Force (U)',
      stepByStep: 'Step-by-Step Substitution',
      springBalance: 'Digital Spring Balance',
      eurekaCan: 'Eureka Overflow Can',
      catchBeaker: 'Catch Beaker',
      digitalScale: 'Digital Scale',
      pedagogicalNote:
        'As the block enters the liquid, an equal volume of fluid overflows into the catch beaker. The spring balance drop matches the displaced fluid weight identically.',
    },
    m2: {
      objectDensity: 'Object Density (ρ_obj)',
      objectPresets: 'Material Presets',
      fluidDensity: 'Fluid Density (ρ_liq)',
      fluidPresets: 'Fluid Presets',
      objectVolume: 'Object Volume (V_obj)',
      dropActions: 'Release Test Block',
      dropFromTop: 'Drop from Top',
      releaseBottom: 'Release Underwater',
      placeCenter: 'Place Mid-Depth',
      showVectors: 'Show Free-Body Vectors',
      stateFloat: 'Floating Partially Submerged',
      stateNeutral: 'Suspended (Neutral Equilibrium)',
      stateSink: 'Sinking to Tank Floor',
      condFloat: 'W < U_max  &  ρ_obj < ρ_liq',
      condNeutral: 'W = U_max  &  ρ_obj = ρ_liq',
      condSink: 'W > U_max  &  ρ_obj > ρ_liq',
      weightW: 'Object Weight (W)',
      maxBuoyancy: 'Max Buoyancy (U_max)',
      currentBuoyancy: 'Current Buoyancy (U)',
      normalForce: 'Floor Normal Force (N)',
      submergedVol: 'Submerged Volume (V_sub)',
      submergedFraction: 'Submerged Percentage',
      eqSubmerged: 'Equilibrium Submerged',
      liveSubmerged: 'Live Submerged',
      forceEquation: 'Floatation Condition & Balance',
      densityCompare: 'Density Comparison',
      pedagogicalNote:
        'Releasing a low-density block from deep underwater creates net upward acceleration (U > W). It rises and bobs at the surface until U shrinks to equal W.',
    },
    m3: {
      scenarioSelect: 'Select Real-World Lab',
      shipTab: 'Ship & Cargo',
      subTab: 'Submarine',
      iceTab: 'Melting Ice',
      shipTitle: 'Solid Iron Sinks, Hollow Iron Ship Floats',
      cargoMass: 'Cargo Load Mass (m_cargo)',
      hullMassFixed: 'Hollow Steel Hull Mass: 1000 t',
      hullVolumeFixed: 'Enclosed Hull Volume: 4500 m³',
      solidBlockLabel: 'Solid Steel Block (1000 t)',
      hollowShipLabel: 'Hollow Steel Ship (1000 t + Cargo)',
      safeFloat: 'Floating Safely',
      overloadWarn: 'Warning: Near Max Capacity',
      capsizedAlert: 'Overloaded — Ship Sank!',
      totalMass: 'Total Mass (m_total)',
      avgDensity: 'Average Density (ρ_avg)',
      displacedWater: 'Displaced Water Volume',
      draftDepth: 'Hull Draft Depth',
      freeboardHeight: 'Safe Freeboard Height',
      shipNote:
        'Shaping the same 1000 t of steel into a hollow hull traps air, lowering average density far below 1000 kg/m³. Adding cargo increases draft until max capacity.',
      subTitle: 'Submarine Ballast Tank Control',
      ballastFill: 'Ballast Tank Water Fill',
      quickModes: 'Quick Trim Modes',
      modeSurface: 'Surface',
      modeHover: 'Neutral Hover',
      modeDive: 'Deep Dive',
      subDepth: 'Current Depth',
      subStateSurface: 'Surfacing / Positive Buoyancy (ρ_avg < ρ_sea)',
      subStateHover: 'Neutral Equilibrium (ρ_avg = ρ_sea)',
      subStateDive: 'Diving / Negative Buoyancy (ρ_avg > ρ_sea)',
      ballastWaterMass: 'Ballast Water Mass',
      subAvgDensity: 'Submarine Avg Density',
      seaWaterDensity: 'Seawater Density',
      subNote:
        'Flooding internal ballast tanks with seawater raises total mass and average density so the submarine dives. Blowing tanks with compressed air restores buoyancy to surface.',
      iceTitle: 'Floating Ice Cube Melting Paradox',
      meltProgress: 'Melting Progress',
      meltSlowly: 'Melt Ice Slowly',
      pauseMelt: 'Pause',
      resetIce: 'Fresh Ice Block',
      initialIceVol: 'Initial Ice Volume',
      iceMass: 'Ice Mass (m_ice)',
      submergedIceVol: 'Submerged Ice Volume (V_sub)',
      meltedWaterVol: 'Melted Water Produced',
      waterLevelDelta: 'Water Level Change (Δh)',
      laserLocked: 'Laser Reference Locked: Level Unchanged!',
      iceProofTitle: 'Quantitative Proof (Δh = 0.00 cm)',
      iceNote:
        'Ice floats with 91.7% of its volume submerged. When it melts, the resulting liquid water fills the exact submerged cavity vacated by the ice—so the water level never changes.',
    },
  },
};
