import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  Tv,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TrainingTask {
  id: number;
  title: string;
  description: string;
  question: string;
  inputUnit: string;
  targetValue: number;
  tolerance: number; // acceptable delta
  hint: string;
  explanation: string;
}

const TASKS: TrainingTask[] = [
  {
    id: 1,
    title: 'Görev 1: Tepeden Tepeye Gerilim (Vpp) Ölçümü',
    description: 'Ekranda dikey eksende 4 bölme (div) kaplayan ve Volt/Div ayarı 1.0 V olan bir sinüzoidal sinyalin Vpp değerini bulun.',
    question: 'Vpp = Dikey Bölme Sayısı × (Volt/Div) formülüne göre Vpp nedir?',
    inputUnit: 'V',
    targetValue: 4.0,
    tolerance: 0.1,
    hint: 'Sinyalin en üst tepesi ile en alt çukuru arasındaki kare sayısını (4 div) ile Volt/Div (1.0 V) çarpın.',
    explanation: 'Vpp = 4 div × 1.0 V/div = 4.0 Vpp. Bu durumda tepe gerilimi Vpeak = 2.0 V ve Vrms = 2.0 / √2 ≈ 1.414 V olur.',
  },
  {
    id: 2,
    title: 'Görev 2: Periyottan Frekans Hesaplama',
    description: 'Yatay eksende bir tam periyodu 5 bölme (div) süren ve Time/Div ayarı 0.2 ms (0.0002 s) olan bir sinyalin periyodunu ve frekansını bulun.',
    question: 'T = 5 × 0.2 ms = 1 ms = 0.001 s olduğuna göre bu sinyalin frekansı (f = 1/T) kaç Hz’dir?',
    inputUnit: 'Hz',
    targetValue: 1000,
    tolerance: 10,
    hint: 'T = 1 ms = 0.001 s. Frekans f = 1 / T formülünden 1 / 0.001 hesaplayın.',
    explanation: 'Periyot T = 5 div × 0.2 ms/div = 1.0 ms = 0.001 s. Frekans f = 1 / T = 1 / 0.001 = 1000 Hz (1 kHz).',
  },
  {
    id: 3,
    title: 'Görev 3: Zaman Farkından Faz Açısı Hesabı',
    description: 'Frekansı 1000 Hz (Periyodu T = 1.0 ms) olan bir devrede, giriş (CH1) ile çıkış (CH2) dalgaları arasında Δt = 0.125 ms zaman farkı ölçülmüştür.',
    question: 'Faz açısı φ = 360° × (Δt / T) formülüne göre faz farkı kaç derecedir (°)?',
    inputUnit: '°',
    targetValue: 45,
    tolerance: 1,
    hint: 'φ = 360 × (0.125 / 1.0) işlemini yapın.',
    explanation: 'φ = 360° × (0.125 ms / 1.0 ms) = 360° × 0.125 = 45°. Bu açı kesim frekansındaki karakteristik faz farkıdır!',
  },
  {
    id: 4,
    title: 'Görev 4: Yarı Güç Genlik Oranı',
    description: 'Giriş gerilimi Vi = 5.0 Vpp olan bir süzgeç devresinde kesim frekansında çıkış gerilimi Vo yaklaşık ne ölçülmelidir?',
    question: 'Vo = Vi × (1 / √2) ≈ 5.0 × 0.7071 olduğuna göre çıkış gerilimi kaç Volt (Vpp) olmalıdır?',
    inputUnit: 'V',
    targetValue: 3.535,
    tolerance: 0.1,
    hint: '5.0 değerini 0.7071 ile çarpın veya √2 (1.414)\'ye bölün.',
    explanation: 'Vo = 5.0 / √2 ≈ 3.535 Vpp. Bu gerilim seviyesinde güç tam yarıya (1/2) düşer ve -3.01 dB kazanç elde edilir.',
  },
];

export const OscilloscopeTraining: React.FC = () => {
  const { unlockAchievement } = useLab();
  const [currentTaskIndex, setCurrentTaskIndex] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);

  const task = TASKS[currentTaskIndex];

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(userAnswer.replace(',', '.'));
    if (isNaN(val)) {
      setFeedback({ isCorrect: false, message: 'Lütfen geçerli bir sayı girin.' });
      return;
    }

    const diff = Math.abs(val - task.targetValue);
    if (diff <= task.tolerance) {
      setFeedback({
        isCorrect: true,
        message: `Tebrikler, doğru cevap! ${task.explanation}`,
      });
      if (!completedTasks.includes(task.id)) {
        setCompletedTasks((prev) => [...prev, task.id]);
      }
      confetti({ particleCount: 50, spread: 60 });
      unlockAchievement('scope_master');
    } else {
      setFeedback({
        isCorrect: false,
        message: 'Cevabınız tam doğru değil. İpucunu kontrol edip tekrar deneyin.',
      });
    }
  };

  const handleNextTask = () => {
    if (currentTaskIndex < TASKS.length - 1) {
      setCurrentTaskIndex((i) => i + 1);
      setUserAnswer('');
      setFeedback(null);
      setShowHint(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Tv className="w-5 h-5 text-emerald-400" />
            <span>Osiloskop Eğitimi ve Uygulamalı Ölçüm Talimleri</span>
          </h2>
          <p className="text-xs text-slate-400">
            Vpp, periyot, frekans ve faz farkı okuma becerilerini adım adım geliştirin.
          </p>
        </div>

        {/* Progress pills */}
        <div className="flex items-center gap-1.5">
          {TASKS.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => {
                setCurrentTaskIndex(idx);
                setUserAnswer('');
                setFeedback(null);
                setShowHint(false);
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold font-mono-tech transition cursor-pointer flex items-center justify-center ${
                currentTaskIndex === idx
                  ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-300'
                  : completedTasks.includes(t.id)
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {t.id}
            </button>
          ))}
        </div>
      </div>

      {/* Main Task Card */}
      <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-emerald-400 text-sm">{task.title}</span>
          <span className="text-slate-400 font-mono-tech">
            Görev {currentTaskIndex + 1} / {TASKS.length}
          </span>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed">{task.description}</p>

        {/* Interactive Question Form */}
        <form onSubmit={handleCheckAnswer} className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-3">
          <label className="block text-slate-200 font-semibold text-xs leading-normal">
            {task.question}
          </label>

          <div className="flex items-center gap-2 max-w-sm">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Örn: 4.0"
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono-tech text-sm focus:border-emerald-400 focus:outline-none"
              required
            />
            <span className="text-slate-300 font-mono-tech font-bold px-2">{task.inputUnit}</span>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg cursor-pointer transition shadow-md shadow-emerald-500/20"
            >
              Kontrol Et
            </button>
          </div>
        </form>

        {/* Hint button */}
        {!showHint && (
          <button
            onClick={() => setShowHint(true)}
            className="self-start text-[11px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>İpucu Göster</span>
          </button>
        )}

        {showHint && (
          <div className="bg-amber-950/40 border border-amber-700/60 text-amber-200 p-3 rounded-lg text-xs flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">İpucu: </span>
              {task.hint}
            </div>
          </div>
        )}

        {/* Feedback message */}
        {feedback && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-start justify-between gap-3 ${
              feedback.isCorrect
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                : 'bg-rose-950/60 border-rose-700 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>{feedback.message}</div>
            </div>

            {feedback.isCorrect && currentTaskIndex < TASKS.length - 1 && (
              <button
                onClick={handleNextTask}
                className="shrink-0 flex items-center gap-1 px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded cursor-pointer transition"
              >
                <span>Sonraki Görev</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
