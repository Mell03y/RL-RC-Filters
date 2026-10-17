import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  CircuitType,
  CircuitValidationResult,
  ExternalLeadConnection,
  FunctionGeneratorSettings,
  JumperWire,
  LabAchievement,
  LabMode,
  LabSettings,
  MeasurementRecord,
  OscilloscopeSettings,
  PlacedComponent,
} from '../types/electronics';
import {
  calculateFrequencyResponse,
  calculateTheoreticalCutoff,
  findExperimentalCutoff,
} from '../utils/circuitPhysics';
import {
  createPresetCircuit,
  solveCircuitTopology,
} from '../utils/breadboardSolver';
import confetti from 'canvas-confetti';

const STORAGE_KEY_MEASUREMENTS = 'circuit_lab_measurements_v1';
const STORAGE_KEY_ACHIEVEMENTS = 'circuit_lab_achievements_v1';
const STORAGE_KEY_EXAM = 'circuit_lab_exam_v1';

export const INITIAL_ACHIEVEMENTS: LabAchievement[] = [
  {
    id: 'first_circuit',
    title: 'İlk Devrem',
    description: 'Breadboard üzerinde ilk filtre devresini hatasız kur.',
    icon: '⚡',
    unlockedAt: null,
  },
  {
    id: 'scope_master',
    title: 'Osiloskop Ustası',
    description: 'Osiloskopta Vpp, frekans ve periyodu doğru şekilde analiz et.',
    icon: '📊',
    unlockedAt: null,
  },
  {
    id: 'decibel_expert',
    title: 'Desibel Uzmanı',
    description: 'En az 5 farklı frekans noktasında kazanç (dB) hesaplaması yap.',
    icon: '📐',
    unlockedAt: null,
  },
  {
    id: 'cutoff_point',
    title: 'Kesim Noktası (-3 dB)',
    description: 'Grafik üzerinden deneysel yarı güç frekansını başarıyla tespit et.',
    icon: '🎯',
    unlockedAt: null,
  },
  {
    id: 'flawless_exp',
    title: 'Hatasız Deney',
    description: 'Frekans taramasını tamamla ve teorik değerle %5 altı hata yakala.',
    icon: '🏆',
    unlockedAt: null,
  },
  {
    id: 'lab_pro',
    title: 'Laboratuvar Uzmanı',
    description: '4 filtrenin (RC HP/LP, RL LP/HP) tamamını başarıyla incele.',
    icon: '🔬',
    unlockedAt: null,
  },
  {
    id: 'exam_champion',
    title: 'Final Sınavı Şampiyonu',
    description: 'Uygulamalı laboratuvar sınavından 80 veya üzeri puan al.',
    icon: '🎓',
    unlockedAt: null,
  },
];

interface LabContextType {
  mode: LabMode;
  setMode: (mode: LabMode) => void;
  activeCircuit: CircuitType;
  setActiveCircuit: (type: CircuitType) => void;

  // Selected component values
  selectedResistorValue: number;
  setSelectedResistorValue: (val: number) => void;
  selectedCapacitorValue: number;
  setSelectedCapacitorValue: (val: number) => void;
  selectedInductorValue: number;
  setSelectedInductorValue: (val: number) => void;

  // Breadboard State
  components: PlacedComponent[];
  setComponents: React.Dispatch<React.SetStateAction<PlacedComponent[]>>;
  jumpers: JumperWire[];
  setJumpers: React.Dispatch<React.SetStateAction<JumperWire[]>>;
  leads: ExternalLeadConnection;
  setLeads: React.Dispatch<React.SetStateAction<ExternalLeadConnection>>;
  circuitValidation: CircuitValidationResult;
  applyPresetCircuit: (type?: CircuitType) => void;
  clearBreadboard: () => void;

  // Instruments
  generator: FunctionGeneratorSettings;
  setGenerator: React.Dispatch<React.SetStateAction<FunctionGeneratorSettings>>;
  oscilloscope: OscilloscopeSettings;
  setOscilloscope: React.Dispatch<React.SetStateAction<OscilloscopeSettings>>;
  labSettings: LabSettings;
  setLabSettings: React.Dispatch<React.SetStateAction<LabSettings>>;

