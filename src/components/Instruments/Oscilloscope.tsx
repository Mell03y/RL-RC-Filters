import React, { useEffect, useRef, useState } from 'react';
import { useLab } from '../../context/LabContext';
import {
  Tv,
  Pause,
  Play,
  Crosshair,
  Maximize2,
  BookmarkPlus,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

const VOLT_DIV_STEPS = [0.05, 0.1, 0.2, 0.5, 1.0, 2.0, 5.0, 10.0];
const TIME_DIV_STEPS = [
  0.00001, // 10 µs
  0.00002, // 20 µs
  0.00005, // 50 µs
  0.0001,  // 100 µs
  0.0002,  // 200 µs
  0.0005,  // 500 µs
  0.001,   // 1 ms
  0.002,   // 2 ms
  0.005,   // 5 ms
  0.01,    // 10 ms
  0.02,    // 20 ms
  0.05,    // 50 ms
];

export const Oscilloscope: React.FC = () => {
  const {
    generator,
    oscilloscope,
    setOscilloscope,
    currentResponse,
    circuitValidation,
    addCurrentMeasurement,
    unlockAchievement,
    setWhyModalTopic,
  } = useLab();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  // Auto-Scale (Auto-Set) button
  const handleAutoSet = () => {
    const f = Math.max(1, generator.frequency);
    const period = 1 / f;

    // We want roughly 2.5 cycles displayed over 10 divisions => timeDiv * 10 = 2.5 * period => timeDiv = period / 4
    const idealTimeDiv = period / 4;
    const closestTimeDiv = TIME_DIV_STEPS.reduce((prev, curr) =>
      Math.abs(curr - idealTimeDiv) < Math.abs(prev - idealTimeDiv) ? curr : prev
    );

    // CH1 Vpp:
    const idealVoltDiv1 = Math.max(0.05, (generator.amplitudeVpp / 4));
    const closestVoltDiv1 = VOLT_DIV_STEPS.reduce((prev, curr) =>
      Math.abs(curr - idealVoltDiv1) < Math.abs(prev - idealVoltDiv1) ? curr : prev
    );

    // CH2 Vpp:
    const vo = currentResponse.voutVpp;
    const idealVoltDiv2 = Math.max(0.05, vo > 0 ? vo / 4 : closestVoltDiv1);
    const closestVoltDiv2 = VOLT_DIV_STEPS.reduce((prev, curr) =>
      Math.abs(curr - idealVoltDiv2) < Math.abs(prev - idealVoltDiv2) ? curr : prev
    );

    setOscilloscope((prev) => ({
      ...prev,
      timeDiv: closestTimeDiv,
      voltDivCH1: closestVoltDiv1,
      voltDivCH2: closestVoltDiv2,
      posCH1: 0,
      posCH2: 0,
      horizontalShift: 0,
    }));

    unlockAchievement('scope_master');
  };

  // Render canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // 10 horizontal divisions, 8 vertical divisions
      const divX = width / 10;
      const divY = height / 8;
      const centerX = width / 2;
      const centerY = height / 2;

      // Clear dark phosphor green/black screen
      ctx.fillStyle = '#06130d';
      ctx.fillRect(0, 0, width, height);

      // Draw Grid Graticule
      ctx.strokeStyle = '#0e3822';
      ctx.lineWidth = 1;

      // Vertical grid lines
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(i * divX, 0);
        ctx.lineTo(i * divX, height);
        ctx.stroke();
      }

      // Horizontal grid lines
      for (let j = 0; j <= 8; j++) {
        ctx.beginPath();
        ctx.moveTo(0, j * divY);
        ctx.lineTo(width, j * divY);
        ctx.stroke();
      }

      // Sub-division ticks on center axes
      ctx.strokeStyle = '#1b5a39';
      ctx.lineWidth = 1.2;

      // Central axes
      ctx.beginPath();
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, height);
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // Tick marks on central X axis
      for (let i = 0; i <= 50; i++) {
        const x = i * (width / 50);
        const tickH = i % 5 === 0 ? 6 : 3;
        ctx.beginPath();
        ctx.moveTo(x, centerY - tickH);
        ctx.lineTo(x, centerY + tickH);
        ctx.stroke();
      }

      // Tick marks on central Y axis
      for (let j = 0; j <= 40; j++) {
        const y = j * (height / 40);
        const tickW = j % 5 === 0 ? 6 : 3;
        ctx.beginPath();
        ctx.moveTo(centerX - tickW, y);
        ctx.lineTo(centerX + tickW, y);
        ctx.stroke();
      }

      // If generator is ON and not paused, advance phase
      if (generator.outputOn && !oscilloscope.isPaused) {
        const dPhase = (2 * Math.PI * generator.frequency * 0.00035);
        phaseRef.current = (phaseRef.current + dPhase) % (2 * Math.PI);
      }

      const f = generator.frequency;
      const vinPeak = generator.amplitudeVpp / 2;
      const voutPeak = currentResponse.voutVpp / 2;
      const phaseShiftRad = (currentResponse.phaseDeg * Math.PI) / 180;

      // CH1 Waveform: Input Vin (Phosphor Green)
      if (oscilloscope.ch1On && generator.outputOn) {
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 8;
        ctx.beginPath();

        for (let px = 0; px < width; px++) {
          const divFromCenter = (px - centerX) / divX - oscilloscope.horizontalShift;
          const t = divFromCenter * oscilloscope.timeDiv;
          const angle = 2 * Math.PI * f * t - phaseRef.current;

          let v = 0;
          if (generator.waveform === 'sine') {
            v = vinPeak * Math.sin(angle);
          } else if (generator.waveform === 'square') {
            v = vinPeak * (Math.sin(angle) >= 0 ? 1 : -1);
          } else {
            // Triangle
            v = vinPeak * ((2 / Math.PI) * Math.asin(Math.sin(angle)));
          }

          const py = centerY - (v / oscilloscope.voltDivCH1) * divY - oscilloscope.posCH1 * divY;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // CH2 Waveform: Output Vout (Amber Yellow)
      if (oscilloscope.ch2On && circuitValidation.isValid && generator.outputOn) {
        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 8;
        ctx.beginPath();

        for (let px = 0; px < width; px++) {
          const divFromCenter = (px - centerX) / divX - oscilloscope.horizontalShift;
          const t = divFromCenter * oscilloscope.timeDiv;
          const angle = 2 * Math.PI * f * t + phaseShiftRad - phaseRef.current;

          let v = 0;
          if (generator.waveform === 'sine') {
            v = voutPeak * Math.sin(angle);
          } else if (generator.waveform === 'square') {
            v = voutPeak * (Math.sin(angle) >= 0 ? 1 : -1);
          } else {
            v = voutPeak * ((2 / Math.PI) * Math.asin(Math.sin(angle)));
          }

          const py = centerY - (v / oscilloscope.voltDivCH2) * divY - oscilloscope.posCH2 * divY;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Cursors Rendering
      if (oscilloscope.cursorsActive) {
        // Vertical Time Cursors
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);

        const cursorAX = centerX + oscilloscope.cursorTimeA * divX;
        const cursorBX = centerX + oscilloscope.cursorTimeB * divX;

        ctx.beginPath();
        ctx.moveTo(cursorAX, 0);
        ctx.lineTo(cursorAX, height);
        ctx.moveTo(cursorBX, 0);
        ctx.lineTo(cursorBX, height);
        ctx.stroke();

        // Horizontal Voltage Cursors
        ctx.strokeStyle = '#eab308';
        const cursorAY = centerY - oscilloscope.cursorVoltA * divY;
        const cursorBY = centerY - oscilloscope.cursorVoltB * divY;

        ctx.beginPath();
        ctx.moveTo(0, cursorAY);
        ctx.lineTo(width, cursorAY);
        ctx.moveTo(0, cursorBY);
        ctx.lineTo(width, cursorBY);
        ctx.stroke();

        ctx.setLineDash([]); // reset dash
      }

      if (isRunning) {
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    generator.frequency,
    generator.amplitudeVpp,
    generator.waveform,
    generator.outputOn,
    currentResponse.voutVpp,
    currentResponse.phaseDeg,
    circuitValidation.isValid,
    oscilloscope,
  ]);

  // Diagnostic warnings calculation
  const vinDivs = (generator.amplitudeVpp / 2) / oscilloscope.voltDivCH1;
  const voutDivs = (currentResponse.voutVpp / 2) / oscilloscope.voltDivCH2;
  const cyclesOnScreen = (oscilloscope.timeDiv * 10) * generator.frequency;

  const showClipping = vinDivs > 3.9 || voutDivs > 3.9;
  const showTooSmall = vinDivs < 0.3 && generator.outputOn;
  const showTooDense = cyclesOnScreen > 14;
  const showTooSparse = cyclesOnScreen < 0.6;

  // Format helper for Time/div
  const formatTimeDiv = (sec: number): string => {
    if (sec < 0.001) return `${(sec * 1e6).toFixed(0)} µs`;
    if (sec < 1) return `${(sec * 1e3).toFixed(1)} ms`;
    return `${sec} s`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Scope Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Tv className="w-5 h-5 text-emerald-400" />
          <h3 className="font-display font-bold text-slate-100 text-sm tracking-wide">
            TEKTRONIX DSO-4000 • İKİ KANALLI DİJİTAL OSİLOSKOP
          </h3>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoSet}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 cursor-pointer transition"
            title="Sinyale en uygun Volt/Div ve Time/Div ölçeklerini otomatik ayarlar"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>AUTO-SET</span>
          </button>

          <button
            onClick={() =>
              setOscilloscope((prev) => ({ ...prev, isPaused: !prev.isPaused }))
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              oscilloscope.isPaused
                ? 'bg-rose-500 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {oscilloscope.isPaused ? (
              <>
                <Play className="w-3.5 h-3.5" /> <span>DEVAM</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" /> <span>DURDUR</span>
              </>
            )}
          </button>

          <button
            onClick={() =>
              setOscilloscope((prev) => ({
                ...prev,
                cursorsActive: !prev.cursorsActive,
              }))
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              oscilloscope.cursorsActive
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
            title="Manuel zaman ve gerilim ölçüm imleçlerini açar"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>İmleçler</span>
          </button>

          <button
            onClick={() => addCurrentMeasurement()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition cursor-pointer"
            title="Ekranda okunan bu ölçüm sonucunu kalıcı tabloya kaydeder"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>Kaydet</span>
          </button>
        </div>
      </div>

      {/* Main Scope Viewport: Canvas on Left, Live Measurements on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Canvas Screen */}
        <div className="lg:col-span-8 flex flex-col gap-2">
          <div className="relative rounded-xl overflow-hidden border-2 border-slate-700 shadow-crt bg-black flex justify-center">
            <canvas
              ref={canvasRef}
              width={640}
              height={440}
              className="w-full h-auto block select-none"
            />

            {/* Screen Overlay Badges */}
            <div className="absolute top-2 left-3 flex items-center gap-3 text-[11px] font-mono-tech select-none pointer-events-none">
              <span className="text-[#00ff66] font-bold glow-green">
                CH1: {oscilloscope.voltDivCH1}V / Div
              </span>
              <span className="text-[#ffcc00] font-bold glow-amber">
                CH2: {oscilloscope.voltDivCH2}V / Div
              </span>
              <span className="text-cyan-300 font-bold glow-cyan">
                TB: {formatTimeDiv(oscilloscope.timeDiv)} / Div
              </span>
            </div>

            {/* Warning Message Pill if Signal is Clipped / Too Small */}
            {(showClipping || showTooSmall || showTooDense || showTooSparse) && (
              <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-amber-500/60 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 shadow-lg backdrop-blur-sm">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {showClipping && 'Sinyal ekran dışına taştı! Volt/Div değerini artırın.'}
                  {!showClipping && showTooSmall && 'Sinyal çok küçük! Volt/Div değerini azaltın.'}
                  {!showClipping && !showTooSmall && showTooDense && 'Sinyaller çok sıkışık! Time/Div değerini küçültün.'}
                  {!showClipping && !showTooSmall && !showTooDense && showTooSparse && 'Dalga çok geniş! Time/Div değerini büyütün.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Measurement HUD */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* CH1 Input Measurement Card */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-emerald-900/40 text-xs flex flex-col gap-1.5">
            <div className="flex items-center justify-between pb-1 border-b border-emerald-900/30">
              <div className="flex items-center gap-1.5 font-bold text-[#00ff66] glow-green font-mono-tech">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00ff66]" />
                <span>KANAL 1 (CH1 - Giriş Vi)</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono-tech">PROB 1X</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tech">
              <div>
                <span className="text-[10px] text-slate-400">Vpp (Tepe-Tepe):</span>
                <div className="text-slate-100 font-bold">
                  {generator.outputOn ? `${generator.amplitudeVpp.toFixed(2)} V` : '0.00 V'}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Vpeak (Tepe):</span>
                <div className="text-slate-100 font-bold">
                  {generator.outputOn ? `${(generator.amplitudeVpp / 2).toFixed(2)} V` : '0.00 V'}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Vrms:</span>
                <div className="text-slate-100 font-bold">
                  {generator.outputOn
                    ? `${(generator.amplitudeVpp / (2 * Math.SQRT2)).toFixed(2)} V`
                    : '0.00 V'}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Frekans (f):</span>
                <div className="text-emerald-300 font-bold">
                  {generator.outputOn ? `${generator.frequency} Hz` : '0 Hz'}
                </div>
              </div>
            </div>
          </div>

          {/* CH2 Output Measurement Card */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-amber-900/40 text-xs flex flex-col gap-1.5">
            <div className="flex items-center justify-between pb-1 border-b border-amber-900/30">
              <div className="flex items-center gap-1.5 font-bold text-[#ffcc00] glow-amber font-mono-tech">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffcc00]" />
                <span>KANAL 2 (CH2 - Çıkış Vo)</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono-tech">PROB 1X</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tech">
              <div>
                <span className="text-[10px] text-slate-400">Vpp (Tepe-Tepe):</span>
                <div className="text-slate-100 font-bold">
                  {currentResponse.voutVpp.toFixed(3)} V
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Vpeak (Tepe):</span>
                <div className="text-slate-100 font-bold">
                  {(currentResponse.voutVpp / 2).toFixed(3)} V
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Vrms:</span>
                <div className="text-slate-100 font-bold">
                  {(currentResponse.voutVpp / (2 * Math.SQRT2)).toFixed(3)} V
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Gerilim Kazancı (Av):</span>
                <div className="text-amber-300 font-bold">
                  {currentResponse.gainAv.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Transfer & Phase Analysis Card */}
          <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between pb-1 border-b border-slate-800">
              <span className="font-bold text-slate-200">Süzgeç Analizi:</span>
              <button
                onClick={() => setWhyModalTopic('phase_calculation')}
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Faz & dB Nedir?</span>
              </button>
            </div>

            <div className="space-y-1.5 font-mono-tech text-[11px]">
              <div className="flex justify-between items-center bg-slate-900/60 px-2 py-1 rounded">
                <span className="text-slate-400">Desibel Kazancı [A(dB)]:</span>
                <span
                  className={`font-bold ${
                    currentResponse.gainDb > -3.5 && currentResponse.gainDb < -2.5
                      ? 'text-rose-400 glow-amber'
                      : 'text-cyan-300'
                  }`}
                >
                  {currentResponse.gainDb.toFixed(2)} dB
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/60 px-2 py-1 rounded">
                <span className="text-slate-400">Faz Farkı (Δφ):</span>
                <span className="text-slate-200 font-bold">
                  {currentResponse.phaseDeg.toFixed(1)}°
                  <span className="text-[10px] text-slate-400 ml-1">
                    ({currentResponse.phaseDeg >= 0 ? 'Çıkış İleride' : 'Çıkış Geride'})
                  </span>
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/60 px-2 py-1 rounded">
                <span className="text-slate-400">Zaman Gecikmesi (Δt):</span>
                <span className="text-slate-200 font-bold">
                  {Math.abs(currentResponse.timeShiftMs).toFixed(3)} ms
                </span>
              </div>

              <div className="flex justify-between items-center bg-slate-900/60 px-2 py-1 rounded">
                <span className="text-slate-400">Güç Oranı (Pout/Pin):</span>
                <span className="text-slate-200 font-bold">
                  {Math.pow(currentResponse.gainAv, 2).toFixed(4)}
                  {Math.pow(currentResponse.gainAv, 2) > 0.45 &&
                    Math.pow(currentResponse.gainAv, 2) < 0.55 && (
                      <span className="text-emerald-400 font-bold ml-1">≈ 1/2 Yarı Güç!</span>
                    )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scope Physical Controls: Volt/Div & Time/Div Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs">
        {/* CH1 Volt/Div */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-bold text-emerald-400">
            <span>CH1 Volt/Div:</span>
            <span className="font-mono-tech">{oscilloscope.voltDivCH1} V/div</span>
          </div>
          <div className="flex items-center gap-1">
            {VOLT_DIV_STEPS.slice(0, 6).map((v) => (
              <button
                key={v}
                onClick={() =>
                  setOscilloscope((prev) => ({ ...prev, voltDivCH1: v }))
                }
                className={`flex-1 py-1 rounded text-[10px] font-mono-tech transition cursor-pointer ${
                  oscilloscope.voltDivCH1 === v
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-850 hover:bg-slate-800 text-slate-300'
                }`}
              >
                {v < 1 ? `${v * 1000}m` : `${v}V`}
              </button>
            ))}
          </div>
        </div>

        {/* CH2 Volt/Div */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-bold text-amber-400">
            <span>CH2 Volt/Div:</span>
            <span className="font-mono-tech">{oscilloscope.voltDivCH2} V/div</span>
          </div>
          <div className="flex items-center gap-1">
            {VOLT_DIV_STEPS.slice(0, 6).map((v) => (
              <button
                key={v}
                onClick={() =>
                  setOscilloscope((prev) => ({ ...prev, voltDivCH2: v }))
                }
                className={`flex-1 py-1 rounded text-[10px] font-mono-tech transition cursor-pointer ${
                  oscilloscope.voltDivCH2 === v
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-850 hover:bg-slate-800 text-slate-300'
                }`}
              >
                {v < 1 ? `${v * 1000}m` : `${v}V`}
              </button>
            ))}
          </div>
        </div>

        {/* Timebase Time/Div */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between font-bold text-cyan-400">
            <span>Timebase (Time/Div):</span>
            <span className="font-mono-tech">{formatTimeDiv(oscilloscope.timeDiv)}</span>
          </div>
          <div className="flex items-center gap-1">
            {[0.00005, 0.0001, 0.0002, 0.0005, 0.001, 0.002].map((t) => (
              <button
                key={t}
                onClick={() =>
                  setOscilloscope((prev) => ({ ...prev, timeDiv: t }))
                }
                className={`flex-1 py-1 rounded text-[10px] font-mono-tech transition cursor-pointer ${
                  oscilloscope.timeDiv === t
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-850 hover:bg-slate-800 text-slate-300'
                }`}
              >
                {formatTimeDiv(t)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
