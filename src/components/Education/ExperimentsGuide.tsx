import React from 'react';
import { useLab } from '../../context/LabContext';
import { CircuitType } from '../../types/electronics';
import {
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Zap,
} from 'lucide-react';

interface ExperimentDoc {
  type: CircuitType;
  title: string;
  badge: string;
  category: string;
  purpose: string;
  transferFunction: string;
  gainMagnitude: string;
  cutoffFormula: string;
  behavior: string;
  color: string;
  steps: string[];
}

const EXPERIMENTS: ExperimentDoc[] = [
  {
    type: 'RC_HIGH_PASS',
    title: 'Deney 1: RC Yüksek Geçiren Süzgeç (High-Pass Filter)',
    badge: 'Deney 1',
    category: 'RC Devreleri',
    purpose:
      'Düşük frekanslı sinyalleri zayıflatıp yüksek frekanslı sinyalleri minimum kayıpla çıkışa aktaran RC devresinin frekans cevabını ve yarı güç kesim frekansını deneysel olarak incelemek.',
    transferFunction: 'H(jω) = jωRC / (1 + jωRC)',
    gainMagnitude: '|H| = ωRC / √(1 + (ωRC)²)',
    cutoffFormula: 'fc = 1 / (2π · R · C)',
    behavior:
      'Düşük frekansta kondansatör açık devre (XC = 1/2πfC çok büyük) gibi davranır ve çıkış Vo ≈ 0 olur. Yüksek frekansta XC küçülür, kondansatör kısa devre gibi davranır ve Vo ≈ Vi olur. Kesim frekansında çıkış genliği 1/√2 katına (~0.707) iner.',
    color: 'border-cyan-500/40 text-cyan-300',
    steps: [
      'Envanterden 1 kΩ direnç ve 100 nF kondansatör seçin.',
      'Breadboard üzerinde giriş sinyalini (Vin) önce kondansatöre girin.',
      'Kondansatörün çıkış bacağını direncin bir ucuna bağlayın (Vout düğümü).',
      'Direncin diğer bacağını devre toprağına (GND rayı) bağlayın.',
      'Sinyal jeneratörünü 5 Vpp sinüs dalgasına ayarlayın.',
      'Osiloskop CH1 kanalını girişe (Vin), CH2 kanalını çıkışa (Vout) bağlayın.',
      'Frekansı 10 Hz’den 100 kHz’e kadar tarayarak çıkış genliğindeki artışı gözlemleyin.',
      'Kazancın -3 dB seviyesine ulaştığı kesim frekansını tespit edin.',
    ],
  },
  {
    type: 'RC_LOW_PASS',
    title: 'Deney 2: RC Alçak Geçiren Süzgeç (Low-Pass Filter)',
    badge: 'Deney 2',
    category: 'RC Devreleri',
    purpose:
      'Düşük frekanslı sinyalleri geçirirken yüksek frekanslı bileşenleri toprağa şöntleyerek bastıran RC filtresinin kazanç ve faz özelliklerini belirlemek.',
    transferFunction: 'H(jω) = 1 / (1 + jωRC)',
    gainMagnitude: '|H| = 1 / √(1 + (ωRC)²)',
    cutoffFormula: 'fc = 1 / (2π · R · C)',
    behavior:
      'Düşük frekansta kondansatör açık devre gibi davrandığından giriş sinyali direnç üzerinden kayıpsız çıkışa aktarılır (Vo ≈ Vi). Frekans arttıkça kondansatörün empedansı düşer ve çıkış sinyali toprağa akarak zayıflar.',
    color: 'border-emerald-500/40 text-emerald-300',
    steps: [
      '1 kΩ direnç ve 100 nF kondansatör değerlerini seçin.',
      'Giriş sinyalini (Vin) direnç üzerinden devreye uygulayın.',
      'Direncin çıkışını kondansatörün üst ucuna bağlayın (Vout düğümü).',
      'Kondansatörün diğer ucunu toprağa (GND) bağlayın.',
      'Osiloskopta frekansı artırdıkça çıkış geriliminin küçüldüğünü izleyin.',
      'Kesim frekansında faz farkının -45° olduğunu doğrulayın.',
      '13 frekans noktasında ölçüm alıp Bode grafiğini çizin.',
    ],
  },
  {
    type: 'RL_LOW_PASS',
    title: 'Deney 3: RL Alçak Geçiren Süzgeç (Low-Pass Filter)',
    badge: 'Deney 3',
    category: 'RL Devreleri',
    purpose:
      'Bobinin frekansa bağlı reaktans (XL = 2πfL) özelliğinden yararlanarak alçak frekanslı sinyalleri geçiren RL filtresini analiz etmek.',
    transferFunction: 'H(jω) = R / (R + jωL)',
    gainMagnitude: '|H| = R / √(R² + (ωL)²)',
    cutoffFormula: 'fc = R / (2π · L)',
    behavior:
      'Düşük frekanslarda bobin kısa devre (XL ≈ 0) gibi davranır ve direnç üzerinde tam gerilim oluşur (Vo ≈ Vi). Frekans yükseldikçe bobinin indüktif reaktansı büyür ve gerilimin büyük kısmı bobin üzerinde düşerek çıkış zayıflar.',
    color: 'border-amber-500/40 text-amber-300',
    steps: [
      '1 kΩ direnç ve 100 mH bobin seçin.',
      'Giriş sinyalini bobinin birinci ucuna bağlayın.',
      'Bobinin çıkışını direncin üst bacağına bağlayın (Vout).',
      'Direncin alt bacağını toprağa bağlayın.',
      'Frekans taraması yaparak çıkış genliğini kaydedin.',
      'Bobinin iç direncini (DCR) hesaplamalarda dikkate alarak teorik kesim frekansını hesaplayın.',
    ],
  },
  {
    type: 'RL_HIGH_PASS',
    title: 'Deney 4: RL Yüksek Geçiren Süzgeç (High-Pass Filter)',
    badge: 'Deney 4',
    category: 'RL Devreleri',
    purpose:
      'Direnç ve bobinin yer değiştirilmesiyle oluşturulan RL yüksek geçiren süzgecin frekans tepkisini ve yüksek frekanslarda 1\'e yaklaşan kazancını incelemek.',
    transferFunction: 'H(jω) = jωL / (R + jωL)',
    gainMagnitude: '|H| = ωL / √(R² + (ωL)²)',
    cutoffFormula: 'fc = R / (2π · L)',
    behavior:
      'Düşük frekansta bobin çıkışı toprağa kısa devre eder ve Vo ≈ 0 olur. Frekans arttıkça bobinin empedansı direncin çok üzerine çıkar ve giriş geriliminin neredeyse tamamı bobin üzerinde (çıkışta) görünür.',
    color: 'border-purple-500/40 text-purple-300',
    steps: [
      '1 kΩ direnç ve 100 mH bobin seçin.',
      'Giriş sinyalini direnç üzerinden uygulayın.',
      'Direnç çıkışı ile bobini ortak düğümde birleştirin (Vout).',
      'Bobinin diğer ucunu GND rayına bağlayın.',
      'Yüksek frekanslarda kazancın 1\'e (0 dB) yaklaştığını osiloskopta gözlemleyin.',
      'Deneysel ve teorik kesim frekansları arasındaki hata yüzdesini hesaplayın.',
    ],
  },
];

