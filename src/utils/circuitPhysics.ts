import { CircuitType, LabSettings } from '../types/electronics';

export interface FrequencyResponse {
  gainAv: number; // Vo / Vi (ratio 0..1)
  gainDb: number; // 20 * log10(gainAv)
  phaseDeg: number; // degrees (-90 to +90)
  timeShiftMs: number; // delta t in ms
  voutVpp: number; // Vo in Volts
}

export function calculateTheoreticalCutoff(
  circuitType: CircuitType,
  r: number,
  cOrL: number
): number {
  if (r <= 0 || cOrL <= 0) return 0;

  if (circuitType === 'RC_HIGH_PASS' || circuitType === 'RC_LOW_PASS') {
    // fc = 1 / (2 * pi * R * C)
    return 1 / (2 * Math.PI * r * cOrL);
  } else {
    // RL circuits: fc = R / (2 * pi * L)
    return r / (2 * Math.PI * cOrL);
  }
}

export function calculateFrequencyResponse(
  circuitType: CircuitType,
  frequency: number,
  vinVpp: number,
  r: number,
  cOrL: number,
  settings: LabSettings,
  inductorDcr: number = 18 // ohms default if inductor DCR enabled
): FrequencyResponse {
  if (frequency <= 0) frequency = 1;

  // Apply real-world tolerances if enabled
  let effR = r;
  let effCOrL = cOrL;
  let dcr = settings.enableInductorDCR ? inductorDcr : 0;

  if (settings.enableTolerance) {
    effR = r * 1.025; // deterministic slight deviation (e.g. +2.5%)
    effCOrL = cOrL * 0.98; // -2.0%
  }

  const omega = 2 * Math.PI * frequency;
  let gainAv = 0;
  let phaseDeg = 0;

  switch (circuitType) {
    case 'RC_HIGH_PASS': {
      // H(jw) = jwRC / (1 + jwRC)
      // |H| = wRC / sqrt(1 + (wRC)^2)
      // phi = 90 deg - atan(wRC)
      const wRC = omega * effR * effCOrL;
      gainAv = wRC / Math.sqrt(1 + wRC * wRC);
      phaseDeg = 90 - (Math.atan(wRC) * 180) / Math.PI;
      break;
    }

    case 'RC_LOW_PASS': {
      // H(jw) = 1 / (1 + jwRC)
      // |H| = 1 / sqrt(1 + (wRC)^2)
      // phi = -atan(wRC)
      const wRC = omega * effR * effCOrL;
      gainAv = 1 / Math.sqrt(1 + wRC * wRC);
      phaseDeg = -(Math.atan(wRC) * 180) / Math.PI;
      break;
    }

    case 'RL_LOW_PASS': {
      // Ideal: H(jw) = R / (R + jwL) => |H| = R / sqrt(R^2 + (wL)^2)
      // With DCR: H(jw) = R / ( (R+dcr) + jwL )
      const totalR = effR + dcr;
      const wL = omega * effCOrL;
      gainAv = effR / Math.sqrt(totalR * totalR + wL * wL);
      phaseDeg = -(Math.atan(wL / totalR) * 180) / Math.PI;
      break;
    }

    case 'RL_HIGH_PASS': {
      // Ideal: H(jw) = jwL / (R + jwL) => |H| = wL / sqrt(R^2 + (wL)^2)
      // With DCR: Vo across (dcr + jwL)
      const totalR = effR + dcr;
      const wL = omega * effCOrL;
      if (dcr === 0) {
        gainAv = wL / Math.sqrt(effR * effR + wL * wL);
        phaseDeg = 90 - (Math.atan(wL / effR) * 180) / Math.PI;
      } else {
        const numMag = Math.sqrt(dcr * dcr + wL * wL);
        const denMag = Math.sqrt(totalR * totalR + wL * wL);
        gainAv = numMag / denMag;
        const numAngle = Math.atan2(wL, dcr);
        const denAngle = Math.atan2(wL, totalR);
        phaseDeg = ((numAngle - denAngle) * 180) / Math.PI;
      }
      break;
    }
  }

  // 50 Ohm generator internal impedance effect
  if (settings.enable50OhmOutput) {
    const generatorR = 50;
    const divider = effR / (effR + generatorR);
    gainAv = gainAv * (0.95 + 0.05 * divider);
  }

  // Measurement noise (subtle realistic jitter)
  if (settings.enableNoise) {
    const jitter = (Math.sin(frequency * 1.37) * 0.012 + Math.cos(frequency * 0.91) * 0.008);
    gainAv = Math.max(0.001, Math.min(1.0, gainAv * (1 + jitter)));
  }

  // Clamping
  gainAv = Math.max(0.0001, Math.min(1.0, gainAv));

  // Gain in dB = 20 * log10(gainAv)
  const gainDb = 20 * Math.log10(gainAv);

  // Time shift delta t = phi / (360 * f) seconds -> ms
  // T = 1/f
  const periodMs = (1 / frequency) * 1000;
  const timeShiftMs = (phaseDeg / 360) * periodMs;
  const voutVpp = vinVpp * gainAv;

  return {
    gainAv,
    gainDb,
    phaseDeg,
    timeShiftMs,
    voutVpp,
  };
}

