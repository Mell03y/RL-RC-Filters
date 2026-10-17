export type CircuitType =
  | 'RC_HIGH_PASS'
  | 'RC_LOW_PASS'
  | 'RL_LOW_PASS'
  | 'RL_HIGH_PASS';

export type LabMode =
  | 'TRAINING'
  | 'FREE_LAB'
  | 'EXPERIMENTS'
  | 'OSCILLOSCOPE_TRAINING'
  | 'CALCULATION_HUB'
  | 'GRAPH_ANALYSIS'
  | 'REPORTS'
  | 'EXAM'
  | 'PROGRESS';

export type WaveformType = 'sine' | 'square' | 'triangle';

export type BreadboardPinId = string; // e.g. "a1", "e1", "f1", "j1", "top_plus_1", "top_minus_1"

export interface ComponentPin {
  row: number; // 1 to 30
  col: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'tp' | 'tm' | 'bp' | 'bm';
}

export interface PlacedComponent {
  id: string;
  type: 'resistor' | 'capacitor' | 'inductor';
  value: number; // Ohm, Farad, Henry
  unitString: string;
  pinA: ComponentPin;
  pinB: ComponentPin;
  color?: string;
  tolerance?: number; // e.g. 0.05
  internalDcr?: number; // for inductor, e.g. 15 Ohm
}

export interface JumperWire {
  id: string;
  from: ComponentPin;
  to: ComponentPin;
  color: string;
}

export interface ExternalLeadConnection {
  generatorPlus: ComponentPin | null;
  generatorGnd: ComponentPin | null;
  ch1Probe: ComponentPin | null;
  ch1Gnd: ComponentPin | null;
  ch2Probe: ComponentPin | null;
  ch2Gnd: ComponentPin | null;
}

export interface CircuitValidationResult {
  isValid: boolean;
  detectedType: CircuitType | null;
  message: string;
  details: string[];
  isShortCircuit: boolean;
  nodeCount: number;
}

export interface MeasurementRecord {
  id: string;
  frequency: number; // Hz
  logFreq: number; // log10(frequency)
  vi: number; // Volts peak-to-peak
  vo: number; // Volts peak-to-peak
  gainAv: number; // Vo / Vi
  gainDb: number; // 20 * log10(Vo / Vi)
  phaseDeg: number; // degrees
  timeShiftMs: number; // delta t in ms
  theoreticalGainDb: number;
  theoreticalPhaseDeg: number;
  errorPercent?: number;
  notes?: string;
  timestamp: string;
}

export interface FunctionGeneratorSettings {
  waveform: WaveformType;
  frequency: number; // Hz
  amplitudeVpp: number; // V
  amplitudeType: 'Vpp' | 'Vpeak' | 'Vrms';
  dcOffset: number; // V
  outputOn: boolean;
  output50Ohm: boolean;
}

export interface OscilloscopeSettings {
  ch1On: boolean;
  ch2On: boolean;
  voltDivCH1: number; // V/div (e.g. 1.0, 0.5, 0.2, 0.1, 0.05, 2.0, 5.0)
  voltDivCH2: number;
  timeDiv: number; // seconds/div (e.g. 0.0001, 0.0002, 0.0005, 0.001, 0.002, etc.)
  posCH1: number; // vertical shift in divs (-4 to +4)
  posCH2: number;
  horizontalShift: number; // in divs
  triggerSource: 'CH1' | 'CH2';
  triggerLevel: number; // Volts
  triggerSlope: 'rising' | 'falling';
  triggerMode: 'auto' | 'normal' | 'single';
  couplingCH1: 'AC' | 'DC';
  couplingCH2: 'AC' | 'DC';
  isPaused: boolean;
  cursorsActive: boolean;
  cursorTimeA: number; // in divs (-5 to +5)
  cursorTimeB: number;
  cursorVoltA: number; // in divs (-4 to +4)
  cursorVoltB: number;
}

export interface LabSettings {
  enableTolerance: boolean;
  enableInductorDCR: boolean;
  enableNoise: boolean;
  enable50OhmOutput: boolean;
}

export interface LabAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface LabReportData {
  experimentId: string;
  experimentTitle: string;
  studentName: string;
  studentId: string;
  date: string;
  objective: string;
  componentsUsed: string;
  theoreticalCutoffHz: number;
  experimentalCutoffHz: number;
  errorPercent: number;
  observations: string;
  conclusion: string;
  measurements: MeasurementRecord[];
}

export interface ExamQuestion {
  id: string;
  title: string;
  category: 'topology' | 'oscilloscope' | 'calculations' | 'bode' | 'physics';
  points: number;
  description: string;
  parameters: Record<string, any>;
  correctAnswer: any;
  userAnswer?: any;
  isCorrect?: boolean;
  hints: string[];
  attempts: number;
  explanation: string;
}

export interface ExamResult {
  score: number;
  totalPoints: number;
  letterGrade: string;
  completedAt: string;
  questionScores: { questionId: string; earned: number; max: number }[];
}
