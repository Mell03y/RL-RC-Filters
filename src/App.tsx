/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LabProvider, useLab } from './context/LabContext';
import { Header } from './components/Navigation/Header';
import { MainMenu } from './components/Navigation/MainMenu';
import { LaboratoryScene } from './components/LaboratoryScene';
import { TutorialMode } from './components/Education/TutorialMode';
import { ExperimentsGuide } from './components/Education/ExperimentsGuide';
import { OscilloscopeTraining } from './components/Education/OscilloscopeTraining';
import { CalculationPanel } from './components/Analysis/CalculationPanel';
import { BodePlot } from './components/Analysis/BodePlot';
import { DataTable } from './components/Analysis/DataTable';
import { ReportGenerator } from './components/Report/ReportGenerator';
import { ExamMode } from './components/Exam/ExamMode';
import { ProgressTracker } from './components/Education/ProgressTracker';
import { WhyExplanationsModal } from './components/Education/WhyExplanationsModal';

const MainContent: React.FC = () => {
  const { mode } = useLab();

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full">
      {mode === 'TRAINING' && <TutorialMode />}
      {mode === 'FREE_LAB' && <LaboratoryScene />}
      {mode === 'EXPERIMENTS' && <ExperimentsGuide />}
      {mode === 'OSCILLOSCOPE_TRAINING' && <OscilloscopeTraining />}
      {mode === 'CALCULATION_HUB' && <CalculationPanel />}
      {mode === 'GRAPH_ANALYSIS' && <BodePlot />}
      {mode === 'REPORTS' && <ReportGenerator />}
      {mode === 'EXAM' && <ExamMode />}
      {mode === 'PROGRESS' && <ProgressTracker />}
    </main>
  );
};

export default function App() {
  return (
    <LabProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
        <Header />
        <MainMenu />
        <MainContent />
        <WhyExplanationsModal />

        {/* Technical Footer */}
        <footer className="bg-slate-950 border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500 no-print">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              CIRCUIT LAB • RL ve RC Süzgeçleri 2D Elektronik Laboratuvarı & Sınav Simülasyonu
            </span>
            <span className="font-mono-tech text-[11px] text-slate-400">
              Standard: IEEE 1459 • fc = 1/(2πRC) & R/(2πL) • -3.01 dB Yarı Güç
            </span>
          </div>
        </footer>
      </div>
    </LabProvider>
  );
}
