import React, { useState, useMemo } from 'react';
import { useLab } from '../../context/LabContext';
import { calculateFrequencyResponse, formatFrequency } from '../../utils/circuitPhysics';
import { LineChart, Crosshair, HelpCircle, RotateCw, Zap } from 'lucide-react';

export const BodePlot: React.FC = () => {
  const {
    activeCircuit,
    selectedResistorValue,
    selectedCapacitorValue,
    selectedInductorValue,
    generator,
    measurements,
    theoreticalCutoffHz,
    experimentalCutoffHz,
    runAutoFrequencySweep,
    isSweeping,
    setWhyModalTopic,
  } = useLab();

  const [showTheoretical, setShowTheoretical] = useState<boolean>(true);
  const [showExperimental, setShowExperimental] = useState<boolean>(true);
  const [showCutoffLine, setShowCutoffLine] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'MAGNITUDE' | 'PHASE'>('MAGNITUDE');
  const [hoveredCoord, setHoveredCoord] = useState<{ freq: number; db: number; phase: number } | null>(null);

  // SVG Dimensions & Margins
  const width = 800;
  const height = 400;
  const padLeft = 60;
  const padRight = 40;
  const padTop = 30;
  const padBottom = 50;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  // Logarithmic frequency bounds: 10 Hz (10^1) to 100 kHz (10^5)
  const minLogF = 1.0; // log10(10)
  const maxLogF = 5.0; // log10(100,000)

  // dB range: -40 dB to +5 dB
  const minDb = -40;
  const maxDb = 5;

  // Phase range: -100 deg to +100 deg
  const minPhase = -100;
  const maxPhase = 100;

  // Coordinate Mapping Functions
  const freqToX = (f: number): number => {
    if (f <= 0) f = 10;
    const logF = Math.log10(f);
    const fraction = (logF - minLogF) / (maxLogF - minLogF);
    return padLeft + fraction * chartW;
  };

  const xToFreq = (x: number): number => {
    const fraction = Math.max(0, Math.min(1, (x - padLeft) / chartW));
    const logF = minLogF + fraction * (maxLogF - minLogF);
    return Math.pow(10, logF);
  };

  const dbToY = (db: number): number => {
    const clamped = Math.max(minDb, Math.min(maxDb, db));
    const fraction = (clamped - minDb) / (maxDb - minDb);
    return padTop + chartH - fraction * chartH;
  };

  const phaseToY = (p: number): number => {
    const clamped = Math.max(minPhase, Math.min(maxPhase, p));
    const fraction = (clamped - minPhase) / (maxPhase - minPhase);
    return padTop + chartH - fraction * chartH;
  };

  const isRC = activeCircuit === 'RC_HIGH_PASS' || activeCircuit === 'RC_LOW_PASS';
  const cOrL = isRC ? selectedCapacitorValue : selectedInductorValue;

  // Generate 120 points for smooth theoretical curve
  const theoreticalPoints = useMemo(() => {
    const pts: { x: number; yDb: number; yPhase: number; freq: number; db: number; phase: number }[] = [];
    const count = 120;
    for (let i = 0; i <= count; i++) {
      const logF = minLogF + (i / count) * (maxLogF - minLogF);
      const f = Math.pow(10, logF);
      const resp = calculateFrequencyResponse(
        activeCircuit,
        f,
        generator.amplitudeVpp,
        selectedResistorValue,
        cOrL,
        { enableTolerance: false, enableInductorDCR: false, enableNoise: false, enable50OhmOutput: false }
      );
      pts.push({
        x: freqToX(f),
        yDb: dbToY(resp.gainDb),
        yPhase: phaseToY(resp.phaseDeg),
        freq: f,
        db: resp.gainDb,
        phase: resp.phaseDeg,
      });
    }
    return pts;
  }, [activeCircuit, selectedResistorValue, cOrL, generator.amplitudeVpp]);

  // Theoretical SVG Path
  const theoreticalPathD = useMemo(() => {
    return theoreticalPoints.reduce((acc, pt, idx) => {
      const y = activeTab === 'MAGNITUDE' ? pt.yDb : pt.yPhase;
      return idx === 0 ? `M ${pt.x} ${y}` : `${acc} L ${pt.x} ${y}`;
    }, '');
  }, [theoreticalPoints, activeTab]);

  // Experimental Points SVG Path
  const sortedMeasurements = useMemo(() => {
    return [...measurements].sort((a, b) => a.frequency - b.frequency);
  }, [measurements]);

  const experimentalPathD = useMemo(() => {
    if (sortedMeasurements.length === 0) return '';
    return sortedMeasurements.reduce((acc, m, idx) => {
      const x = freqToX(m.frequency);
      const y = activeTab === 'MAGNITUDE' ? dbToY(m.gainDb) : phaseToY(m.phaseDeg);
      return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
    }, '');
  }, [sortedMeasurements, activeTab]);

  // Calculate error percentage
  const errorPercent =
    experimentalCutoffHz && theoreticalCutoffHz > 0
      ? (Math.abs(experimentalCutoffHz - theoreticalCutoffHz) / theoreticalCutoffHz) * 100
      : null;

  // Handle Mouse Hover over SVG to read exact coordinates
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const svgX = (clientX / rect.width) * width;

    if (svgX >= padLeft && svgX <= padLeft + chartW) {
      const freq = xToFreq(svgX);
      const resp = calculateFrequencyResponse(
        activeCircuit,
        freq,
        generator.amplitudeVpp,
        selectedResistorValue,
        cOrL,
        { enableTolerance: false, enableInductorDCR: false, enableNoise: false, enable50OhmOutput: false }
      );
      setHoveredCoord({
        freq,
        db: resp.gainDb,
        phase: resp.phaseDeg,
      });
    } else {
      setHoveredCoord(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Chart Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <LineChart className="w-5 h-5 text-cyan-400" />
            <span>Bode Diyagramı ve Frekans Tepkisi Analizi</span>
          </h2>
          <p className="text-xs text-slate-400">
            Logaritmik frekans ekseninde kazanç (dB) ve faz açısı eğrileri.
          </p>
        </div>

        {/* View Switches */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tab Switcher: Magnitude / Phase */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('MAGNITUDE')}
              className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                activeTab === 'MAGNITUDE'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Kazanç |A(dB)|
            </button>
            <button
              onClick={() => setActiveTab('PHASE')}
              className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                activeTab === 'PHASE'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Faz Farkı Δφ (°)
            </button>
          </div>

          {/* Sweep Button */}
          <button
            onClick={() => runAutoFrequencySweep()}
            disabled={isSweeping}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition shadow-sm cursor-pointer"
          >
            {isSweeping ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isSweeping ? 'Taranıyor...' : 'Otomatik Tarama Yap'}</span>
          </button>
        </div>
      </div>

      {/* Toggles & Statistics Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showTheoretical}
              onChange={(e) => setShowTheoretical(e.target.checked)}
              className="accent-cyan-500 rounded"
            />
            <span className="w-3 h-1 bg-cyan-400 rounded-full inline-block" />
            <span className="text-slate-300 font-semibold">Teorik Eğri</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showExperimental}
              onChange={(e) => setShowExperimental(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span className="w-3 h-1 bg-amber-400 rounded-full inline-block" />
            <span className="text-slate-300 font-semibold">
              Deneysel Ölçümler ({measurements.length})
            </span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showCutoffLine}
              onChange={(e) => setShowCutoffLine(e.target.checked)}
              className="accent-rose-500 rounded"
            />
            <span className="w-3 h-1 bg-rose-400 rounded-full inline-block border-dashed" />
            <span className="text-slate-300 font-semibold">-3 dB Yarı Güç Çizgisi</span>
          </label>
        </div>

        {/* Cutoff comparison readout */}
        <div className="flex items-center gap-3 font-mono-tech">
          <div className="text-[11px]">
            <span className="text-slate-400">Teorik fc: </span>
            <span className="text-cyan-300 font-bold">
              {theoreticalCutoffHz.toFixed(1)} Hz
            </span>
          </div>

          <div className="text-[11px]">
            <span className="text-slate-400">Deneysel fc: </span>
            <span className="text-amber-300 font-bold">
              {experimentalCutoffHz ? `${experimentalCutoffHz.toFixed(1)} Hz` : 'Hesaplanıyor...'}
            </span>
          </div>

          {errorPercent !== null && (
            <div className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
              <span className="text-slate-400">Hata: </span>
              <span
                className={`font-bold ${
                  errorPercent < 5
                    ? 'text-emerald-400'
                    : errorPercent < 15
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                %{errorPercent.toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SVG Interactive Chart */}
      <div className="relative bg-slate-950 rounded-xl p-2 border border-slate-800 flex justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-4xl h-auto select-none font-mono-tech"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredCoord(null)}
        >
          {/* Chart Background */}
          <rect
            x={padLeft}
            y={padTop}
            width={chartW}
            height={chartH}
            fill="#090e17"
            stroke="#1e293b"
            strokeWidth="1.5"
          />

          {/* Decade Logarithmic Vertical Gridlines: 10Hz, 100Hz, 1kHz, 10kHz, 100kHz */}
          {[10, 100, 1000, 10000, 100000].map((f) => {
            const x = freqToX(f);
            return (
              <g key={`major_grid_${f}`}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + chartH}
                  stroke="#334155"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={padTop + chartH + 18}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {formatFrequency(f)}
                </text>
              </g>
            );
          })}

          {/* Sub-decade lines: 20, 30, 40, 50, 60, 70, 80, 90, 200, 500, etc. */}
          {[10, 100, 1000, 10000].flatMap((base) =>
            [2, 3, 4, 5, 6, 7, 8, 9].map((mult) => {
              const f = base * mult;
              const x = freqToX(f);
              return (
                <line
                  key={`sub_grid_${f}`}
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + chartH}
                  stroke="#1e293b"
                  strokeWidth="0.8"
                  strokeDasharray="2,3"
                />
              );
            })
          )}

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {activeTab === 'MAGNITUDE'
            ? [-40, -30, -20, -10, -3.01, 0].map((db) => {
                const y = dbToY(db);
                const isThreeDb = Math.abs(db - -3.01) < 0.1;
                return (
                  <g key={`y_grid_${db}`}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={padLeft + chartW}
                      y2={y}
                      stroke={isThreeDb ? '#f43f5e' : '#334155'}
                      strokeWidth={isThreeDb ? 1.5 : 1}
                      strokeDasharray={isThreeDb ? '6,4' : 'none'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3}
                      fill={isThreeDb ? '#f43f5e' : '#94a3b8'}
                      fontSize={isThreeDb ? '10' : '9'}
                      textAnchor="end"
                      fontWeight={isThreeDb ? 'bold' : 'normal'}
                    >
                      {isThreeDb ? '-3 dB' : `${db} dB`}
                    </text>
                  </g>
                );
              })
            : [-90, -45, 0, 45, 90].map((deg) => {
                const y = phaseToY(deg);
                return (
                  <g key={`y_phase_${deg}`}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={padLeft + chartW}
                      y2={y}
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3}
                      fill="#94a3b8"
                      fontSize="9"
                      textAnchor="end"
                    >
                      {deg}°
                    </text>
                  </g>
                );
              })}

          {/* Theoretical Curve */}
          {showTheoretical && (
            <path
              d={theoreticalPathD}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Experimental Curve & Points */}
          {showExperimental && experimentalPathD && (
            <path
              d={experimentalPathD}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeDasharray="4,3"
            />
          )}

          {showExperimental &&
            sortedMeasurements.map((m) => {
              const cx = freqToX(m.frequency);
              const cy = activeTab === 'MAGNITUDE' ? dbToY(m.gainDb) : phaseToY(m.phaseDeg);
              return (
                <g key={m.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="4.5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

          {/* Theoretical Cutoff Vertical Line */}
          {showCutoffLine && (
            <g>
              <line
                x1={freqToX(theoreticalCutoffHz)}
                y1={padTop}
                x2={freqToX(theoreticalCutoffHz)}
                y2={padTop + chartH}
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeDasharray="3,3"
              />
              <text
                x={freqToX(theoreticalCutoffHz)}
                y={padTop - 8}
                fill="#06b6d4"
                fontSize="9"
                fontWeight="bold"
                textAnchor="middle"
              >
                Teorik fc: {Math.round(theoreticalCutoffHz)} Hz
              </text>
            </g>
          )}

          {/* Experimental Cutoff Vertical Line */}
          {showCutoffLine && experimentalCutoffHz && (
            <g>
              <line
                x1={freqToX(experimentalCutoffHz)}
                y1={padTop}
                x2={freqToX(experimentalCutoffHz)}
                y2={padTop + chartH}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="4,2"
              />
              <text
                x={freqToX(experimentalCutoffHz)}
                y={padTop + 14}
                fill="#f59e0b"
                fontSize="9"
                fontWeight="bold"
                textAnchor="middle"
              >
                Deneysel fc: {Math.round(experimentalCutoffHz)} Hz
              </text>
            </g>
          )}

          {/* Hover Crosshair Cursor */}
          {hoveredCoord && (
            <g>
              <line
                x1={freqToX(hoveredCoord.freq)}
                y1={padTop}
                x2={freqToX(hoveredCoord.freq)}
                y2={padTop + chartH}
                stroke="#ffffff"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              <circle
                cx={freqToX(hoveredCoord.freq)}
                cy={activeTab === 'MAGNITUDE' ? dbToY(hoveredCoord.db) : phaseToY(hoveredCoord.phase)}
                r="5"
                fill="#ffffff"
                stroke="#06b6d4"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X Axis Title */}
          <text
            x={padLeft + chartW / 2}
            y={height - 8}
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="bold"
            textAnchor="middle"
          >
            Frekans f (Hz) [Logaritmik Ölçek]
          </text>

          {/* Y Axis Title */}
          <text
            x={15}
            y={padTop + chartH / 2}
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="bold"
            textAnchor="middle"
            transform={`rotate(-90 15 ${padTop + chartH / 2})`}
          >
            {activeTab === 'MAGNITUDE' ? 'Kazanç A(dB) = 20 log10(Vo/Vi)' : 'Faz Farkı Δφ (°)'}
          </text>
        </svg>

        {/* Floating Mouse Coordinates Pill */}
        {hoveredCoord && (
          <div className="absolute top-4 right-6 bg-slate-900/95 border border-cyan-500/60 text-slate-100 px-3 py-1.5 rounded-lg text-xs font-mono-tech shadow-xl flex items-center gap-3">
            <span className="text-cyan-300 font-bold">
              f: {formatFrequency(hoveredCoord.freq)}
            </span>
            <span className="text-amber-300 font-bold">
              Kazanç: {hoveredCoord.db.toFixed(2)} dB
            </span>
            <span className="text-emerald-300 font-bold">
              Faz: {hoveredCoord.phase.toFixed(1)}°
            </span>
          </div>
        )}
      </div>

      {/* Explanation Banner */}
      <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-slate-300">
            <strong>Yarı Güç Kuralı:</strong> Birinci derece süzgeçlerde kesim frekansı (fc), kazancın maksimum seviyesinden <strong>3 dB</strong> (veya gerilim genliğinin 1/√2 ≈ 0.7071 katına) düştüğü noktadır.
          </span>
        </div>
        <button
          onClick={() => setWhyModalTopic('half_power')}
          className="shrink-0 flex items-center gap-1 text-cyan-400 hover:underline font-semibold cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Detaylı Çıkarım</span>
        </button>
      </div>
    </div>
  );
};
