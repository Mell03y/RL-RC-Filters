import React from 'react';
import { useLab } from '../../context/LabContext';
import { LabMode } from '../../types/electronics';
import {
  BookOpen,
  FlaskConical,
  ClipboardList,
  Tv,
  Calculator,
  LineChart,
  FileSpreadsheet,
  GraduationCap,
  Trophy,
} from 'lucide-react';

interface MenuItem {
  mode: LabMode;
  label: string;
  icon: React.ReactNode;
  desc: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    mode: 'TRAINING',
    label: 'Eğitim Modu',
    icon: <BookOpen className="w-4 h-4" />,
    desc: 'Adım Adım Rehberli Öğretim',
  },
  {
    mode: 'FREE_LAB',
    label: 'Serbest Laboratuvar',
    icon: <FlaskConical className="w-4 h-4" />,
    desc: 'Breadboard & Deney Masası',
  },
  {
    mode: 'EXPERIMENTS',
    label: 'Deney Görevleri',
    icon: <ClipboardList className="w-4 h-4" />,
    desc: '4 Filtre Deney Talimatı',
  },
  {
    mode: 'OSCILLOSCOPE_TRAINING',
    label: 'Osiloskop Eğitimi',
    icon: <Tv className="w-4 h-4" />,
    desc: 'Vpp, Periyot ve Faz Ölçümü',
  },
  {
    mode: 'CALCULATION_HUB',
    label: 'Hesaplama Merkezi',
    icon: <Calculator className="w-4 h-4" />,
    desc: 'Av, dB, fc & % Hata Formülleri',
  },
  {
    mode: 'GRAPH_ANALYSIS',
    label: 'Grafik ve Veri Analizi',
    icon: <LineChart className="w-4 h-4" />,
    desc: 'Bode Eğrisi & -3 dB Tespiti',
  },
  {
    mode: 'REPORTS',
    label: 'Deney Raporları',
    icon: <FileSpreadsheet className="w-4 h-4" />,
    desc: 'Üniversite Raporu & PDF Çıktı',
  },
  {
    mode: 'EXAM',
    label: 'Sınav Modu',
    icon: <GraduationCap className="w-4 h-4" />,
    desc: '100 Puanlık Uygulama Sınavı',
  },
  {
    mode: 'PROGRESS',
    label: 'İlerleme & Başarılar',
    icon: <Trophy className="w-4 h-4" />,
    desc: 'Kayıtlar, Rozetler & Puanlar',
  },
];

export const MainMenu: React.FC = () => {
  const { mode, setMode } = useLab();

  return (
    <nav className="bg-slate-950 border-b border-slate-800 px-3 py-2 no-print overflow-x-auto">
      <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-1.5 min-w-max">
        {MENU_ITEMS.map((item) => {
          const isActive = mode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent hover:border-slate-800'
              }`}
            >
              <span className={isActive ? 'text-slate-950' : 'text-slate-400'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
