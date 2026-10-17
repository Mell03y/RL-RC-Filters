import React, { useState } from 'react';
import { BreadboardView } from './Breadboard/BreadboardView';
import { FunctionGenerator } from './Instruments/FunctionGenerator';
import { Oscilloscope } from './Instruments/Oscilloscope';
import { Multimeter } from './Instruments/Multimeter';
import { DataTable } from './Analysis/DataTable';
import { BodePlot } from './Analysis/BodePlot';
import {
  Tv,
  Radio,
  Gauge,
  LineChart,
  FileSpreadsheet,
} from 'lucide-react';

export const LaboratoryScene: React.FC = () => {
  const [activeBottomTab, setActiveBottomTab] = useState<'SCOPE_GEN' | 'MULTIMETER' | 'BODE' | 'TABLE'>('SCOPE_GEN');

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Main Breadboard Workbench */}
      <BreadboardView />

      {/* 2. Instrument Workbench Section */}
      <div className="flex flex-col gap-4">
        {/* Navigation Selector for Lower Bench */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold px-2">Cihaz Masası:</span>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs gap-1">
              <button
                onClick={() => setActiveBottomTab('SCOPE_GEN')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                  activeBottomTab === 'SCOPE_GEN'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>Osiloskop & Jeneratör</span>
              </button>

              <button
                onClick={() => setActiveBottomTab('MULTIMETER')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                  activeBottomTab === 'MULTIMETER'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>Dijital Multimetre (DMM)</span>
              </button>

              <button
                onClick={() => setActiveBottomTab('BODE')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                  activeBottomTab === 'BODE'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LineChart className="w-3.5 h-3.5" />
                <span>Hızlı Bode Grafiği</span>
              </button>

              <button
                onClick={() => setActiveBottomTab('TABLE')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                  activeBottomTab === 'TABLE'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Ölçüm Tablosu</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Lower Bench View */}
        {activeBottomTab === 'SCOPE_GEN' && (
          <div className="flex flex-col gap-5">
            <FunctionGenerator />
            <Oscilloscope />
          </div>
        )}

        {activeBottomTab === 'MULTIMETER' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Multimeter />
            <div className="flex flex-col gap-4">
              <FunctionGenerator />
            </div>
          </div>
        )}

        {activeBottomTab === 'BODE' && (
          <div className="flex flex-col gap-5">
            <BodePlot />
          </div>
        )}

        {activeBottomTab === 'TABLE' && (
          <div className="flex flex-col gap-5">
            <DataTable />
          </div>
        )}
      </div>
    </div>
  );
};
