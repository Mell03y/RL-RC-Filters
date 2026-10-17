import React from 'react';
import { useLab } from '../../context/LabContext';
import { WaveformType } from '../../types/electronics';
import {
  Radio,
  Power,
  Play,
  RotateCw,
  Plus,
  Zap,
} from 'lucide-react';

export const FunctionGenerator: React.FC = () => {
  const {
    generator,
    setGenerator,
    addCurrentMeasurement,
    runAutoFrequencySweep,
    isSweeping,
    theoreticalCutoffHz,
  } = useLab();

  const handleWaveformChange = (w: WaveformType) => {
    setGenerator((prev) => ({ ...prev, waveform: w }));
  };

  const setPresetFreq = (freq: number) => {
    setGenerator((prev) => ({ ...prev, frequency: Math.round(freq) }));
  };

  const handleMultiplier = (factor: number) => {
    setGenerator((prev) => {
      const next = Math.max(1, Math.min(100000, Math.round(prev.frequency * factor)));
      return { ...prev, frequency: next };
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Device Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse shadow-sm shadow-cyan-400" />
          <h3 className="font-display font-bold text-slate-100 text-sm tracking-wide">
            RIGOL FG-2000 PRO • FONKSİYON SİNYAL JENERATÖRÜ
          </h3>
        </div>

        {/* Output Power Push Button */}
        <button
          onClick={() => setGenerator((prev) => ({ ...prev, outputOn: !prev.outputOn }))}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
            generator.outputOn
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{generator.outputOn ? 'ÇIKIŞ AKTİF (ON)' : 'ÇIKIŞ KAPALI (OFF)'}</span>
        </button>
      </div>

      {/* Main Digital LCD Display Panel */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Frequency Readout */}
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-mono-tech uppercase">Frekans (Hz)</span>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-black text-2xl text-cyan-400 glow-cyan tracking-wider">
              {generator.frequency.toLocaleString('tr-TR')}
            </span>
            <span className="text-xs font-mono-tech text-cyan-200">
              {generator.frequency >= 1000 ? `${(generator.frequency / 1000).toFixed(2)} kHz` : 'Hz'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono-tech mt-1">
            Periyot T: {((1 / generator.frequency) * 1000).toFixed(3)} ms
          </span>
        </div>

        {/* Amplitude Readout */}
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-mono-tech uppercase">
            Genlik ({generator.amplitudeType})
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-black text-2xl text-amber-400 glow-amber tracking-wider">
              {generator.amplitudeVpp.toFixed(2)}
            </span>
            <span className="text-xs font-mono-tech text-amber-200">V</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono-tech mt-1">
            Vpeak: {(generator.amplitudeVpp / 2).toFixed(2)}V • Vrms:{' '}
            {(generator.amplitudeVpp / (2 * Math.SQRT2)).toFixed(2)}V
          </span>
        </div>

        {/* Waveform & Offset */}
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-mono-tech uppercase">Dalga Biçimi & DC</span>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-lg text-emerald-400 tracking-wide uppercase">
              {generator.waveform === 'sine'
                ? 'Sinüzoidal'
                : generator.waveform === 'square'
                ? 'Kare Dalga'
                : 'Üçgen Dalga'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono-tech mt-1">
            DC Offset: {generator.dcOffset.toFixed(2)} V • 50Ω Mod: {generator.output50Ohm ? 'AÇIK' : 'KAPALI'}
          </span>
        </div>
      </div>

      {/* Control Dials & Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Frequency Control */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-300">Frekans Ayarı:</label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                max="100000"
                value={generator.frequency}
                onChange={(e) =>
                  setGenerator((prev) => ({
                    ...prev,
                    frequency: Math.max(1, Math.min(100000, Number(e.target.value) || 1)),
                  }))
                }
                className="w-20 px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-right font-mono-tech text-cyan-400 font-bold focus:border-cyan-400"
              />
              <span className="text-slate-400 font-mono-tech">Hz</span>
            </div>
          </div>

          <input
            type="range"
            min="10"
            max="50000"
            step="10"
            value={generator.frequency}
            onChange={(e) =>
              setGenerator((prev) => ({ ...prev, frequency: Number(e.target.value) }))
            }
            className="accent-cyan-500 w-full cursor-pointer"
          />

          {/* Multiplier buttons */}
          <div className="flex items-center gap-1.5 pt-1">
            <span className="text-slate-400 text-[10px]">Çarpan:</span>
            <button
              onClick={() => handleMultiplier(0.5)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
            >
              /2
            </button>
            <button
              onClick={() => handleMultiplier(2)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
            >
              x2
            </button>
            <button
              onClick={() => handleMultiplier(0.1)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
            >
              x0.1
            </button>
            <button
              onClick={() => handleMultiplier(10)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
            >
              x10
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-800/80">
            <span className="text-slate-400 text-[10px]">Ön Ayarlar:</span>
            {[100, 500, 1000, 2000, 5000, 10000].map((f) => (
              <button
                key={f}
                onClick={() => setPresetFreq(f)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono-tech cursor-pointer transition ${
                  generator.frequency === f
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {f >= 1000 ? `${f / 1000}k` : f}
              </button>
            ))}

            {/* Theoretical Cutoff frequency fast button */}
            <button
              onClick={() => setPresetFreq(theoreticalCutoffHz)}
              className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 cursor-pointer ml-auto font-bold"
              title="Hesaplanan teorik kesim frekansına ayarlar"
            >
              fc: {Math.round(theoreticalCutoffHz)} Hz (-3dB)
            </button>
          </div>
        </div>

        {/* Amplitude & Waveform Controls */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-300">Genlik (Vpp):</label>
            <span className="font-mono-tech text-amber-400 font-bold">
              {generator.amplitudeVpp.toFixed(1)} Vpp
            </span>
          </div>

          <input
            type="range"
            min="0.2"
            max="15.0"
            step="0.1"
            value={generator.amplitudeVpp}
            onChange={(e) =>
              setGenerator((prev) => ({ ...prev, amplitudeVpp: Number(e.target.value) }))
            }
            className="accent-amber-500 w-full cursor-pointer"
          />

          {/* Waveform Selector */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
            <span className="text-slate-400 text-[10px]">Dalga Şekli:</span>
            <div className="flex items-center gap-1">
              {(['sine', 'square', 'triangle'] as WaveformType[]).map((w) => (
                <button
                  key={w}
                  onClick={() => handleWaveformChange(w)}
                  className={`px-2.5 py-1 rounded text-xs capitalize cursor-pointer transition ${
                    generator.waveform === w
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {w === 'sine' ? 'Sinüs' : w === 'square' ? 'Kare' : 'Üçgen'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick measurement triggers */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <button
              onClick={() => addCurrentMeasurement()}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 font-semibold cursor-pointer transition"
              title="Şu anki frekans ve çıkış değerini ölçüm tablosuna kaydeder"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tabloya Kaydet</span>
            </button>

            <button
              onClick={() => runAutoFrequencySweep()}
              disabled={isSweeping}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-bold cursor-pointer transition ${
                isSweeping
                  ? 'bg-cyan-600 text-white animate-pulse'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
              }`}
              title="10 Hz ile 100 kHz arasında 13 frekans noktasını otomatik tarar ve tabloyu doldurur"
            >
              {isSweeping ? (
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{isSweeping ? 'Taranıyor...' : 'Frekans Taraması'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