/**
 * Finds experimental cutoff frequency (-3dB relative to maximum passband gain)
 * using logarithmic interpolation between measured points.
 */
export function findExperimentalCutoff(
  measurements: { frequency: number; gainDb: number }[]
): { cutoffHz: number | null; method: string } {
  if (measurements.length < 2) {
    return { cutoffHz: null, method: 'Yetersiz ölçüm noktası (en az 2 nokta gerekli)' };
  }

  // Sort by frequency ascending
  const sorted = [...measurements].sort((a, b) => a.frequency - b.frequency);

  // Find maximum gain in the dataset (reference passband)
  const maxDb = Math.max(...sorted.map((m) => m.gainDb));
  const targetDb = maxDb - 3.0103;

  for (let i = 0; i < sorted.length - 1; i++) {
    const p1 = sorted[i];
    const p2 = sorted[i + 1];

    // Check if target crosses between p1 and p2
    const minD = Math.min(p1.gainDb, p2.gainDb);
    const maxD = Math.max(p1.gainDb, p2.gainDb);

    if (targetDb >= minD && targetDb <= maxD && p1.gainDb !== p2.gainDb) {
      // Logarithmic frequency interpolation
      const logF1 = Math.log10(p1.frequency);
      const logF2 = Math.log10(p2.frequency);
      const fraction = (targetDb - p1.gainDb) / (p2.gainDb - p1.gainDb);
      const logF = logF1 + fraction * (logF2 - logF1);
      const cutoffHz = Math.pow(10, logF);
      return {
        cutoffHz,
        method: `${p1.frequency} Hz (${p1.gainDb.toFixed(1)} dB) ile ${p2.frequency} Hz (${p2.gainDb.toFixed(1)} dB) arasında logaritmik interpolasyon ile -3 dB noktası bulundu.`,
      };
    }
  }

  // If no exact crossing found, pick closest
  let closest = sorted[0];
  let minDiff = Math.abs(sorted[0].gainDb - targetDb);
  for (const m of sorted) {
    const diff = Math.abs(m.gainDb - targetDb);
    if (diff < minDiff) {
      minDiff = diff;
      closest = m;
    }
  }

  return {
    cutoffHz: closest.frequency,
    method: `Ölçülen noktalardan -3 dB seviyesine (${targetDb.toFixed(2)} dB) en yakın frekans noktası seçildi (${closest.frequency} Hz).`,
  };
}

export function formatFrequency(hz: number): string {
  if (hz >= 1e6) {
    return `${(hz / 1e6).toFixed(2)} MHz`;
  }
  if (hz >= 1e3) {
    return `${(hz / 1e3).toFixed(2)} kHz`;
  }
  return `${hz.toFixed(1)} Hz`;
}

export function formatResistance(ohms: number): string {
  if (ohms >= 1e6) {
    return `${(ohms / 1e6).toFixed(1)} MΩ`;
  }
  if (ohms >= 1e3) {
    return `${(ohms / 1e3).toFixed(ohms % 1000 === 0 ? 0 : 1)} kΩ`;
  }
  return `${ohms} Ω`;
}

export function formatCapacitance(farads: number): string {
  if (farads >= 1e-6) {
    return `${(farads * 1e6).toFixed(1)} µF`;
  }
  if (farads >= 1e-9) {
    return `${(farads * 1e9).toFixed(0)} nF`;
  }
  if (farads >= 1e-12) {
    return `${(farads * 1e12).toFixed(0)} pF`;
  }
  return `${farads} F`;
}

export function formatInductance(henries: number): string {
  if (henries >= 1) {
    return `${henries.toFixed(2)} H`;
  }
  if (henries >= 1e-3) {
    return `${(henries * 1e3).toFixed(0)} mH`;
  }
  if (henries >= 1e-6) {
    return `${(henries * 1e6).toFixed(0)} µH`;
  }
  return `${henries} H`;
}

export function formatVoltage(v: number): string {
  if (Math.abs(v) < 1.0) {
    return `${(v * 1000).toFixed(1)} mV`;
  }
  return `${v.toFixed(3)} V`;
}