export const ExperimentsGuide: React.FC = () => {
  const { activeCircuit, setActiveCircuit, applyPresetCircuit, setMode } = useLab();

  const handleSelectAndLoad = (type: CircuitType) => {
    setActiveCircuit(type);
    applyPresetCircuit(type);
    setMode('FREE_LAB');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-cyan-400" />
            <span>Laboratuvar Deney Görevleri ve Uygulama Föyleri</span>
          </h2>
          <p className="text-xs text-slate-400">
            Üniversite Elektrik & Elektronik / Fizik laboratuvarı müfredatındaki 4 temel süzgeç deneyi.
          </p>
        </div>
      </div>

      {/* 4 Experiments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXPERIMENTS.map((exp) => {
          const isActive = activeCircuit === exp.type;
          return (
            <div
              key={exp.type}
              className={`bg-slate-950 p-4 rounded-xl border flex flex-col justify-between gap-3 transition ${
                isActive
                  ? 'border-cyan-500 ring-1 ring-cyan-500/40 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-850">
                  <span className="text-[11px] font-mono-tech px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                    {exp.badge}
                  </span>
                  <span className="text-xs text-slate-400">{exp.category}</span>
                </div>

                <h3 className="font-bold text-slate-100 text-sm mt-2">{exp.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{exp.purpose}</p>

                {/* Formulas preview */}
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 my-2.5 font-mono-tech text-[11px] space-y-1">
                  <div className="text-cyan-300">
                    <strong>Transfer: </strong> {exp.transferFunction}
                  </div>
                  <div className="text-amber-300">
                    <strong>Kesim (fc): </strong> {exp.cutoffFormula}
                  </div>
                </div>

                {/* Checklist steps */}
                <div className="space-y-1 text-xs text-slate-300">
                  <div className="font-semibold text-slate-200 text-[11px]">Deney Adımları:</div>
                  {exp.steps.slice(0, 4).map((s, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleSelectAndLoad(exp.type)}
                className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition ${
                  isActive
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-700'
                }`}
              >
                <span>{isActive ? 'Aktif Deney Masasına Git' : 'Bu Deneyi Seç ve Devresini Kur'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
