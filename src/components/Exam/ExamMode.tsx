import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuestionItem {
  id: number;
  category: string;
  points: number;
  question: string;
  hint: string;
  explanation: string;
  options?: { label: string; value: string }[];
  correctAnswer: string;
  type: 'choice' | 'numeric';
  tolerance?: number;
  unit?: string;
}

const EXAM_QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    category: '1. Devre Kurma & Topoloji (20 Puan)',
    points: 20,
    type: 'choice',
    question:
      'RC Yüksek Geçiren Süzgeç (HPF) devresi breadboard üzerine kurulurken giriş sinyali (Vin) ve çıkış gerilimi (Vo) hangi elemanlar üzerinden uygulanmalı ve ölçülmelidir?',
    options: [
      {
        label: 'A) Vin kondansatöre girer, Vo direnç üzerinden ölçülür (Direnç toprağa bağlıdır).',
        value: 'A',
      },
      {
        label: 'B) Vin dirence girer, Vo kondansatör üzerinden ölçülür (Kondansatör toprağa bağlıdır).',
        value: 'B',
      },
      {
        label: 'C) Direnç ve kondansatör paralel bağlanır, ikisi üzerinden ortak ölçüm alınır.',
        value: 'C',
      },
      {
        label: 'D) Vin bobine girer, Vo direnç üzerinden ölçülür.',
        value: 'D',
      },
    ],
    correctAnswer: 'A',
    hint: 'Yüksek geçiren devrede kondansatör seri yolda olmalıdır ki düşük frekanstaki DC bileşenleri bloklasın, yüksek frekansları direnç üzerine aktarsın.',
    explanation:
      'Doğru cevap A şıkkıdır: RC yüksek geçiren filtrede sinyal önce kondansatörden geçer ve çıkış toprağa bağlı direnç üzerinden alınır (H(s) = sRC / (1 + sRC)).',
  },
  {
    id: 2,
    category: '2. Ölçüm Cihazlarını Kullanma (20 Puan)',
    points: 20,
    type: 'numeric',
    unit: 'Hz',
    tolerance: 10,
    question:
      'Osiloskop ekranında bir sinüzoidal dalganın bir tam periyodu yatayda 4 bölme (div) sürmektedir. Time/Div anahtarı 0.5 ms (0.0005 s) konumunda olduğuna göre bu sinyalin frekansı (f = 1/T) kaç Hz’dir?',
    correctAnswer: '500',
    hint: 'Önce periyodu bulun: T = 4 div × 0.5 ms/div = 2.0 ms = 0.002 s. Ardından f = 1 / T işlemini yapın.',
    explanation:
      'Periyot T = 4 × 0.5 ms = 2.0 ms = 0.002 saniye. Frekans f = 1 / 0.002 = 500 Hz.',
  },
  {
    id: 3,
    category: '3. Hesaplamalar ve Desibel (25 Puan)',
    points: 25,
    type: 'numeric',
    unit: 'Hz',
    tolerance: 15,
    question:
      'R = 1000 Ω (1 kΩ) ve C = 100 nF (100 × 10⁻⁹ F) olan bir RC süzgecinin teorik kesim frekansı fc = 1 / (2π · R · C) formülüne göre yaklaşık kaç Hz’dir?',
    correctAnswer: '1592',
    hint: 'fc = 1 / (2 · 3.14159 · 1000 · 100e-9) = 1 / 0.0006283 = ?',
    explanation:
      'fc = 1 / (2π · 1000 · 100×10⁻⁹) = 1 / (6.28318 × 10⁻⁴) ≈ 1591.55 Hz (yaklaşık 1592 Hz).',
  },
  {
    id: 4,
    category: '4. Grafik ve Kesim Frekansı (20 Puan)',
    points: 20,
    type: 'choice',
    question:
      'Bode kazanç grafiğinde kesim frekansı (yarı güç noktası) belirlenirken kazancın maksimum geçiş bandı seviyesinden kaç dB düştüğü nokta referans alınır?',
    options: [
      { label: 'A) -1.0 dB noktası', value: 'A' },
      { label: 'B) -3.01 dB noktası (yaklaşık -3 dB)', value: 'B' },
      { label: 'C) -6.0 dB noktası', value: 'C' },
      { label: 'D) -20.0 dB noktası', value: 'D' },
    ],
    correctAnswer: 'B',
    hint: 'Gücün 1/2\'ye indiği yerde gerilim 1/√2 olur. 20 · log10(1/√2) = ?',
    explanation:
      'Doğru cevap B\'dir. Yarı güç frekansında Pout/Pin = 1/2 olup gerilim oranı 1/√2 ≈ 0.7071 dir. Desibel karşılığı 20 log10(1/√2) ≈ -3.0103 dB dir.',
  },
  {
    id: 5,
    category: '5. Fiziksel Davranış ve Yorum (15 Puan)',
    points: 15,
    type: 'choice',
    question:
      'RL alçak geçiren devrede frekans yükseltildiğinde çıkış geriliminin (Vo) küçülmesinin temel fiziksel nedeni nedir?',
    options: [
      {
        label:
          'A) Bobinin indüktif reaktansı XL = 2πfL frekansla doğru orantılı olarak artar ve giriş geriliminin neredeyse tamamı bobin üzerinde düşer.',
        value: 'A',
      },
      {
        label: 'B) Direncin ohmik değeri frekansla birlikte azalır.',
        value: 'B',
      },
      {
        label: 'C) Sinyal jeneratörünün gücü yüksek frekansta tükenir.',
        value: 'C',
      },
      {
        label: 'D) Bobin yüksek frekansta kısa devreye dönüşür.',
        value: 'D',
      },
    ],
    correctAnswer: 'A',
    hint: 'Bobin akım değişimine direnir (Lenz kanunu). Frekans arttıkça empedansı (XL = ωL) büyür.',
    explanation:
      'Doğru cevap A\'dır. Bobin yüksek frekanslarda çok yüksek empedans sergilediği için devreden geçen akımı sınırlar ve gerilimin büyük kısmı seri bağlı bobinde kalarak direnç (çıkış) üzerindeki gerilimi düşürür.',
  },
];

