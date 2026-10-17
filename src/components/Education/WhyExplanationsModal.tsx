import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  HelpCircle,
  X,
  BookOpen,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

interface ExplainerItem {
  id: string;
  topic: string;
  question: string;
  shortAnswer: string;
  detailedExplanation: string;
  examTip: string;
  formula: string;
}

const EXPLAINERS: ExplainerItem[] = [
  {
    id: 'capacitive_reactance',
    topic: 'Kondansatör Reaktansı (XC)',
    question: 'Kondansatörün reaktansı neden frekans arttıkça azalır?',
    shortAnswer:
      'Kapasitif reaktans formülü XC = 1 / (2π · f · C) olup frekans (f) paydada yer alır.',
    detailedExplanation:
      'Kondansatör yük depolayarak akıma direnç gösterir. DC gerilimde (f = 0 Hz) şarj olduktan sonra akım geçişini tamamen keser (açık devre, XC = ∞). Frekans arttıkça alternatif gerilim hızla yön değiştirir; plakalar sürekli şarj ve deşarj döngüsüne girer. Kondansatörün dolmasına zaman kalmadığı için plakalar arasındaki akım direnci düşer ve yüksek frekanslarda adeta bir kısa devre gibi (XC ≈ 0) davranır.',
    examTip:
      'Sınavda: "Frekans arttıkça kondansatörün empedansı ters orantılı olarak düşer (XC = 1/ωC); bu yüzden yüksek frekanslar kondansatör üzerinden rahatça akar."',
    formula: 'XC = 1 / (2π · f · C)  [Birim: Ohm (Ω)]',
  },
  {
    id: 'inductive_reactance',
    topic: 'Bobin Reaktansı (XL)',
    question: 'Bobinin reaktansı neden frekans arttıkça artar?',
    shortAnswer:
      'İndüktif reaktans formülü XL = 2π · f · L olup frekansla doğru orantılıdır.',
    detailedExplanation:
      'Lenz Kanununa göre bir bobinden geçen akım değiştiğinde, bobin bu değişime zıt yönde bir indüklenmiş zıt emk (ters gerilim) üretir (vL = L · di/dt). Frekans ne kadar yüksek olursa akımın zamana göre değişim hızı (di/dt) o kadar büyük olur ve bobin o kadar şiddetli bir karşı koyma üretir. Bu nedenle düşük frekansta bobin kısa devre gibi davranırken (XL ≈ 0), yüksek frekansta çok büyük bir empedans sergiler.',
    examTip:
      'Sınavda: "Bobin akım değişimine direnir; frekans arttıkça di/dt büyür, zıt emk artar ve XL = ωL büyüyerek akımı sınırlar."',
    formula: 'XL = 2π · f · L  [Birim: Ohm (Ω)]',
  },
  {
    id: 'rc_high_pass',
    topic: 'RC Yüksek Geçiren Davranış',
    question: 'RC yüksek geçiren devrede düşük frekansta çıkış neden küçüktür?',
    shortAnswer:
      'Düşük frekansta kondansatör açık devreye yakındır; gerilimin neredeyse tamamı kondansatörde düşer ve dirençte (çıkışta) gerilim kalmaz.',
    detailedExplanation:
      'Gerilim bölücü bağıntısına göre Vo = Vi · [ R / (R + 1/jωC) ]. Düşük frekansta ωRC << 1 olduğundan empedans paydasındaki 1/jωC baskındır. Kondansatör akımı kestiği için dirençten neredeyse hiç akım akmaz (I ≈ 0). Ohm Kanununa göre direnç üzerindeki gerilim Vo = I · R ≈ 0 olur. Yüksek frekansta ise kondansatör kısa devreye yaklaşır ve Vo ≈ Vi seviyesine yükselir.',
    examTip:
      'Kesim frekansının çok altında (f << fc) kazanç eğimi +20 dB/dekad olarak yükselir.',
    formula: '|Vo / Vi| = ωRC / √(1 + (ωRC)²)',
  },
  {
    id: 'rc_low_pass',
    topic: 'RC Alçak Geçiren Davranış',
    question: 'RC alçak geçiren devrede yüksek frekansta çıkış neden küçülür?',
    shortAnswer:
      'Çıkış kondansatör üzerinden alınır. Yüksek frekansta kondansatör kısa devreye yaklaşarak çıkış sinyalini toprağa şöntler.',
    detailedExplanation:
      'Alçak geçiren süzgeçte çıkış kondansatör uçlarından ölçülür (Vo = Vi · [ (1/jωC) / (R + 1/jωC) ]). Düşük frekansta kondansatör açık devre gibidir ve çıkışta tam gerilim düşer (Vo ≈ Vi). Frekans arttıkça kondansatörün reaktansı (XC) direncin (R) çok altına iner. Akımın büyük kısmı kondansatör üzerinden toprağa akar ve kondansatör uçlarındaki gerilim sıfıra yaklaşır.',
    examTip:
      'Kesim frekansının çok üstünde (f >> fc) kazanç eğimi -20 dB/dekad olarak azalır.',
    formula: '|Vo / Vi| = 1 / √(1 + (ωRC)²)',
  },
  {
    id: 'half_power',
    topic: 'Yarı Güç ve -3 dB Noktası',
    question: '-3 dB noktası ne anlama gelir ve neden 1/√2 olur?',
    shortAnswer:
      'Çıkış gücünün giriş gücünün tam yarısına (Pout/Pin = 1/2) düştüğü frekanstır.',
    detailedExplanation:
      'Güç gerilimin karesi ile orantılıdır: P = V² / R. Gücün yarıya inmesi için (P2 / P1 = 1/2) gerilimlerin oranı (Vo / Vi)² = 1/2 olmalıdır. Buradan her iki tarafın karekökü alındığında |Vo / Vi| = 1 / √2 ≈ 0.707107 elde edilir. Desibel tanımına göre A(dB) = 20 · log10(1 / √2) = 20 · (-0.15051) = -3.0103 dB bulunur. İşte bu yüzden yarı güç frekansı literatürde -3 dB kesim noktası olarak bilinir.',
    examTip:
      'Kesim frekansında (f = fc): Gerilim oranı 0.7071 (1/√2), güç oranı 0.5 (1/2), kazanç -3.01 dB ve faz açısı tam 45° dir.',
    formula: 'A(dB) = 20 · log10(1 / √2) ≈ -3.01 dB',
  },
  {
    id: 'phase_diff',
    topic: 'Osiloskop Faz Farkı',
    question: 'Osiloskopta zaman farkından (Δt) faz açısı nasıl bulunur?',
    shortAnswer:
      'Bir tam periyot 360° ye karşılık gelir; bu orantıyla φ = 360° × (Δt / T) hesaplanır.',
    detailedExplanation:
      'Osiloskop ekranında iki sinüzoidal dalganın sıfır geçiş noktaları veya tepe noktaları arasındaki yatay zaman farkı (Δt) ölçülür. Bir dalganın bir tam döngüsü periyottur (T = 1/f) ve tam bir daire olan 360° veya 2π radyandır. Basit bir doğru orantı kurulduğunda: T sürede 360° ise, Δt sürede φ = (360° · Δt) / T derecelik faz farkı oluşur.',
    examTip:
      'Eğer çıkış sinyali girişten daha önce sıfırdan geçiyorsa "Çıkış İleridedir (Lead, +faz)", sonra geçiyorsa "Çıkış Geridedir (Lag, -faz)".',
    formula: 'φ = 360° × (Δt / T) = 360° × Δt × f',
  },
  {
    id: 'measurement_errors',
    topic: 'Laboratuvar Ölçüm Hataları',
    question: 'Deneysel ve teorik kesim frekansı neden tam olarak eşit çıkmaz?',
    shortAnswer:
      'Gerçek eleman toleransları (±%5-10), kablo/bobin iç dirençleri ve cihaz empedans yüklemeleri nedeniyle küçük sapmalar oluşur.',
    detailedExplanation:
      '1. Tolerans: Standart bir 1 kΩ direnç gerçekte 980 Ω veya 1040 Ω olabilir.\n2. Bobin Seri Direnci (DCR): İdeal bobinin direnci sıfırdır, ancak gerçek bobinin sarım telinin 10-30 Ω iç direnci vardır.\n3. Osiloskop Prob Yüklemesi: Probların yaklaşık 10 MΩ direnç ve 15 pF paralel kapasitansı vardır.\n4. Sinyal Jeneratörü Empedansı: Çıkış empedansı genellikle 50 Ω dur ve devreye seri etki eder.',
    examTip:
      'Laboratuvar raporunda % hata yorumlanırken her zaman eleman toleransı ve bobin DCR direnci gerekçe olarak yazılmalıdır.',
    formula: '% Hata = (|f_deneysel - f_teorik| / f_teorik) × 100',
  },
];

