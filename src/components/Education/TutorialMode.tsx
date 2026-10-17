import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  BookOpen,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Zap,
  RotateCcw,
} from 'lucide-react';

interface TutorialStep {
  step: number;
  title: string;
  badge: string;
  summary: string;
  content: string[];
  actionLabel?: string;
  action?: () => void;
}

export const TutorialMode: React.FC = () => {
  const { setMode, applyPresetCircuit, runAutoFrequencySweep } = useLab();
  const [currentStep, setCurrentStep] = useState<number>(1);

  const steps: TutorialStep[] = [
    {
      step: 1,
      title: 'Laboratuvar Ekipmanlarını Tanıma ve Güvenlik',
      badge: 'Adım 1',
      summary:
        'Elektronik laboratuvarında çalışırken temel 4 cihaz kullanılır: Breadboard, Sinyal Jeneratörü, Osiloskop ve Multimetre.',
      content: [
        'Breadboard: Devre elemanlarının lehim yapmadan geçici olarak bağlandığı delikli plakadır. Yatay 5 delik (a-e ve f-j) dahili olarak iletkendir.',
        'Sinyal Jeneratörü: Devreye giriş gerilimi (Vin), istenen dalga biçimi (sinüs, kare, üçgen) ve belirli frekansta sinyal sağlar.',
        'İki Kanallı Osiloskop: Zamanla değişen gerilim dalgalarını görselleştirir. CH1 ile giriş sinyali (Vin), CH2 ile filtre çıkışı (Vo) eş zamanlı izlenir.',
        'Multimetre: RMS gerilim, DC ofset ve direnç değerlerini sayısal olarak doğrulamak için kullanılır.',
      ],
    },
    {
      step: 2,
      title: 'RC Devresi Kurulumu ve Breadboard Düğümleri',
      badge: 'Adım 2',
      summary:
        'Filtre devreleri en az iki elemandan oluşur: Bir direnç ve bir reaktif eleman (kondansatör veya bobin).',
      content: [
        'Kondansatörün Reaktansı: XC = 1 / (2π · f · C). Frekans arttıkça empedansı düşer.',
        'Yüksek Geçiren Süzgeçte (HPF): Kondansatör seri girişe bağlanır, direnç toprağa şöntlenir. Çıkış gerilimi direnç üzerinden alınır.',
        'Alçak Geçiren Süzgeçte (LPF): Direnç seriye bağlanır, kondansatör toprağa bağlanır. Çıkış kondansatör üzerinden alınır.',
        'Kısa Devre Kuralı: Bir elemanın iki bacağı breadboard üzerinde aynı hat grubuna (örneğin a10 ve c10) takılırsa kısa devre olur ve çalışmaz!',
      ],
      actionLabel: 'Örnek RC Devresini Kur',
      action: () => applyPresetCircuit('RC_HIGH_PASS'),
    },
    {
      step: 3,
      title: 'Sinyal Jeneratörü ve Osiloskop Ayarları',
      badge: 'Adım 3',
      summary:
        'Sinyali net gözlemleyebilmek için Volt/Div ve Time/Div ölçeklerinin doğru ayarlanması gerekir.',
      content: [
        'Genlik Ayarı: Genellikle 5.0 Vpp sinüs dalgası seçilir. Giriş ve çıkış gerilimleri aynı birimde (Vpp) karşılaştırılmalıdır.',
        'Volt/Div: Ekranda dalganın dikey yüksekliğini belirler. Örneğin 1 V/div seçildiğinde 4 kare yükseklik 4 Vpp demektir.',
        'Time/Div: Yatay zaman ölçeğidir. Ekranda 2 ila 3 periyot görünecek şekilde ayarlanması en ideal ölçüm hassasiyetini verir.',
        'AUTO-SET Butonu: Cihazın mikroişlemcisi sinyal frekansını analiz edip ekranı otomatik optimize eder.',
      ],
    },
    {
      step: 4,
      title: 'Frekans Taraması ve Bode Çizimi',
      badge: 'Adım 4',
      summary:
        'Bir filtrenin karakteristiğini çıkarmak için frekans tek tek artırılır ve her noktada çıkış genliği kaydedilir.',
      content: [
        'Standart Frekans Noktaları: 10 Hz, 20 Hz, 50 Hz, 100 Hz, 200 Hz, 500 Hz, 1 kHz, 2 kHz, 5 kHz, 10 kHz, 20 kHz, 50 kHz, 100 kHz.',
        'Gerilim Kazancı: Av = Vo / Vi (çıkış geriliminin giriş gerilimine oranı).',
        'Desibel Kazancı: A(dB) = 20 · log10(Av).',
        'Bode Diyagramı: X ekseninde logaritmik frekans, Y ekseninde desibel kazancı çizilir.',
      ],
      actionLabel: '13 Frekans Noktasını Otomatik Tara',
      action: () => runAutoFrequencySweep(),
    },
    {
      step: 5,
      title: 'Yarı Güç (-3 dB) Kesim Frekansı ve Hata Analizi',
      badge: 'Adım 5',
      summary:
        'Deneyin en kritik aşaması deneysel kesim frekansını bulup teorik değerle karşılaştırmaktır.',
      content: [
        'Yarı Güç Koşulu: Çıkış gücü giriş gücünün yarısına (1/2) indiğinde, gerilim oranı 1/√2 ≈ 0.7071 olur.',
        'Desibel Karşılığı: 20 · log10(1/√2) = -3.0103 dB. Bu nedenle kesim frekansı "-3 dB noktası" olarak adlandırılır.',
        'Teorik Hesaplama: RC için fc = 1 / (2π · R · C). Örneğin R = 1 kΩ, C = 100 nF ise fc = 1591.55 Hz.',
        'Yüzde Hata: % Hata = (|f_deneysel - f_teorik| / f_teorik) × 100.',
      ],
    },
    {
      step: 6,
      title: 'Deney Raporu Hazırlama ve Sınava Giriş',
      badge: 'Adım 6',
      summary:
        'Toplanan veriler akademik laboratuvar raporuna dönüştürülür ve öğrenci sınav modunda değerlendirilir.',
      content: [
        'Rapor Bölümleri: Deneyin amacı, kullanılan malzemeler, devre şeması, ölçüm tablosu, Bode grafikleri ve hata yorumu.',
        'Sınav Modu: Breadboard kurma, osiloskop okuma, desibel hesabı ve grafik analizinden oluşan 100 puanlık final sınavı.',
        'Başarı Sertifikası: Sınavdan 80 ve üzeri alan öğrenciler "Final Sınavı Şampiyonu" rozetini kazanır!',
      ],
      actionLabel: 'Serbest Laboratuvara Geç',
      action: () => setMode('FREE_LAB'),
    },
  ];

  const current = steps[currentStep - 1];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <span>Adım Adım İnteraktif Laboratuvar Eğitimi</span>
          </h2>
          <p className="text-xs text-slate-400">
            Filtre teorisini, breadboard bağlantı kurallarını ve osiloskop kullanımını sırayla öğrenin.
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-1.5">
          {steps.map((s) => (
            <button
              key={s.step}
              onClick={() => setCurrentStep(s.step)}
              className={`w-7 h-7 rounded-lg text-xs font-bold font-mono-tech transition cursor-pointer flex items-center justify-center ${
                currentStep === s.step
                  ? 'bg-cyan-500 text-slate-950 ring-2 ring-cyan-300'
                  : currentStep > s.step
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {s.step}
            </button>
          ))}
        </div>
      </div>

      {/* Main Step Body */}
      <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-slate-850">
          <span className="text-cyan-400 font-bold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{current.title}</span>
          </span>
          <span className="text-[11px] font-mono-tech px-2.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
            {current.badge} / 6
          </span>
        </div>

        <p className="text-slate-200 text-sm font-medium leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
          {current.summary}
        </p>

        <div className="space-y-2.5 pt-1">
          {current.content.map((c, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{c}</span>
            </div>
          ))}
        </div>

        {/* Action Button inside step if available */}
        {current.action && current.actionLabel && (
          <div className="pt-2">
            <button
              onClick={current.action}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition shadow-md shadow-cyan-500/20 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{current.actionLabel}</span>
            </button>
          </div>
        )}

        {/* Navigation bottom bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-850">
          <button
            onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
            disabled={currentStep === 1}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-semibold cursor-pointer transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Önceki Adım</span>
          </button>

          {currentStep < steps.length ? (
            <button
              onClick={() => setCurrentStep((s) => Math.min(steps.length, s + 1))}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer transition shadow-md shadow-cyan-500/20"
            >
              <span>Sonraki Adım</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setMode('FREE_LAB')}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer transition shadow-md shadow-emerald-500/20"
            >
              <span>Eğitimi Tamamla & Masaya Dön</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
