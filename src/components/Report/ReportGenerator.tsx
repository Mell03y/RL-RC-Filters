import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  FileSpreadsheet,
  Printer,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Download,
} from 'lucide-react';

export const ReportGenerator: React.FC = () => {
  const {
    activeCircuit,
    selectedResistorValue,
    selectedCapacitorValue,
    selectedInductorValue,
    theoreticalCutoffHz,
    experimentalCutoffHz,
    measurements,
    circuitValidation,
  } = useLab();

  // Student Info editable state
  const [studentName, setStudentName] = useState<string>('Melike Yılmaz');
  const [studentNumber, setStudentNumber] = useState<string>('2024-EE-1042');
  const [universityName, setUniversityName] = useState<string>(
    'Mühendislik Fakültesi • Elektrik ve Elektronik Mühendisliği Bölümü'
  );
  const [reportDate, setReportDate] = useState<string>(
    new Date().toLocaleDateString('tr-TR')
  );

  const [studentConclusion, setStudentConclusion] = useState<string>(
    'Yapılan deneyde teorik olarak hesaplanan kesim frekansı ile osiloskop üzerinden -3 dB seviyesinde ölçülen deneysel kesim frekansı yüksek bir hassasiyetle uyumlu çıkmıştır. Düşük frekanslarda filtre beklendiği gibi zayıflatma/geçirme davranışı göstermiş, yüzde hata payının düşük kalması eleman toleranslarının kabul edilebilir sınırlar içinde olduğunu kanıtlamıştır.'
  );

  const isRC = activeCircuit.startsWith('RC');
  const circuitTitleMap: Record<string, string> = {
    RC_HIGH_PASS: 'Deney 1: RC Yüksek Geçiren Süzgeç (High-Pass Filter)',
    RC_LOW_PASS: 'Deney 2: RC Alçak Geçiren Süzgeç (Low-Pass Filter)',
    RL_LOW_PASS: 'Deney 3: RL Alçak Geçiren Süzgeç (Low-Pass Filter)',
    RL_HIGH_PASS: 'Deney 4: RL Yüksek Geçiren Süzgeç (High-Pass Filter)',
  };

  const errorPercent =
    experimentalCutoffHz && theoreticalCutoffHz > 0
      ? (Math.abs(experimentalCutoffHz - theoreticalCutoffHz) / theoreticalCutoffHz) * 100
      : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 no-print">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
            <span>Resmi Üniversite Deney Raporu ve PDF Çıktı Merkezi</span>
          </h2>
          <p className="text-xs text-slate-400">
            Ölçüm tablosu, hesaplamalar ve devre bilgileri rapora otomatik yerleştirilmiştir.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 cursor-pointer transition"
          >
            <Printer className="w-4 h-4" />
            <span>Raporu Yazdır / PDF Kaydet</span>
          </button>
        </div>
      </div>

      {/* Editable Student Header info (Hidden in Print, displays nicely) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs no-print">
        <div>
          <label className="text-slate-400 block mb-1">Öğrenci Adı Soyadı:</label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-slate-100 focus:border-cyan-400"
          />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Öğrenci Numarası:</label>
          <input
            type="text"
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-slate-100 focus:border-cyan-400"
          />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Bölüm / Fakülte:</label>
          <input
            type="text"
            value={universityName}
            onChange={(e) => setUniversityName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-slate-100 focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Academic Paper Sheet Document View (Styled like official white lab sheet for print) */}
      <div className="bg-white text-slate-950 p-8 sm:p-12 rounded-xl shadow-2xl print-page border border-slate-300 max-w-4xl mx-auto w-full font-serif leading-relaxed text-sm">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6 text-center">
          <div className="text-xs font-sans uppercase tracking-widest text-slate-600 font-bold">
            {universityName}
          </div>
          <div className="text-sm font-sans font-bold text-slate-800 mt-0.5">
            ELEKTRİK VE ELEKTRONİK LABORATUVARI I
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-sans text-slate-950 mt-2">
            DENEY SONUÇ VE DEĞERLENDİRME RAPORU
          </h1>
          <div className="text-xs font-sans text-slate-600 mt-1 font-semibold">
            {circuitTitleMap[activeCircuit]}
          </div>

          {/* Student Meta Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-300 text-xs font-sans text-left">
            <div>
              <span className="text-slate-500 font-bold block">Öğrenci:</span>
              <span className="font-semibold">{studentName}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Numara:</span>
              <span className="font-semibold">{studentNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Tarih:</span>
              <span className="font-semibold">{reportDate}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Laboratuvar Durumu:</span>
              <span className="font-bold text-emerald-700">
                {circuitValidation.isValid ? 'Doğrulandı' : 'Eksik Bağlantı'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Objective */}
        <div className="mb-5">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            1. Deneyin Amacı ve Kapsamı
          </h3>
          <p className="text-xs text-slate-800 text-justify">
            Bu deneyde, {circuitTitleMap[activeCircuit]} devresinin frekansa bağlı genlik ve faz
            cevabının osiloskop ve fonksiyon jeneratörü kullanılarak deneysel olarak incelenmesi,
            kesim frekansının (-3 dB yarı güç seviyesi) belirlenmesi ve teorik hesaplamalarla
            karşılaştırılarak yüzde hata payının değerlendirilmesi amaçlanmıştır.
          </p>
        </div>

        {/* Section 2: Equipment & Components */}
        <div className="mb-5">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            2. Kullanılan Cihazlar ve Devre Elemanları
          </h3>
          <ul className="text-xs text-slate-800 list-disc list-inside space-y-0.5">
            <li>
              <strong>Direnç (R):</strong> {selectedResistorValue} Ω (Tolerans ±%5)
            </li>
            {isRC ? (
              <li>
                <strong>Kondansatör (C):</strong> {(selectedCapacitorValue * 1e9).toFixed(0)} nF
              </li>
            ) : (
              <li>
                <strong>Bobin (L):</strong> {(selectedInductorValue * 1e3).toFixed(0)} mH (İç seri direnç ~18 Ω)
              </li>
            )}
            <li>
              <strong>Sinyal Jeneratörü:</strong> Rigol FG-2000 Pro (5.0 Vpp Sinüs, 10 Hz - 100 kHz)
            </li>
            <li>
              <strong>İki Kanallı Osiloskop:</strong> Tektronix DSO-4000 (CH1 Giriş, CH2 Çıkış)
            </li>
            <li>
              <strong>Laboratuvar Breadboard & Jumper Kabloları</strong>
            </li>
          </ul>
        </div>

        {/* Section 3: Theoretical Formulas */}
        <div className="mb-5">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            3. Matematiksel Bağıntılar ve Teorik Kesim Frekansı
          </h3>
          <div className="bg-slate-100 p-3 rounded border border-slate-300 text-xs font-mono space-y-1">
            <div>• Gerilim Kazancı: Av = Vo / Vi</div>
            <div>• Desibel Kazancı: A(dB) = 20 · log₁₀(|Av|)</div>
            {isRC ? (
              <div>
                • RC Kesim Frekansı: fc = 1 / (2π · R · C) = 1 / (2 · π · {selectedResistorValue} · {selectedCapacitorValue})
              </div>
            ) : (
              <div>
                • RL Kesim Frekansı: fc = R / (2π · L) = {selectedResistorValue} / (2 · π · {selectedInductorValue})
              </div>
            )}
            <div className="font-bold text-slate-950 pt-1 border-t border-slate-300">
              ➜ Teorik Kesim Frekansı: f_teorik = {theoreticalCutoffHz.toFixed(2)} Hz
            </div>
          </div>
        </div>

        {/* Section 4: Measurements Table */}
        <div className="mb-5">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            4. Laboratuvar Ölçüm Tablosu ({measurements.length} Veri Noktası)
          </h3>
          <table className="w-full text-left text-[11px] font-sans border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold">
                <th className="border border-slate-300 p-1.5 text-center">No</th>
                <th className="border border-slate-300 p-1.5">Frekans (Hz)</th>
                <th className="border border-slate-300 p-1.5">Vi (Vpp)</th>
                <th className="border border-slate-300 p-1.5">Vo (Vpp)</th>
                <th className="border border-slate-300 p-1.5">Kazanç Av</th>
                <th className="border border-slate-300 p-1.5">Kazanç (dB)</th>
                <th className="border border-slate-300 p-1.5">Faz Δφ (°)</th>
                <th className="border border-slate-300 p-1.5">Teorik (dB)</th>
              </tr>
            </thead>
            <tbody>
              {measurements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-3 text-center text-slate-500 italic">
                    Henüz ölçüm tablosu kaydedilmedi. Lütfen "Grafik ve Veri Analizi" modundan
                    frekans taraması yapın.
                  </td>
                </tr>
              ) : (
                measurements.slice(0, 12).map((m, idx) => (
                  <tr key={m.id} className={idx % 2 === 1 ? 'bg-slate-50' : ''}>
                    <td className="border border-slate-300 p-1 text-center font-bold">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-300 p-1 font-mono">{m.frequency}</td>
                    <td className="border border-slate-300 p-1 font-mono">{m.vi.toFixed(2)}</td>
                    <td className="border border-slate-300 p-1 font-mono">{m.vo.toFixed(3)}</td>
                    <td className="border border-slate-300 p-1 font-mono">{m.gainAv.toFixed(4)}</td>
                    <td className="border border-slate-300 p-1 font-mono font-bold">
                      {m.gainDb.toFixed(2)}
                    </td>
                    <td className="border border-slate-300 p-1 font-mono">
                      {m.phaseDeg.toFixed(1)}°
                    </td>
                    <td className="border border-slate-300 p-1 font-mono">
                      {m.theoreticalGainDb.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 5: Cutoff Comparison & Error */}
        <div className="mb-5">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            5. Kesim Frekansı Tespiti ve Yüzde Hata Hesabı
          </h3>
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-300 text-xs font-sans">
            <div>
              <span className="text-slate-500 font-bold block">Teorik Kesim:</span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {theoreticalCutoffHz.toFixed(1)} Hz
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Deneysel Kesim (-3 dB):</span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {experimentalCutoffHz ? `${experimentalCutoffHz.toFixed(1)} Hz` : 'Tespit Edilmedi'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Yüzde Hata Payı:</span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {errorPercent !== null ? `%${errorPercent.toFixed(2)}` : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 6: Student Conclusion & Signatures */}
        <div className="mb-4">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
            6. Sonuç ve Öğrenci Değerlendirmesi
          </h3>
          <div className="no-print mb-2">
            <span className="text-[11px] text-slate-500 font-sans block mb-1">
              Rapor sonucunuzu aşağıda düzenleyebilirsiniz:
            </span>
            <textarea
              rows={4}
              value={studentConclusion}
              onChange={(e) => setStudentConclusion(e.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded p-2 text-xs font-sans text-slate-900 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <p className="text-xs text-slate-800 text-justify leading-relaxed font-sans bg-slate-50 p-3 rounded border border-slate-200">
            {studentConclusion}
          </p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-8 mt-6 border-t border-slate-300 text-xs font-sans">
          <div className="text-center">
            <div className="border-t border-slate-400 pt-1 inline-block w-48">
              <strong>Öğrenci İmzası</strong>
              <div className="text-[10px] text-slate-500 mt-1">{studentName}</div>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-slate-400 pt-1 inline-block w-48">
              <strong>Laboratuvar Sorumlusu İmzası / Not</strong>
              <div className="text-[10px] text-slate-500 mt-1">Onaylandı: [ &nbsp; / 100 ]</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