export const WhyExplanationsModal: React.FC = () => {
  const { whyModalTopic, setWhyModalTopic } = useLab();
  const [selectedExplainer, setSelectedExplainer] = useState<ExplainerItem>(EXPLAINERS[0]);

  if (!whyModalTopic) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Modal Top Bar */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <HelpCircle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">
                Laboratuvar "Neden?" Bilgi Rehberi & Sınav Taktikleri
              </h3>
              <p className="text-[11px] text-slate-400">
                Fiziksel mekanizmalar, matematiksel ispatlar ve üniversite sınav soruları.
              </p>
            </div>
          </div>

          <button
            onClick={() => setWhyModalTopic(null)}
            className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content: Left List, Right Detail */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Topics List on Left */}
          <div className="md:col-span-5 bg-slate-950/60 border-r border-slate-800 overflow-y-auto p-3 space-y-1.5 text-xs">
            {EXPLAINERS.map((item) => {
              const isSelected = selectedExplainer.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedExplainer(item)}
                  className={`w-full text-left p-2.5 rounded-lg transition cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                      : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="text-[10px] text-slate-400 uppercase font-mono-tech">
                      {item.topic}
                    </div>
                    <div className="truncate">{item.question}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-slate-500" />
                </button>
              );
            })}
          </div>

          {/* Detailed Explanation on Right */}
          <div className="md:col-span-7 p-5 overflow-y-auto space-y-4 text-xs">
            <div>
              <span className="text-[11px] font-mono-tech px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-bold">
                {selectedExplainer.topic}
              </span>
              <h4 className="text-base font-bold text-slate-100 mt-2">
                {selectedExplainer.question}
              </h4>
            </div>

            {/* Quick Answer Banner */}
            <div className="bg-amber-950/30 border border-amber-600/40 text-amber-200 p-3 rounded-xl">
              <span className="font-bold text-amber-400 block mb-1">Özet Cevap:</span>
              <p className="leading-relaxed">{selectedExplainer.shortAnswer}</p>
            </div>

            {/* Formula box */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono-tech">
              <span className="text-[10px] text-slate-400 block mb-1">Matematiksel Bağıntı:</span>
              <span className="text-cyan-300 font-bold text-sm">
                {selectedExplainer.formula}
              </span>
            </div>

            {/* Detailed Mechanism */}
            <div>
              <span className="font-bold text-slate-200 block mb-1">
                Fiziksel Mekanizma ve İspat:
              </span>
              <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedExplainer.detailedExplanation}
              </p>
            </div>

            {/* Exam Tip */}
            <div className="bg-emerald-950/40 border border-emerald-700/60 text-emerald-200 p-3 rounded-xl">
              <span className="font-bold text-emerald-400 block mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Uygulama Sınavında Dikkat Edilecek Nokta:</span>
              </span>
              <p className="leading-relaxed text-[11px]">{selectedExplainer.examTip}</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => setWhyModalTopic(null)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg text-xs cursor-pointer transition"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
