import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import { Gauge, Zap, Activity } from 'lucide-react';

type DMMMode = 'VAC' | 'VDC' | 'FREQ' | 'RES' | 'CONT';

export const Multimeter: React.FC = () => {
  const { generator, currentResponse, selectedResistorValue, circuitValidation } = useLab();
  const [dmmMode, setDmmMode] = useState<DMMMode>('VAC');

  const getDmmReadout = (): { val: string; unit: string; desc: string } => {
    if (!circuitValidation.isValid) {
      return { val: '0.000', unit: 'V', desc: 'Devre Tamamlanmadı' };
    }

    switch (dmmMode) {
      case 'VAC': {
        const vrms = currentResponse.voutVpp / (2 * Math.SQRT2);
        return { val: vrms.toFixed(3), unit: 'V~ AC RMS', desc: 'Çıkış Gerilimi RMS' };
      }
      case 'VDC': {
        return { val: generator.dcOffset.toFixed(3), unit: 'V DC', desc: 'DC Ofset Seviyesi' };
      }
      case 'FREQ': {
        return {
          val: generator.frequency.toLocaleString('tr-TR'),
          unit: 'Hz',
          desc: 'Sinyal Frekansı',
        };
      }
      case 'RES': {
        return {
          val: (selectedResistorValue >= 1000
            ? (selectedResistorValue / 1000).toFixed(2)
            : selectedResistorValue.toString()),
          unit: selectedResistorValue >= 1000 ? 'kΩ' : 'Ω',
          desc: 'Eşdeğer Direnç',
        };
      }
      case 'CONT': {
        return { val: 'BEEP', unit: 'Bip!', desc: 'Süreklilik / İletim Testi' };
      }
    }
  };

  const readout = getDmmReadout();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
      {/* Title */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-amber-400" />
          <h3 className="font-display font-bold text-slate-100 text-sm tracking-wide">
            FLUKE 87-V • TRUE RMS DİJİTAL MULTİMETRE
          </h3>
        </div>
        <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-800 text-slate-300">
          CAT IV 600V
        </span>
      </div>

      {/* Main LCD Screen */}
      <div className="bg-[#a3b899] p-4 rounded-xl border-4 border-slate-700 shadow-inner flex flex-col items-end justify-between min-h-[90px]">
        <div className="w-full flex items-center justify-between text-slate-800 text-[10px] font-mono-tech font-bold">
          <span>AUTO RANGE</span>
          <span>{readout.desc}</span>
        </div>

        <div className="flex items-baseline gap-2 font-mono-tech">
          <span className="text-3xl font-black text-slate-950 tracking-wider">
            {readout.val}
          </span>
          <span className="text-sm font-bold text-slate-800">{readout.unit}</span>
        </div>
      </div>

      {/* Rotary Selector Dial Buttons */}
      <div className="grid grid-cols-5 gap-1.5 pt-1 text-xs">
        {[
          { mode: 'VAC' as DMMMode, label: 'V~ (AC)' },
          { mode: 'VDC' as DMMMode, label: 'V⎓ (DC)' },
          { mode: 'FREQ' as DMMMode, label: 'Hz' },
          { mode: 'RES' as DMMMode, label: 'Ω Direnç' },
          { mode: 'CONT' as DMMMode, label: '🔊 Kısa Devre' },
        ].map((item) => (
          <button
            key={item.mode}
            onClick={() => setDmmMode(item.mode)}
            className={`py-2 px-1 rounded-lg font-mono-tech font-bold text-[11px] transition cursor-pointer text-center ${
              dmmMode === item.mode
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};