export const ExamMode: React.FC = () => {
  const { lastExamScore, setLastExamScore, unlockAchievement } = useLab();

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [attempts, setAttempts] = useState<Record<number, number>>({});
  const [showHintMap, setShowHintMap] = useState<Record<number, boolean>>({});
  const [showExplanationMap, setShowExplanationMap] = useState<Record<number, boolean>>({});
  const [questionScores, setQuestionScores] = useState<Record<number, number>>({});
  const [isExamCompleted, setIsExamCompleted] = useState<boolean>(false);
  const [tempInput, setTempInput] = useState<string>('');

  const currentQ = EXAM_QUESTIONS[currentIdx];

  const handleSelectChoice = (val: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
  };

  const handleSubmitQuestion = () => {
    const userVal =
      currentQ.type === 'choice'
        ? selectedAnswers[currentQ.id]
        : tempInput.trim().replace(',', '.');

    if (!userVal) return;

    const currentAttempts = (attempts[currentQ.id] || 0) + 1;
    setAttempts((prev) => ({ ...prev, [currentQ.id]: currentAttempts }));

    let isCorrect = false;
    if (currentQ.type === 'choice') {
      isCorrect = userVal === currentQ.correctAnswer;
    } else {
      const numVal = parseFloat(userVal);
      const target = parseFloat(currentQ.correctAnswer);
      const tol = currentQ.tolerance || 5;
      isCorrect = Math.abs(numVal - target) <= tol;
    }

    if (isCorrect) {
      // Full points if 1st try, 70% points if 2nd try
      const earned = currentAttempts === 1 ? currentQ.points : Math.round(currentQ.points * 0.7);
      setQuestionScores((prev) => ({ ...prev, [currentQ.id]: earned }));
      setShowExplanationMap((prev) => ({ ...prev, [currentQ.id]: true }));
    } else {
      if (currentAttempts === 1) {
        // Show hint on 1st failure
        setShowHintMap((prev) => ({ ...prev, [currentQ.id]: true }));
      } else {
        // Show full explanation on 2nd failure, 0 points
        setQuestionScores((prev) => ({ ...prev, [currentQ.id]: 0 }));
        setShowExplanationMap((prev) => ({ ...prev, [currentQ.id]: true }));
      }
    }
  };

  const handleNext = () => {
    if (currentIdx < EXAM_QUESTIONS.length - 1) {
      setCurrentIdx((i) => i + 1);
      setTempInput('');
    } else {
      // Calculate Final Score
      const total = Object.values(questionScores).reduce((a, b) => a + b, 0);
      setLastExamScore(total);
      setIsExamCompleted(true);
      if (total >= 80) {
        unlockAchievement('exam_champion');
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setAttempts({});
    setShowHintMap({});
    setShowExplanationMap({});
    setQuestionScores({});
    setIsExamCompleted(false);
    setCurrentIdx(0);
    setTempInput('');
  };

  const totalScore = Object.values(questionScores).reduce((a, b) => a + b, 0);

  const getLetterGrade = (score: number): { grade: string; color: string; message: string } => {
    if (score >= 90) return { grade: 'AA (Üstün Başarı)', color: 'text-emerald-400', message: 'Tebrikler! Laboratuvar konularına tam hakimsiniz.' };
    if (score >= 80) return { grade: 'BA (Çok Başarılı)', color: 'text-cyan-400', message: 'Harika bir sonuç, devre ve cihaz kullanımında çok iyisiniz.' };
    if (score >= 70) return { grade: 'BB (Başarılı)', color: 'text-blue-400', message: 'İyi bir seviyedesiniz, birkaç küçük formül tekrarı yapabilirsiniz.' };
    if (score >= 60) return { grade: 'CB (Geçer)', color: 'text-amber-400', message: 'Sınavı geçtiniz, ölçüm cihazı okumalarını pekiştirmeniz önerilir.' };
    return { grade: 'FF (Tekrar Gerekli)', color: 'text-rose-400', message: 'Eğitim modunu tekrar inceleyip yeniden sınava girmeniz önerilir.' };
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-cyan-400" />
            <span>Elektronik Laboratuvarı Uygulamalı Final Sınavı</span>
          </h2>
          <p className="text-xs text-slate-400">
            Devre topolojisi, osiloskop ayarları, kazanç-desibel hesapları ve süzgeç analizi sınavı.
          </p>
        </div>

        {lastExamScore !== null && !isExamCompleted && (
          <div className="text-xs font-mono-tech px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-slate-400">Kayıtlı En İyi Skor: </span>
            <span className="text-emerald-400 font-bold">{lastExamScore} / 100</span>
          </div>
        )}
      </div>

      {!isExamCompleted ? (
        <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs">
          {/* Question Meta Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-850">
            <span className="text-cyan-400 font-bold text-sm">
              {currentQ.category}
            </span>
            <span className="text-slate-400 font-mono-tech">
              Soru {currentIdx + 1} / {EXAM_QUESTIONS.length} • {currentQ.points} Puan
            </span>
          </div>

          {/* Question Text */}
          <p className="text-slate-100 text-sm font-medium leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            {currentQ.question}
          </p>

          {/* Options or Numeric Input */}
          {currentQ.type === 'choice' && currentQ.options ? (
            <div className="space-y-2">
              {currentQ.options.map((opt) => {
                const isSelected = selectedAnswers[currentQ.id] === opt.value;
                const isResolved = showExplanationMap[currentQ.id];
                return (
                  <button
                    key={opt.value}
                    disabled={isResolved}
                    onClick={() => handleSelectChoice(opt.value)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-200 font-bold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {opt.value}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center gap-3 max-w-sm">
              <label className="text-slate-300 font-semibold">Cevabınız:</label>
              <input
                type="text"
                disabled={showExplanationMap[currentQ.id]}
                value={tempInput}
                onChange={(e) => setTempInput(e.target.value)}
                placeholder="Örn: 1592"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 font-mono-tech font-bold focus:border-cyan-400"
              />
              <span className="text-slate-400 font-mono-tech">{currentQ.unit}</span>
            </div>
          )}

          {/* Hint Card on 1st wrong attempt */}
          {showHintMap[currentQ.id] && !showExplanationMap[currentQ.id] && (
            <div className="bg-amber-950/40 border border-amber-600/50 text-amber-200 p-3 rounded-lg text-xs flex items-start gap-2 animate-fadeIn">
              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">1. Yanlış Deneme İpucu: </span>
                {currentQ.hint}
              </div>
            </div>
          )}

          {/* Explanation Card when answered or 2nd wrong */}
          {showExplanationMap[currentQ.id] && (
            <div
              className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                (questionScores[currentQ.id] || 0) > 0
                  ? 'bg-emerald-950/50 border-emerald-700 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-700 text-rose-200'
              }`}
            >
              {(questionScores[currentQ.id] || 0) > 0 ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold mb-1">
                  {(questionScores[currentQ.id] || 0) > 0
                    ? `Doğru Cevap! (+${questionScores[currentQ.id]} Puan)`
                    : 'Yanlış Cevap (0 Puan)'}
                </div>
                <div className="leading-relaxed">{currentQ.explanation}</div>
              </div>
            </div>
          )}

          {/* Submit / Next Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-850">
            <span className="text-slate-400 text-xs">
              Mevcut Puan: <strong className="text-emerald-400 font-mono-tech">{totalScore}</strong> / 100
            </span>

            {!showExplanationMap[currentQ.id] ? (
              <button
                onClick={handleSubmitQuestion}
                className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg cursor-pointer transition shadow-md shadow-cyan-500/20"
              >
                Cevabı Onayla
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg cursor-pointer transition shadow-md shadow-emerald-500/20"
              >
                <span>{currentIdx < EXAM_QUESTIONS.length - 1 ? 'Sonraki Soru' : 'Sınavı Tamamla'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Exam Completion Certificate & Score Card */
        <div className="bg-slate-950 p-8 rounded-xl border border-slate-800 flex flex-col items-center gap-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/20">
            <Award className="w-9 h-9" />
          </div>

          <div>
            <span className="text-xs font-mono-tech uppercase tracking-widest text-cyan-400 font-bold">
              Resmi Değerlendirme Tamamlandı
            </span>
            <h3 className="text-2xl font-bold font-display text-slate-100 mt-1">
              Laboratuvar Sınav Sonuç Belgesi
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Elektrik ve Elektronik Laboratuvarı • Süzgeçler Uygulamalı Sınavı
            </p>
          </div>

          {/* Big Score Card */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md flex flex-col items-center gap-2">
            <span className="text-xs text-slate-400 font-mono-tech">Toplam Başarı Puanı</span>
            <div className="font-display font-black text-5xl text-emerald-400 glow-green tracking-wider">
              {totalScore} <span className="text-xl text-slate-500">/ 100</span>
            </div>
            <div className={`text-base font-bold mt-1 ${getLetterGrade(totalScore).color}`}>
              Harf Notu: {getLetterGrade(totalScore).grade}
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
              {getLetterGrade(totalScore).message}
            </p>
          </div>

          {/* Breakdown by questions */}
          <div className="w-full max-w-md bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-xs text-left font-mono-tech space-y-1.5">
            <div className="font-bold text-slate-300 border-b border-slate-800 pb-1 mb-2">
              Soru Bazında Puan Dağılımı:
            </div>
            {EXAM_QUESTIONS.map((q) => (
              <div key={q.id} className="flex justify-between items-center text-slate-400">
                <span className="truncate max-w-[240px]">• Soru {q.id} ({q.category.split('(')[0].trim()}):</span>
                <span className="font-bold text-slate-200">
                  {questionScores[q.id] || 0} / {q.points} Puan
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRestart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition border border-slate-700"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Sınavı Yeniden Başlat</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
