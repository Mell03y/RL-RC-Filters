import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import { MeasurementRecord } from '../../types/electronics';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Download,
  RotateCw,
  Zap,
} from 'lucide-react';

export const DataTable: React.FC = () => {
  const {
    measurements,
    addCurrentMeasurement,
    addMeasurementRecord,
    removeMeasurement,
    clearMeasurements,
    runAutoFrequencySweep,
    isSweeping,
    generator,
    currentResponse,
  } = useLab();

  const [showManualModal, setShowManualModal] = useState<boolean>(false);
  const [manualFreq, setManualFreq] = useState<number>(1000);
  const [manualVi, setManualVi] = useState<number>(5.0);
  const [manualVo, setManualVo] = useState<number>(3.535);
  const [manualPhase, setManualPhase] = useState<number>(-45);
  const [manualNote, setManualNote] = useState<string>('Manuel Ölçüm');

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    const av = manualVo / manualVi;
    const db = 20 * Math.log10(Math.max(0.0001, av));
    const periodMs = (1 / manualFreq) * 1000;
    const timeShiftMs = (manualPhase / 360) * periodMs;

    const record: MeasurementRecord = {
      id: `manual_${Date.now()}`,
      frequency: manualFreq,
      logFreq: Math.log10(manualFreq),
      vi: manualVi,
      vo: manualVo,
      gainAv: av,
      gainDb: db,
      phaseDeg: manualPhase,
      timeShiftMs,
      theoreticalGainDb: db,
      theoreticalPhaseDeg: manualPhase,
      notes: manualNote,
      timestamp: new Date().toLocaleTimeString('tr-TR'),
    };

    addMeasurementRecord(record);
    setShowManualModal(false);
  };

  const handleExportCSV = () => {
    if (measurements.length === 0) return;
    const headers = [
      'No',
      'Frekans (Hz)',
      'log10(f)',
      'Vi (Vpp)',
      'Vo (Vpp)',
      'Kazanc Av (Vo/Vi)',
      'Kazanc A(dB)',
      'Faz Farki (deg)',
      'Gecikme dt (ms)',
      'Teorik A(dB)',
      'Notlar',
      'Zaman',
    ];

    const rows = measurements.map((m, idx) => [
      idx + 1,
      m.frequency,
      m.logFreq.toFixed(3),
      m.vi.toFixed(3),
      m.vo.toFixed(3),
      m.gainAv.toFixed(4),
      m.gainDb.toFixed(2),
      m.phaseDeg.toFixed(1),
      m.timeShiftMs.toFixed(3),
      m.theoreticalGainDb.toFixed(2),
      `"${m.notes || ''}"`,
      m.timestamp,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `circuit_lab_veriler_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Table Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <span>Frekans Taraması ve Laboratuvar Ölçüm Tablosu</span>
          </h2>
          <p className="text-xs text-slate-400">
            Farklı frekanslardaki giriş ve çıkış gerilimleri, kazanç (Av), desibel A(dB) ve faz ölçümleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Add Current Scope Reading */}
          <button
            onClick={() => addCurrentMeasurement()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-sm cursor-pointer"
            title="Şu anki frekans ve osiloskop ölçümünü tabloya satır olarak ekler"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Osiloskoptan Ekle</span>
          </button>

          {/* Auto Frequency Sweep */}
          <button
            onClick={() => runAutoFrequencySweep()}
            disabled={isSweeping}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-sm cursor-pointer"
            title="10 Hz ile 100 kHz arasında 13 frekans noktasını otomatik tarayıp tabloyu doldurur"
          >
            {isSweeping ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isSweeping ? 'Taranıyor...' : '13 Nokta Otomatik Tarama'}</span>
          </button>

          {/* Manual Entry Modal Trigger */}
          <button
            onClick={() => setShowManualModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <span>Elle Veri Gir</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            disabled={measurements.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV İndir</span>
          </button>

          {/* Clear Table */}
          <button
            onClick={clearMeasurements}
            disabled={measurements.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-50 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Temizle</span>
          </button>
        </div>
      </div>

      {/* Table Data Viewport */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
        <table className="w-full text-left text-xs font-mono-tech border-collapse">
          <thead>
            <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
              <th className="py-2.5 px-3 font-semibold text-center w-12">#</th>
              <th className="py-2.5 px-3 font-semibold text-cyan-400">Frekans (f)</th>
              <th className="py-2.5 px-3 font-semibold text-slate-400">log₁₀(f)</th>
              <th className="py-2.5 px-3 font-semibold text-emerald-400">Vi (Vpp)</th>
              <th className="py-2.5 px-3 font-semibold text-amber-400">Vo (Vpp)</th>
              <th className="py-2.5 px-3 font-semibold text-slate-200">Av (Vo/Vi)</th>
              <th className="py-2.5 px-3 font-semibold text-rose-400">A (dB)</th>
              <th className="py-2.5 px-3 font-semibold text-slate-300">Δφ (Faz)</th>
              <th className="py-2.5 px-3 font-semibold text-slate-400">Δt (ms)</th>
              <th className="py-2.5 px-3 font-semibold text-cyan-300">Teorik A(dB)</th>
              <th className="py-2.5 px-3 font-semibold text-slate-400">Notlar</th>
              <th className="py-2.5 px-3 font-semibold text-center w-12">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {measurements.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-8 text-center text-slate-500">
                  Henüz kaydedilmiş ölçüm verisi yok. <br />
                  Yukarıdaki <strong>"Osiloskoptan Ekle"</strong> veya{' '}
                  <strong>"13 Nokta Otomatik Tarama"</strong> butonuna basarak ölçüm tablosunu
                  oluşturun.
                </td>
              </tr>
            ) : (
              measurements.map((m, idx) => {
                const isCutoffPoint = m.gainDb >= -3.5 && m.gainDb <= -2.5;
                return (
                  <tr
                    key={m.id}
                    className={`hover:bg-slate-900/60 transition ${
                      isCutoffPoint ? 'bg-rose-950/20' : ''
                    }`}
                  >
                    <td className="py-2 px-3 text-center text-slate-500 font-bold">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 text-cyan-300 font-bold">
                      {m.frequency >= 1000 ? `${(m.frequency / 1000).toFixed(2)} kHz` : `${m.frequency} Hz`}
                    </td>
                    <td className="py-2 px-3 text-slate-400">{m.logFreq.toFixed(3)}</td>
                    <td className="py-2 px-3 text-emerald-400">{m.vi.toFixed(2)} V</td>
                    <td className="py-2 px-3 text-amber-400">{m.vo.toFixed(3)} V</td>
                    <td className="py-2 px-3 text-slate-200">{m.gainAv.toFixed(4)}</td>
                    <td
                      className={`py-2 px-3 font-bold ${
                        isCutoffPoint ? 'text-rose-400 glow-amber' : 'text-slate-100'
                      }`}
                    >
                      {m.gainDb.toFixed(2)} dB {isCutoffPoint ? '⭐ (-3dB)' : ''}
                    </td>
                    <td className="py-2 px-3 text-slate-300">{m.phaseDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3 text-slate-400">
                      {Math.abs(m.timeShiftMs).toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-cyan-400">
                      {m.theoreticalGainDb.toFixed(2)} dB
                    </td>
                    <td className="py-2 px-3 text-slate-400 text-[11px] truncate max-w-[140px]">
                      {m.notes || '-'}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={() => removeMeasurement(m.id)}
                        className="text-slate-500 hover:text-rose-400 transition cursor-pointer"
                        title="Bu satırı sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Data Entry Modal */}
      {showManualModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              <span>Manuel Laboratuvar Ölçümü Ekle</span>
            </h3>

            <form onSubmit={handleAddManual} className="space-y-3 text-xs font-mono-tech">
              <div>
                <label className="text-slate-300 block mb-1">Frekans (Hz):</label>
                <input
                  type="number"
                  min="1"
                  max="500000"
                  value={manualFreq}
                  onChange={(e) => setManualFreq(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Vi Giriş (Vpp):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={manualVi}
                    onChange={(e) => setManualVi(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Vo Çıkış (Vpp):</label>
                  <input
                    type="number"
                    step="0.001"
                    value={manualVo}
                    onChange={(e) => setManualVo(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Faz Açısı Δφ (Derece):</label>
                <input
                  type="number"
                  step="0.1"
                  value={manualPhase}
                  onChange={(e) => setManualPhase(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Ölçüm Notu:</label>
                <input
                  type="text"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-400"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer"
                >
                  Tabloya Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