  // Real-time calculations
  currentResponse: ReturnType<typeof calculateFrequencyResponse>;
  theoreticalCutoffHz: number;
  experimentalCutoffHz: number | null;

  // Measurements Table
  measurements: MeasurementRecord[];
  addCurrentMeasurement: (note?: string) => void;
  addMeasurementRecord: (record: MeasurementRecord) => void;
  removeMeasurement: (id: string) => void;
  clearMeasurements: () => void;
  runAutoFrequencySweep: () => void;
  isSweeping: boolean;

  // Achievements & Exam
  achievements: LabAchievement[];
  unlockAchievement: (id: string) => void;
  lastExamScore: number | null;
  setLastExamScore: (score: number) => void;

  // UI Modals
  whyModalTopic: string | null;
  setWhyModalTopic: (topic: string | null) => void;
}

const LabContext = createContext<LabContextType | undefined>(undefined);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<LabMode>('FREE_LAB');
  const [activeCircuit, setActiveCircuit] = useState<CircuitType>('RC_HIGH_PASS');

  // Values
  const [selectedResistorValue, setSelectedResistorValue] = useState<number>(1000); // 1 kOhm
  const [selectedCapacitorValue, setSelectedCapacitorValue] = useState<number>(100e-9); // 100 nF
  const [selectedInductorValue, setSelectedInductorValue] = useState<number>(100e-3); // 100 mH

  // Real-world toggles
  const [labSettings, setLabSettings] = useState<LabSettings>({
    enableTolerance: false,
    enableInductorDCR: true,
    enableNoise: false,
    enable50OhmOutput: false,
  });

  // Breadboard items
  const initialPreset = useMemo(() => createPresetCircuit('RC_HIGH_PASS'), []);
  const [components, setComponents] = useState<PlacedComponent[]>(initialPreset.components);
  const [jumpers, setJumpers] = useState<JumperWire[]>(initialPreset.jumpers);
  const [leads, setLeads] = useState<ExternalLeadConnection>(initialPreset.leads);

  // Generator & Scope
  const [generator, setGenerator] = useState<FunctionGeneratorSettings>({
    waveform: 'sine',
    frequency: 1000,
    amplitudeVpp: 5.0,
    amplitudeType: 'Vpp',
    dcOffset: 0,
    outputOn: true,
    output50Ohm: false,
  });

  const [oscilloscope, setOscilloscope] = useState<OscilloscopeSettings>({
    ch1On: true,
    ch2On: true,
    voltDivCH1: 1.0,
    voltDivCH2: 1.0,
    timeDiv: 0.0002, // 200 µs/div
    posCH1: 0,
    posCH2: 0,
    horizontalShift: 0,
    triggerSource: 'CH1',
    triggerLevel: 0,
    triggerSlope: 'rising',
    triggerMode: 'auto',
    couplingCH1: 'AC',
    couplingCH2: 'AC',
    isPaused: false,
    cursorsActive: false,
    cursorTimeA: -2,
    cursorTimeB: 2,
    cursorVoltA: 1.5,
    cursorVoltB: -1.5,
  });

  // Measurements
  const [measurements, setMeasurements] = useState<MeasurementRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MEASUREMENTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Achievements
  const [achievements, setAchievements] = useState<LabAchievement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACHIEVEMENTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ACHIEVEMENTS;
  });

  const [lastExamScore, setLastExamScore] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EXAM);
      if (saved) return Number(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  const [isSweeping, setIsSweeping] = useState<boolean>(false);
  const [whyModalTopic, setWhyModalTopic] = useState<string | null>(null);

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MEASUREMENTS, JSON.stringify(measurements));
  }, [measurements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACHIEVEMENTS, JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    if (lastExamScore !== null) {
      localStorage.setItem(STORAGE_KEY_EXAM, String(lastExamScore));
    }
  }, [lastExamScore]);

  // Topology validation
  const circuitValidation = useMemo(() => {
    return solveCircuitTopology(activeCircuit, components, jumpers, leads);
  }, [activeCircuit, components, jumpers, leads]);

  // Unlock achievement helper
  const unlockAchievement = (id: string) => {
    setAchievements((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target && !target.unlockedAt) {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.8 },
        });
        return prev.map((a) =>
          a.id === id ? { ...a, unlockedAt: new Date().toLocaleTimeString('tr-TR') } : a
        );
      }
      return prev;
    });
  };

  // Check achievement for valid circuit
  useEffect(() => {
    if (circuitValidation.isValid) {
      unlockAchievement('first_circuit');
    }
  }, [circuitValidation.isValid]);

  // Check achievement for 5 measurements
  useEffect(() => {
    if (measurements.length >= 5) {
      unlockAchievement('decibel_expert');
    }
  }, [measurements.length]);

  // Auto sync component values with placed components
  useEffect(() => {
    setComponents((prev) =>
      prev.map((c) => {
        if (c.type === 'resistor') {
          return { ...c, value: selectedResistorValue, unitString: `${selectedResistorValue} Ω` };
        }
        if (c.type === 'capacitor') {
          return { ...c, value: selectedCapacitorValue, unitString: `${(selectedCapacitorValue * 1e9).toFixed(0)} nF` };
        }
        if (c.type === 'inductor') {
          return { ...c, value: selectedInductorValue, unitString: `${(selectedInductorValue * 1e3).toFixed(0)} mH` };
        }
        return c;
      })
    );
  }, [selectedResistorValue, selectedCapacitorValue, selectedInductorValue]);

  // Preset circuit loader
  const applyPresetCircuit = (target?: CircuitType) => {
    const typeToUse = target || activeCircuit;
    const preset = createPresetCircuit(typeToUse);
    setComponents(preset.components);
    setJumpers(preset.jumpers);
    setLeads(preset.leads);
  };

  const clearBreadboard = () => {
    setComponents([]);
    setJumpers([]);
    setLeads({
      generatorPlus: null,
      generatorGnd: null,
      ch1Probe: null,
      ch1Gnd: null,
      ch2Probe: null,
      ch2Gnd: null,
    });
  };

  // Cutoff calculation
  const isRC = activeCircuit === 'RC_HIGH_PASS' || activeCircuit === 'RC_LOW_PASS';
  const cOrL = isRC ? selectedCapacitorValue : selectedInductorValue;
  const theoreticalCutoffHz = useMemo(() => {
    return calculateTheoreticalCutoff(activeCircuit, selectedResistorValue, cOrL);
  }, [activeCircuit, selectedResistorValue, cOrL]);

  // Current real-time circuit response
  const currentResponse = useMemo(() => {
    if (!circuitValidation.isValid || !generator.outputOn) {
      // Disconnected or invalid: output is 0
      return {
        gainAv: 0,
        gainDb: -60,
        phaseDeg: 0,
        timeShiftMs: 0,
        voutVpp: 0,
      };
    }
    return calculateFrequencyResponse(
      activeCircuit,
      generator.frequency,
      generator.amplitudeVpp,
      selectedResistorValue,
      cOrL,
      labSettings
    );
  }, [
    circuitValidation.isValid,
    generator.outputOn,
    activeCircuit,
    generator.frequency,
    generator.amplitudeVpp,
    selectedResistorValue,
    cOrL,
    labSettings,
  ]);

  // Experimental Cutoff from measurement records
  const experimentalCutoffResult = useMemo(() => {
    return findExperimentalCutoff(measurements);
  }, [measurements]);

  const experimentalCutoffHz = experimentalCutoffResult.cutoffHz;

  useEffect(() => {
    if (experimentalCutoffHz !== null) {
      unlockAchievement('cutoff_point');
      const err =
        (Math.abs(experimentalCutoffHz - theoreticalCutoffHz) / theoreticalCutoffHz) * 100;
      if (err < 5 && measurements.length >= 7) {
        unlockAchievement('flawless_exp');
      }
    }
  }, [experimentalCutoffHz, theoreticalCutoffHz, measurements.length]);

  // Add single measurement
  const addCurrentMeasurement = (note: string = '') => {
    const f = generator.frequency;
    const resp = currentResponse;
    const theoResp = calculateFrequencyResponse(
      activeCircuit,
      f,
      generator.amplitudeVpp,
      selectedResistorValue,
      cOrL,
      { enableTolerance: false, enableInductorDCR: false, enableNoise: false, enable50OhmOutput: false }
    );

    const record: MeasurementRecord = {
      id: `meas_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      frequency: f,
      logFreq: Math.log10(f),
      vi: generator.amplitudeVpp,
      vo: resp.voutVpp,
      gainAv: resp.gainAv,
      gainDb: resp.gainDb,
      phaseDeg: resp.phaseDeg,
      timeShiftMs: resp.timeShiftMs,
      theoreticalGainDb: theoResp.gainDb,
      theoreticalPhaseDeg: theoResp.phaseDeg,
      notes: note || `${formatFrequency(f)} ölçümü`,
      timestamp: new Date().toLocaleTimeString('tr-TR'),
    };

    setMeasurements((prev) => {
      // replace if same frequency exists, or append
      const filtered = prev.filter((p) => Math.abs(p.frequency - f) > 0.01);
      return [...filtered, record].sort((a, b) => a.frequency - b.frequency);
    });
  };

  const addMeasurementRecord = (record: MeasurementRecord) => {
    setMeasurements((prev) => {
      const filtered = prev.filter((p) => p.id !== record.id);
      return [...filtered, record].sort((a, b) => a.frequency - b.frequency);
    });
  };

  const removeMeasurement = (id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  };

  const clearMeasurements = () => {
    setMeasurements([]);
  };

  // Auto frequency sweep
  const runAutoFrequencySweep = async () => {
    if (isSweeping) return;
    setIsSweeping(true);

    const sweepFrequencies = [
      10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000,
    ];

    const records: MeasurementRecord[] = [];

    for (let i = 0; i < sweepFrequencies.length; i++) {
      const f = sweepFrequencies[i];
      setGenerator((g) => ({ ...g, frequency: f }));

      // Wait 150ms for realistic visual sweep update
      await new Promise((r) => setTimeout(r, 120));

      const resp = calculateFrequencyResponse(
        activeCircuit,
        f,
        generator.amplitudeVpp,
        selectedResistorValue,
        cOrL,
        labSettings
      );

      const theo = calculateFrequencyResponse(
        activeCircuit,
        f,
        generator.amplitudeVpp,
        selectedResistorValue,
        cOrL,
        { enableTolerance: false, enableInductorDCR: false, enableNoise: false, enable50OhmOutput: false }
      );

      records.push({
        id: `sweep_${f}_${Date.now()}`,
        frequency: f,
        logFreq: Math.log10(f),
        vi: generator.amplitudeVpp,
        vo: resp.voutVpp,
        gainAv: resp.gainAv,
        gainDb: resp.gainDb,
        phaseDeg: resp.phaseDeg,
        timeShiftMs: resp.timeShiftMs,
        theoreticalGainDb: theo.gainDb,
        theoreticalPhaseDeg: theo.phaseDeg,
        notes: `Otomatik Tarama (${f} Hz)`,
        timestamp: new Date().toLocaleTimeString('tr-TR'),
      });
    }

    setMeasurements(records);
    setIsSweeping(false);
  };

  return (
    <LabContext.Provider
      value={{
        mode,
        setMode,
        activeCircuit,
        setActiveCircuit,
        selectedResistorValue,
        setSelectedResistorValue,
        selectedCapacitorValue,
        setSelectedCapacitorValue,
        selectedInductorValue,
        setSelectedInductorValue,
        components,
        setComponents,
        jumpers,
        setJumpers,
        leads,
        setLeads,
        circuitValidation,
        applyPresetCircuit,
        clearBreadboard,
        generator,
        setGenerator,
        oscilloscope,
        setOscilloscope,
        labSettings,
        setLabSettings,
        currentResponse,
        theoreticalCutoffHz,
        experimentalCutoffHz,
        measurements,
        addCurrentMeasurement,
        addMeasurementRecord,
        removeMeasurement,
        clearMeasurements,
        runAutoFrequencySweep,
        isSweeping,
        achievements,
        unlockAchievement,
        lastExamScore,
        setLastExamScore,
        whyModalTopic,
        setWhyModalTopic,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export const useLab = () => {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
};

function formatFrequency(hz: number): string {
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(1)} kHz`;
  return `${hz} Hz`;
}
