import React from 'react';
import { useLab } from '../../context/LabContext';
import {
  Trophy,
  Award,
  CheckCircle2,
  Lock,
  RotateCcw,
  Sparkles,
  Calendar,
} from 'lucide-react';

export const ProgressTracker: React.FC = () => {
  const { achievements, lastExamScore, measurements, clearMeasurements } = useLab();

  const unlockedCount = achievements.filter((a) => a.unlockedAt !== null).length;
  const progressPercent = Math.round((unlockedCount / achievements.length) * 100);

  const handleResetProgress = () => {
    if (
      window.confirm(
        'Tüm ilerleme verilerini ve kaydedilen ölçüm tablolarını sıfırlamak istediğinizden emin misiniz?'
      )
    ) {
      localStorage.removeItem('circuit_lab_measurements_v1');
      localStorage.removeItem('circuit_lab_achievements_v1');
      localStorage.removeItem('circuit_lab_exam_v1');
      window.location.reload();
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Laboratuvar İlerleme Durumu ve Akademik Rozetler</span>
          </h2>
          <p className="text-xs text-slate-400">
            Kazanılan rozetler, tamamlanan deneyler ve tarayıcıda kalıcı olarak saklanan başarılar.
          </p>
        </div>

        <button
          onClick={handleResetProgress}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Tüm Verileri Sıfırla</span>
        </button>
      </div>

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-lg">
            ⚡
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono-tech">
              Kayıtlı Ölçümler
            </span>
            <div className="text-xl font-bold font-mono-tech text-slate-100">
              {measurements.length} Veri Noktası
            </div>
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">
            🎓
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono-tech">
              En İyi Sınav Skoru
            </span>
            <div className="text-xl font-bold font-mono-tech text-emerald-400">
              {lastExamScore !== null ? `${lastExamScore} / 100` : 'Henüz Girilmedi'}
            </div>
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
            🏆
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono-tech">
              Açılan Rozetler
            </span>
            <div className="text-xl font-bold font-mono-tech text-amber-400">
              {unlockedCount} / {achievements.length} (%{progressPercent})
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-slate-300">Genel Laboratuvar Yetkinliği:</span>
          <span className="text-cyan-400 font-mono-tech">%{progressPercent} Tamamlandı</span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-3 border border-slate-800 overflow-hidden">
          <div
            className="bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 h-full transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {achievements.map((item) => {
          const isUnlocked = item.unlockedAt !== null;
          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border flex items-start gap-3 transition ${
                isUnlocked
                  ? 'bg-slate-950 border-emerald-800/60 shadow-lg shadow-emerald-500/5'
                  : 'bg-slate-950/40 border-slate-850 opacity-60'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  isUnlocked
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-900 text-slate-500 border border-slate-800'
                }`}
              >
                {item.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4
                    className={`font-bold text-xs truncate ${
                      isUnlocked ? 'text-slate-100' : 'text-slate-400'
                    }`}
                  >
                    {item.title}
                  </h4>
                  {isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-1" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  )}
                </div>

                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  {item.description}
                </p>

                {isUnlocked && (
                  <div className="text-[10px] text-emerald-400/80 font-mono-tech mt-2 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Kazanıldı: {item.unlockedAt}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
