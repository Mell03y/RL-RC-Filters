import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  Calculator,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const CalculationPanel: React.FC = () => {
  const {
    activeCircuit,
    selectedResistorValue,
    selectedCapacitorValue,
    selectedInductorValue,
    theoreticalCutoffHz,
    experimentalCutoffHz,
    generator,
    currentResponse,
    setWhyModalTopic,
    unlockAchievement,
  } = useLab();

  // Interactive Test Calculator States
  const [testVi, setTestVi] = useState<number>(5.0);
  const [testVo, setTestVo] = useState<number>(3.5355);
  const [testR, setTestR] = useState<number>(1000);
  const [testC_nF, setTestC_nF] = useState<number>(100);
  const [testL_mH, setTestL_mH] = useState<number>(100);

  // Calculations for test numbers
  const testAv = testVo / testVi;
  const testDb = 20 * Math.log10(Math.max(0.00001, testAv));
  const testPowerRatio = Math.pow(testAv, 2);

  const testRCFc = 1 / (2 * Math.PI * testR * (testC_nF * 1e-9));
  const testRLFc = testR / (2 * Math.PI * (testL_mH * 1e-3));

  // Current Live Circuit Percent Error
  const currentErrorPercent =
    experimentalCutoffHz && theoreticalCutoffHz > 0
      ? (Math.abs(experimentalCutoffHz - theoreticalCutoffHz) / theoreticalCutoffHz) * 100
      : null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-400" />
            <span>Kazanç, Desibel ve Kesim Frekansı Hesaplama Merkezi</span>
          </h2>
          <p className="text-xs text-slate-400">
            Laboratuvar deney föyündeki formüller, ara işlemler, birim dönüşümleri ve hata hesapları.
          </p>
        </div>

        <button
          onClick={() => setWhyModalTopic('decibel_math')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span>Formül İspatları</span>
        </button>
      </div>

      {/* Grid: Live Circuit Calculations on Left, Interactive Step-by-Step Solver on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Active Circuit Live Mathematical Breakdown */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs font-mono-tech">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 uppercase tracking-wide">
              Mevcut Laboratuvar Devresi Çözümü
            </span>
            <span className="text-cyan-400 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
              {activeCircuit}
            </span>
          </div>

          {/* Step 1: Theoretical Cutoff Frequency */}
          <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <span>1. Teorik Kesim Frekansı (fc):</span>
            </div>
            <div className="text-slate-300">
              Formül:{' '}
              {activeCircuit.startsWith('RC') ? (
                <span className="text-cyan-300 font-bold">fc = 1 / (2π · R · C)</span>
              ) : (
                <span className="text-cyan-300 font-bold">fc = R / (2π · L)</span>
              )}
            </div>
            <div className="text-slate-400 text-[11px]">
              {activeCircuit.startsWith('RC') ? (
                <>
                  Değerler: R = {selectedResistorValue} Ω, C ={' '}
                  {(selectedCapacitorValue * 1e9).toFixed(0)} nF ({selectedCapacitorValue} F)
                  <br />
                  Ara İşlem: fc = 1 / (2 · 3.14159 · {selectedResistorValue} · {selectedCapacitorValue})
                </>
              ) : (
                <>
                  Değerler: R = {selectedResistorValue} Ω, L ={' '}
                  {(selectedInductorValue * 1e3).toFixed(0)} mH ({selectedInductorValue} H)
                  <br />
                  Ara İşlem: fc = {selectedResistorValue} / (2 · 3.14159 · {selectedInductorValue})
                </>
              )}
            </div>
            <div className="text-emerald-400 font-bold text-sm bg-slate-950 px-2.5 py-1 rounded border border-emerald-900/60">
              Sonuç: f_teorik = {theoreticalCutoffHz.toFixed(2)} Hz
            </div>
          </div>

          {/* Step 2: Live Voltage & dB Gain */}
          <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="font-bold text-cyan-400 flex items-center gap-1.5">
              <span>2. Gerilim ve Desibel Kazancı (f = {generator.frequency} Hz):</span>
            </div>
            <div className="text-slate-300">
              Gerilim Kazancı: Av = Vo / Vi = {currentResponse.voutVpp.toFixed(3)} / {generator.amplitudeVpp.toFixed(2)} ={' '}
              <strong className="text-amber-300">{currentResponse.gainAv.toFixed(4)}</strong>
            </div>
            <div className="text-slate-400 text-[11px]">
              Desibel Hesabı: A(dB) = 20 · log₁₀(|Av|)
              <br />
              Ara İşlem: A(dB) = 20 · log₁₀({currentResponse.gainAv.toFixed(4)})
            </div>
            <div className="text-rose-300 font-bold text-sm bg-slate-950 px-2.5 py-1 rounded border border-rose-900/60">
              Sonuç: A(dB) = {currentResponse.gainDb.toFixed(2)} dB
            </div>
          </div>

          {/* Step 3: Experimental vs Theoretical Percent Error */}
          <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="font-bold text-purple-400 flex items-center gap-1.5">
              <span>3. Kesim Frekansı Yüzde Hata Hesabı:</span>
            </div>
            <div className="text-slate-300">
              Formül:{' '}
              <span className="text-cyan-300 font-bold">
                % Hata = (|f_deneysel - f_teorik| / f_teorik) · 100
              </span>
            </div>
            {experimentalCutoffHz !== null && currentErrorPercent !== null ? (
              <>
                <div className="text-slate-400 text-[11px]">
                  Değerler: f_deneysel = {experimentalCutoffHz.toFixed(1)} Hz, f_teorik ={' '}
                  {theoreticalCutoffHz.toFixed(1)} Hz
                  <br />
                  İşlem: (|{experimentalCutoffHz.toFixed(1)} - {theoreticalCutoffHz.toFixed(1)}| /{' '}
                  {theoreticalCutoffHz.toFixed(1)}) · 100
                </div>
                <div
                  className={`font-bold text-sm px-2.5 py-1 rounded border ${
                    currentErrorPercent < 5
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}
                >
                  Sonuç: % Hata = %{currentErrorPercent.toFixed(2)}
                  {currentErrorPercent < 5 && ' (Mükemmel Hassasiyet!)'}
                </div>
              </>
            ) : (
              <div className="text-slate-500 italic">
                Deneysel kesim frekansı bulunamadı. Lütfen "Grafik ve Veri Analizi" sekmesinden
                tarama yapın.
              </div>
            )}
          </div>
        </div>

        {/* Step-by-Step Interactive Formula Calculator */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Etkileşimli Formül Çözücü & Adım Adım İspat</span>
            </span>
          </div>

          {/* Calculator Section A: Gain & Decibel */}
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex flex-col gap-3">
            <span className="font-bold text-amber-300">
              A) Gerilim ve Desibel Kazancı Simülatörü:
            </span>

            <div className="grid grid-cols-2 gap-3 font-mono-tech">
              <div>
                <label className="text-slate-400 block mb-1">Giriş Gerilimi Vi (V):</label>
                <input
                  type="number"
                  step="0.1"
                  value={testVi}
                  onChange={(e) => setTestVi(Number(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-cyan-300 font-bold focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Çıkış Gerilimi Vo (V):</label>
                <input
                  type="number"
                  step="0.001"
                  value={testVo}
                  onChange={(e) => setTestVo(Number(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-amber-300 font-bold focus:border-amber-400"
                />
              </div>
            </div>

            {/* Step-by-step resolution */}
            <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono-tech text-[11px] space-y-1">
              <div>• Av = Vo / Vi = {testVo} / {testVi} = <strong>{testAv.toFixed(4)}</strong></div>
              <div>• Güç Oranı Pout/Pin = (Av)² = ({testAv.toFixed(4)})² = <strong>{testPowerRatio.toFixed(4)}</strong></div>
              <div>• A(dB) = 20 · log₁₀({testAv.toFixed(4)}) = <strong className="text-rose-400">{testDb.toFixed(2)} dB</strong></div>
              {Math.abs(testDb - -3.01) < 0.2 && (
                <div className="text-emerald-400 font-bold mt-1">
                  ⭐ Tebrikler: Bu oran yaklaşık 0.7071 olup tam olarak -3 dB yarı güç noktasıdır!
                </div>
              )}
            </div>
          </div>

          {/* Calculator Section B: Cutoff Frequency Solver */}
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex flex-col gap-3">
            <span className="font-bold text-cyan-300">
              B) Kesim Frekansı (fc) Çözücü:
            </span>

            <div className="grid grid-cols-3 gap-2 font-mono-tech">
              <div>
                <label className="text-slate-400 block mb-1">Direnç R (Ω):</label>
                <input
                  type="number"
                  value={testR}
                  onChange={(e) => setTestR(Number(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-slate-200 focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Kondansatör C (nF):</label>
                <input
                  type="number"
                  value={testC_nF}
                  onChange={(e) => setTestC_nF(Number(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-slate-200 focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Bobin L (mH):</label>
                <input
                  type="number"
                  value={testL_mH}
                  onChange={(e) => setTestL_mH(Number(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-slate-200 focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono-tech text-[11px] space-y-1.5">
              <div className="flex justify-between">
                <span>RC Devresi Kesim Frekansı:</span>
                <span className="text-cyan-400 font-bold">{testRCFc.toFixed(2)} Hz</span>
              </div>
              <div className="flex justify-between">
                <span>RL Devresi Kesim Frekansı:</span>
                <span className="text-emerald-400 font-bold">{testRLFc.toFixed(2)} Hz</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
