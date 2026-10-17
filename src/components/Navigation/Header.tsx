import React from 'react';
import { useLab } from '../../context/LabContext';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sliders,
  Award,
  Zap,
} from 'lucide-react';

const CIRCUIT_LABELS: Record<string, { title: string; badge: string; color: string }> = {
  RC_HIGH_PASS: {
    title: 'RC Yüksek Geçiren Süzgeç (High-Pass Filter)',
    badge: 'Deney 1',
    color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  },
  RC_LOW_PASS: {
    title: 'RC Alçak Geçiren Süzgeç (Low-Pass Filter)',
    badge: 'Deney 2',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  RL_LOW_PASS: {
    title: 'RL Alçak Geçiren Süzgeç (Low-Pass Filter)',
    badge: 'Deney 3',
    color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
  RL_HIGH_PASS: {
    title: 'RL Yüksek Geçiren Süzgeç (High-Pass Filter)',
    badge: 'Deney 4',
    color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  },
};

export const Header: React.FC = () => {
  const {
    activeCircuit,
    setActiveCircuit,
    circuitValidation,
    generator,
    achievements,
    setWhyModalTopic,
    labSettings,
    setLabSettings,
    applyPresetCircuit,
    setMode,
  } = useLab();

  const [showSettingsDropdown, setShowSettingsDropdown] = React.useState(false);
  const circuitInfo = CIRCUIT_LABELS[activeCircuit];
  const unlockedCount = achievements.filter((a) => a.unlockedAt !== null).length;

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 select-none no-print">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Active Experiment Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-slate-950 font-black shadow-lg shadow-cyan-500/20">
            <Zap className="w-6 h-6 fill-current text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-lg tracking-wider text-slate-100">
                CIRCUIT<span className="text-cyan-400">LAB</span>
              </span>
              <span className="text-xs px-2 py-0.5 rounded font-mono-tech bg-slate-800 text-slate-400 border border-slate-700">
                v2.4 Pro Lab
              </span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <span>RL & RC Süzgeçleri 2D Elektronik Laboratuvarı</span>
            </div>
          </div>
        </div>

        {/* Experiment Switcher Dropdown */}
        <div className="flex items-center gap-2 bg-slate-950/70 p-1.5 rounded-lg border border-slate-800">
          <span className="text-xs text-slate-400 px-2 font-semibold">Aktif Deney:</span>
          <select
            value={activeCircuit}
            onChange={(e) => {
              const val = e.target.value as any;
              setActiveCircuit(val);
              applyPresetCircuit(val);
            }}
            className="bg-slate-900 text-slate-200 text-xs font-semibold rounded px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="RC_HIGH_PASS">Deney 1: RC Yüksek Geçiren (HPF)</option>
            <option value="RC_LOW_PASS">Deney 2: RC Alçak Geçiren (LPF)</option>
            <option value="RL_LOW_PASS">Deney 3: RL Alçak Geçiren (LPF)</option>
            <option value="RL_HIGH_PASS">Deney 4: RL Yüksek Geçiren (HPF)</option>
          </select>

          <span
            className={`text-xs px-2 py-1 rounded border font-mono-tech font-bold ${circuitInfo.color}`}
          >
            {circuitInfo.badge}
          </span>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-3">
          {/* Breadboard Status Pill */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              circuitValidation.isValid
                ? 'bg-emerald-950/50 text-emerald-300 border-emerald-700/60'
                : 'bg-rose-950/50 text-rose-300 border-rose-700/60'
            }`}
          >
            {circuitValidation.isValid ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-pulse" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            )}
            <span>
              {circuitValidation.isValid ? 'Devre Bağlantısı Doğru' : 'Bağlantı Eksik / Hatalı'}
            </span>
          </div>

          {/* Quick Stats: Signal Info */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono-tech">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Vin:</span>
            <span className="text-cyan-300 font-bold">
              {generator.outputOn ? `${generator.frequency} Hz @ ${generator.amplitudeVpp} Vpp` : 'KAPALI'}
            </span>
          </div>

          {/* "Neden?" Physics Explainer Button */}
          <button
            onClick={() => setWhyModalTopic('general')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition"
            title="Teorik fizik ve laboratuvar açıklamaları"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>Neden?</span>
          </button>

          {/* Realistic Lab Simulation Settings Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSettingsDropdown((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
              title="Gerçekçi laboratuvar tolerans ve parazit ayarları"
            >
              <Sliders className="w-4 h-4 text-slate-300" />
              <span>Ayarlar</span>
            </button>

            {showSettingsDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 z-50 text-xs space-y-3">
                <div className="font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>Simülasyon Hassasiyeti</span>
                  <span className="text-[10px] text-cyan-400 uppercase font-mono-tech">Fizik Motoru</span>
                </div>

                <label className="flex items-center justify-between cursor-pointer hover:text-slate-100">
                  <span className="text-slate-300">Eleman Toleransları (±%5 R, ±%10 C/L)</span>
                  <input
                    type="checkbox"
                    checked={labSettings.enableTolerance}
                    onChange={(e) =>
                      setLabSettings((s) => ({ ...s, enableTolerance: e.target.checked }))
                    }
                    className="accent-cyan-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer hover:text-slate-100">
                  <span className="text-slate-300">Bobin Seri İç Direnci (DCR ~18Ω)</span>
                  <input
                    type="checkbox"
                    checked={labSettings.enableInductorDCR}
                    onChange={(e) =>
                      setLabSettings((s) => ({ ...s, enableInductorDCR: e.target.checked }))
                    }
                    className="accent-cyan-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer hover:text-slate-100">
                  <span className="text-slate-300">Jeneratör 50Ω Çıkış Empedansı</span>
                  <input
                    type="checkbox"
                    checked={labSettings.enable50OhmOutput}
                    onChange={(e) =>
                      setLabSettings((s) => ({ ...s, enable50OhmOutput: e.target.checked }))
                    }
                    className="accent-cyan-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer hover:text-slate-100">
                  <span className="text-slate-300">Ölçüm Gürültüsü / Jitter</span>
                  <input
                    type="checkbox"
                    checked={labSettings.enableNoise}
                    onChange={(e) =>
                      setLabSettings((s) => ({ ...s, enableNoise: e.target.checked }))
                    }
                    className="accent-cyan-500 rounded cursor-pointer"
                  />
                </label>

                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  {labSettings.enableTolerance || labSettings.enableNoise
                    ? '⚠️ Gerçekçi mod açık (ideal teorik formülden küçük sapmalar oluşur).'
                    : '✅ İdeal mod devrede (teorik ve deneysel birebir eşleşir).'}
                </div>
              </div>
            )}
          </div>

          {/* Achievements Badge */}
          <button
            onClick={() => setMode('PROGRESS')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition"
          >
            <Award className="w-4 h-4 text-emerald-400" />
            <span>
              {unlockedCount}/{achievements.length} Başarı
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
