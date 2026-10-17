import React, { useState } from 'react';
import { useLab } from '../../context/LabContext';
import { ComponentPin, PlacedComponent, JumperWire } from '../../types/electronics';
import {
  pinToString,
} from '../../utils/breadboardSolver';
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Wrench,
  HelpCircle,
  Trash2,
  Info,
} from 'lucide-react';

type ToolMode =
  | 'SELECT'
  | 'WIRE'
  | 'RESISTOR'
  | 'CAPACITOR'
  | 'INDUCTOR'
  | 'LEAD_GEN_PLUS'
  | 'LEAD_GEN_GND'
  | 'LEAD_CH1_PROBE'
  | 'LEAD_CH1_GND'
  | 'LEAD_CH2_PROBE'
  | 'LEAD_CH2_GND';

const WIRE_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ffffff', '#000000'];

export const BreadboardView: React.FC = () => {
  const {
    activeCircuit,
    components,
    setComponents,
    jumpers,
    setJumpers,
    leads,
    setLeads,
    circuitValidation,
    applyPresetCircuit,
    clearBreadboard,
    selectedResistorValue,
    setSelectedResistorValue,
    selectedCapacitorValue,
    setSelectedCapacitorValue,
    selectedInductorValue,
    setSelectedInductorValue,
    setWhyModalTopic,
  } = useLab();

  const [activeTool, setActiveTool] = useState<ToolMode>('SELECT');
  const [wireColor, setWireColor] = useState<string>('#3b82f6');
  const [firstPin, setFirstPin] = useState<ComponentPin | null>(null);
  const [hoveredPin, setHoveredPin] = useState<ComponentPin | null>(null);

  // Coordinate helper: converts pin (row, col) to SVG (x, y)
  const getPinCoords = (pin: ComponentPin): { x: number; y: number } => {
    // 30 rows horizontally or vertically. Let's do horizontal layout:
    // Rows 1 to 30 along X-axis: 40px to 880px
    // Y-axis has:
    // 25px: Top Rail + (tp)
    // 45px: Top Rail - (tm)
    // 75px: a
    // 95px: b
    // 115px: c
    // 135px: d
    // 155px: e
    // 175px: Divider groove
    // 195px: f
    // 215px: g
    // 235px: h
    // 255px: i
    // 275px: j
    // 305px: Bottom Rail + (bp)
    // 325px: Bottom Rail - (bm)

    const x = 50 + (pin.row - 1) * 28;

    const colYMap: Record<string, number> = {
      tp: 25,
      tm: 45,
      a: 80,
      b: 100,
      c: 120,
      d: 140,
      e: 160,
      f: 205,
      g: 225,
      h: 245,
      i: 265,
      j: 285,
      bp: 320,
      bm: 340,
    };

    const y = colYMap[pin.col] ?? 100;
    return { x, y };
  };

  const handlePinClick = (pin: ComponentPin) => {
    if (activeTool === 'LEAD_GEN_PLUS') {
      setLeads((prev) => ({ ...prev, generatorPlus: pin }));
      setActiveTool('SELECT');
      return;
    }
    if (activeTool === 'LEAD_GEN_GND') {
      setLeads((prev) => ({ ...prev, generatorGnd: pin }));
      setActiveTool('SELECT');
      return;
    }
    if (activeTool === 'LEAD_CH1_PROBE') {
      setLeads((prev) => ({ ...prev, ch1Probe: pin }));
      setActiveTool('SELECT');
      return;
    }
    if (activeTool === 'LEAD_CH1_GND') {
      setLeads((prev) => ({ ...prev, ch1Gnd: pin }));
      setActiveTool('SELECT');
      return;
    }
    if (activeTool === 'LEAD_CH2_PROBE') {
      setLeads((prev) => ({ ...prev, ch2Probe: pin }));
      setActiveTool('SELECT');
      return;
    }
    if (activeTool === 'LEAD_CH2_GND') {
      setLeads((prev) => ({ ...prev, ch2Gnd: pin }));
      setActiveTool('SELECT');
      return;
    }

    if (activeTool === 'WIRE' || activeTool === 'RESISTOR' || activeTool === 'CAPACITOR' || activeTool === 'INDUCTOR') {
      if (!firstPin) {
        setFirstPin(pin);
      } else {
        // Second pin clicked
        if (firstPin.row === pin.row && firstPin.col === pin.col) {
          // clicked same pin, cancel
          setFirstPin(null);
          return;
        }

        if (activeTool === 'WIRE') {
          const newJumper: JumperWire = {
            id: `wire_${Date.now()}`,
            from: firstPin,
            to: pin,
            color: wireColor,
          };
          setJumpers((prev) => [...prev, newJumper]);
        } else if (activeTool === 'RESISTOR') {
          // Remove existing resistor if only 1 allowed in target circuit or append
          const newComp: PlacedComponent = {
            id: `r_${Date.now()}`,
            type: 'resistor',
            value: selectedResistorValue,
            unitString: `${selectedResistorValue} Ω`,
            pinA: firstPin,
            pinB: pin,
            color: '#f59e0b',
          };
          setComponents((prev) => [...prev.filter((c) => c.type !== 'resistor'), newComp]);
        } else if (activeTool === 'CAPACITOR') {
          const newComp: PlacedComponent = {
            id: `c_${Date.now()}`,
            type: 'capacitor',
            value: selectedCapacitorValue,
            unitString: `${(selectedCapacitorValue * 1e9).toFixed(0)} nF`,
            pinA: firstPin,
            pinB: pin,
            color: '#38bdf8',
          };
          setComponents((prev) => [...prev.filter((c) => c.type !== 'capacitor'), newComp]);
        } else if (activeTool === 'INDUCTOR') {
          const newComp: PlacedComponent = {
            id: `l_${Date.now()}`,
            type: 'inductor',
            value: selectedInductorValue,
            unitString: `${(selectedInductorValue * 1e3).toFixed(0)} mH`,
            pinA: firstPin,
            pinB: pin,
            color: '#10b981',
            internalDcr: 18,
          };
          setComponents((prev) => [...prev.filter((c) => c.type !== 'inductor'), newComp]);
        }

        setFirstPin(null);
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-4">
      {/* Top Controls & Breadboard Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-400" />
            <span>2D Breadboard ve Devre Bağlantı Masası</span>
          </h2>
          <p className="text-xs text-slate-400">
            Devre elemanlarını ve jumper kablolarını deliklere bağlayın veya hazır devreyi inceleyin.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => applyPresetCircuit()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition shadow-sm cursor-pointer"
            title="Ders föyündeki doğru bağlantıları otomatik breadboard üzerine yerleştirir"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Hazır Devreyi Kur</span>
          </button>

          <button
            onClick={() => clearBreadboard()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer"
            title="Breadboard üzerindeki tüm eleman ve kabloları temizler"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Temizle</span>
          </button>
        </div>
      </div>

      {/* Component Drawers & Tool Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs">
        {/* Tool Modes */}
        <div className="lg:col-span-8 flex flex-wrap items-center gap-2">
          <span className="text-slate-400 font-semibold mr-1">İşlem Modu:</span>

          <button
            onClick={() => {
              setActiveTool('SELECT');
              setFirstPin(null);
            }}
            className={`px-2.5 py-1.5 rounded font-medium transition cursor-pointer ${
              activeTool === 'SELECT'
                ? 'bg-slate-700 text-white font-bold ring-1 ring-cyan-400'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Seç / İncele
          </button>

          <button
            onClick={() => {
              setActiveTool('WIRE');
              setFirstPin(null);
            }}
            className={`px-2.5 py-1.5 rounded font-medium flex items-center gap-1.5 transition cursor-pointer ${
              activeTool === 'WIRE'
                ? 'bg-blue-600 text-white font-bold ring-1 ring-blue-400'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full inline-block border border-white/40"
              style={{ backgroundColor: wireColor }}
            />
            <span>Kablo Bağla (Jumper)</span>
          </button>

          {/* Wire Color Chooser */}
          {activeTool === 'WIRE' && (
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded border border-slate-700">
              {WIRE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setWireColor(c)}
                  className={`w-4 h-4 rounded-full transition ${
                    wireColor === c ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}

          <button
            onClick={() => {
              setActiveTool('RESISTOR');
              setFirstPin(null);
            }}
            className={`px-2.5 py-1.5 rounded font-medium transition cursor-pointer ${
              activeTool === 'RESISTOR'
                ? 'bg-amber-600 text-white font-bold ring-1 ring-amber-400'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            + Direnç (R)
          </button>

          <button
            onClick={() => {
              setActiveTool('CAPACITOR');
              setFirstPin(null);
            }}
            className={`px-2.5 py-1.5 rounded font-medium transition cursor-pointer ${
              activeTool === 'CAPACITOR'
                ? 'bg-cyan-600 text-white font-bold ring-1 ring-cyan-400'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            + Kondansatör (C)
          </button>

          <button
            onClick={() => {
              setActiveTool('INDUCTOR');
              setFirstPin(null);
            }}
            className={`px-2.5 py-1.5 rounded font-medium transition cursor-pointer ${
              activeTool === 'INDUCTOR'
                ? 'bg-emerald-600 text-white font-bold ring-1 ring-emerald-400'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            + Bobin (L)
          </button>
        </div>

        {/* Lead Connectors */}
        <div className="lg:col-span-4 flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-slate-400 font-semibold mr-1">Problar:</span>
          <button
            onClick={() => setActiveTool('LEAD_GEN_PLUS')}
            className={`px-2 py-1 rounded text-[11px] font-mono-tech transition cursor-pointer ${
              activeTool === 'LEAD_GEN_PLUS'
                ? 'bg-rose-500 text-white font-bold'
                : 'bg-slate-900 text-rose-400 border border-rose-900/60'
            }`}
            title="Sinyal Jeneratörü (+) Giriş Probunu Bağla"
          >
            Gen (+)
          </button>
          <button
            onClick={() => setActiveTool('LEAD_GEN_GND')}
            className={`px-2 py-1 rounded text-[11px] font-mono-tech transition cursor-pointer ${
              activeTool === 'LEAD_GEN_GND'
                ? 'bg-slate-600 text-white font-bold'
                : 'bg-slate-900 text-slate-400 border border-slate-700'
            }`}
            title="Sinyal Jeneratörü (-) GND Toprak Probunu Bağla"
          >
            Gen (GND)
          </button>
          <button
            onClick={() => setActiveTool('LEAD_CH1_PROBE')}
            className={`px-2 py-1 rounded text-[11px] font-mono-tech transition cursor-pointer ${
              activeTool === 'LEAD_CH1_PROBE'
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-emerald-400 border border-emerald-900/60'
            }`}
            title="Osiloskop CH1 (+) Giriş Probunu Bağla"
          >
            CH1 (+)
          </button>
          <button
            onClick={() => setActiveTool('LEAD_CH2_PROBE')}
            className={`px-2 py-1 rounded text-[11px] font-mono-tech transition cursor-pointer ${
              activeTool === 'LEAD_CH2_PROBE'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-amber-400 border border-amber-900/60'
            }`}
            title="Osiloskop CH2 (+) Çıkış Probunu Bağla"
          >
            CH2 (+)
          </button>
        </div>
      </div>

      {/* Helper Banner for clicked pin */}
      {firstPin && (
        <div className="bg-cyan-950/60 border border-cyan-700/60 text-cyan-200 px-3 py-2 rounded-lg text-xs flex items-center justify-between animate-pulse">
          <span>
            📍 1. Bacak Seçildi: <strong>{pinToString(firstPin)}</strong>. Şimdi bağlamak istediğiniz 2. deliğe tıklayın.
          </span>
          <button
            onClick={() => setFirstPin(null)}
            className="text-cyan-400 hover:text-white underline cursor-pointer ml-3 font-semibold"
          >
            İptal
          </button>
        </div>
      )}

      {/* Component Values Selector Row */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-amber-400 font-bold">Direnç Değeri (R):</span>
          <select
            value={selectedResistorValue}
            onChange={(e) => setSelectedResistorValue(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:border-amber-400 font-mono-tech cursor-pointer"
          >
            <option value={100}>100 Ω</option>
            <option value={220}>220 Ω</option>
            <option value={330}>330 Ω</option>
            <option value={470}>470 Ω</option>
            <option value={1000}>1000 Ω (1 kΩ) [Standart]</option>
            <option value={2200}>2.2 kΩ</option>
            <option value={4700}>4.7 kΩ</option>
            <option value={10000}>10 kΩ</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-bold">Kapasitans Değeri (C):</span>
          <select
            value={selectedCapacitorValue}
            onChange={(e) => setSelectedCapacitorValue(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:border-cyan-400 font-mono-tech cursor-pointer"
          >
            <option value={10e-9}>10 nF</option>
            <option value={47e-9}>47 nF</option>
            <option value={100e-9}>100 nF (0.1 µF) [Standart]</option>
            <option value={220e-9}>220 nF</option>
            <option value={470e-9}>470 nF</option>
            <option value={1e-6}>1 µF</option>
            <option value={10e-6}>10 µF</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold">Endüktans Değeri (L):</span>
          <select
            value={selectedInductorValue}
            onChange={(e) => setSelectedInductorValue(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:border-emerald-400 font-mono-tech cursor-pointer"
          >
            <option value={10e-3}>10 mH</option>
            <option value={22e-3}>22 mH</option>
            <option value={47e-3}>47 mH</option>
            <option value={100e-3}>100 mH [Standart]</option>
            <option value={220e-3}>220 mH</option>
          </select>
        </div>
      </div>

      {/* SVG Interactive Breadboard Canvas */}
      <div className="overflow-x-auto bg-slate-950 rounded-xl p-2 border border-slate-800 flex justify-center">
        <svg
          viewBox="0 0 920 370"
          className="w-full max-w-4xl h-auto select-none font-mono-tech"
          style={{ minWidth: '780px' }}
        >
          {/* Breadboard Base White Plastic Body */}
          <rect
            x="20"
            y="10"
            width="880"
            height="350"
            rx="12"
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="3"
            filter="drop-shadow(0px 8px 16px rgba(0,0,0,0.4))"
          />

          {/* Top Power Rail Background Strip */}
          <rect x="35" y="18" width="850" height="36" rx="4" fill="#cbd5e1" opacity="0.6" />
          {/* Top Red (+) and Blue (-) Lines */}
          <line x1="45" y1="21" x2="875" y2="21" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6,4" />
          <text x="32" y="27" fill="#ef4444" fontSize="12" fontWeight="bold">+</text>
          <line x1="45" y1="50" x2="875" y2="50" stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="6,4" />
          <text x="32" y="52" fill="#3b82f6" fontSize="14" fontWeight="bold">-</text>

          {/* Center Divider Groove */}
          <rect x="35" y="177" width="850" height="15" rx="3" fill="#64748b" />
          <text x="440" y="188" fill="#cbd5e1" fontSize="9" textAnchor="middle" letterSpacing="3">
            CIRCUIT LAB BREADBOARD PRO
          </text>

          {/* Bottom Power Rail Background Strip */}
          <rect x="35" y="313" width="850" height="36" rx="4" fill="#cbd5e1" opacity="0.6" />
          <line x1="45" y1="316" x2="875" y2="316" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6,4" />
          <text x="32" y="322" fill="#ef4444" fontSize="12" fontWeight="bold">+</text>
          <line x1="45" y1="345" x2="875" y2="345" stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="6,4" />
          <text x="32" y="347" fill="#3b82f6" fontSize="14" fontWeight="bold">-</text>

          {/* Row Column Labels */}
          {['a', 'b', 'c', 'd', 'e'].map((letter, idx) => (
            <text key={letter} x="38" y={84 + idx * 20} fill="#64748b" fontSize="10" fontWeight="bold">
              {letter}
            </text>
          ))}
          {['f', 'g', 'h', 'i', 'j'].map((letter, idx) => (
            <text key={letter} x="38" y={209 + idx * 20} fill="#64748b" fontSize="10" fontWeight="bold">
              {letter}
            </text>
          ))}

          {/* Row Numbers: 1 to 30 */}
          {Array.from({ length: 30 }, (_, i) => i + 1).map((r) => {
            const x = 50 + (r - 1) * 28;
            return (
              <g key={`num_${r}`}>
                {r % 5 === 0 && (
                  <>
                    <text x={x} y="70" fill="#64748b" fontSize="9" textAnchor="middle" fontWeight="bold">
                      {r}
                    </text>
                    <text x={x} y="300" fill="#64748b" fontSize="9" textAnchor="middle" fontWeight="bold">
                      {r}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Breadboard Holes (Pins) */}
          {Array.from({ length: 30 }, (_, rIdx) => {
            const row = rIdx + 1;
            const cols: ComponentPin['col'][] = [
              'tp', 'tm',
              'a', 'b', 'c', 'd', 'e',
              'f', 'g', 'h', 'i', 'j',
              'bp', 'bm'
            ];

            return (
              <g key={`row_${row}`}>
                {cols.map((col) => {
                  const pin: ComponentPin = { row, col };
                  const coords = getPinCoords(pin);
                  const isHovered = hoveredPin?.row === row && hoveredPin?.col === col;
                  const isFirstSelected = firstPin?.row === row && firstPin?.col === col;

                  return (
                    <g
                      key={`pin_${col}_${row}`}
                      className="cursor-pointer"
                      onClick={() => handlePinClick(pin)}
                      onMouseEnter={() => setHoveredPin(pin)}
                      onMouseLeave={() => setHoveredPin(null)}
                    >
                      <circle
                        cx={coords.x}
                        cy={coords.y}
                        r={isFirstSelected ? 6 : isHovered ? 5.5 : 3.8}
                        fill={isFirstSelected ? '#06b6d4' : isHovered ? '#38bdf8' : '#1e293b'}
                        stroke={isFirstSelected ? '#ffffff' : '#475569'}
                        strokeWidth={isFirstSelected ? 2 : 1}
                      />
                      {/* Inner metallic contact hole */}
                      <circle
                        cx={coords.x}
                        cy={coords.y}
                        r="1.5"
                        fill="#0f172a"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Placed Components (Resistor, Capacitor, Inductor) */}
          {components.map((c) => {
            const pA = getPinCoords(c.pinA);
            const pB = getPinCoords(c.pinB);
            const midX = (pA.x + pB.x) / 2;
            const midY = (pA.y + pB.y) / 2;

            if (c.type === 'resistor') {
              return (
                <g key={c.id}>
                  {/* Lead wires */}
                  <line x1={pA.x} y1={pA.y} x2={midX} y2={midY} stroke="#94a3b8" strokeWidth="2.5" />
                  <line x1={midX} y1={midY} x2={pB.x} y2={pB.y} stroke="#94a3b8" strokeWidth="2.5" />
                  {/* Resistor body (beige/tan ceramic) */}
                  <rect
                    x={midX - 16}
                    y={midY - 7}
                    width="32"
                    height="14"
                    rx="4"
                    fill="#fef08a"
                    stroke="#ca8a04"
                    strokeWidth="1.5"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
                  />
                  {/* Color Bands for 1k standard or general */}
                  <rect x={midX - 10} y={midY - 7} width="3" height="14" fill="#92400e" />
                  <rect x={midX - 4} y={midY - 7} width="3" height="14" fill="#000000" />
                  <rect x={midX + 2} y={midY - 7} width="3" height="14" fill="#dc2626" />
                  <rect x={midX + 8} y={midY - 7} width="3" height="14" fill="#eab308" />
                  {/* Value tag */}
                  <text
                    x={midX}
                    y={midY - 10}
                    fill="#0f172a"
                    fontSize="9"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="bg-white/80"
                  >
                    {c.unitString}
                  </text>
                </g>
              );
            }

            if (c.type === 'capacitor') {
              return (
                <g key={c.id}>
                  {/* Lead wires */}
                  <line x1={pA.x} y1={pA.y} x2={midX} y2={midY} stroke="#94a3b8" strokeWidth="2.5" />
                  <line x1={midX} y1={midY} x2={pB.x} y2={pB.y} stroke="#94a3b8" strokeWidth="2.5" />
                  {/* Blue film capacitor box or ceramic disc */}
                  <rect
                    x={midX - 12}
                    y={midY - 10}
                    width="24"
                    height="20"
                    rx="3"
                    fill="#0284c7"
                    stroke="#0369a1"
                    strokeWidth="1.5"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    fill="#ffffff"
                    fontSize="8"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {c.unitString}
                  </text>
                </g>
              );
            }

            if (c.type === 'inductor') {
              return (
                <g key={c.id}>
                  {/* Lead wires */}
                  <line x1={pA.x} y1={pA.y} x2={midX} y2={midY} stroke="#94a3b8" strokeWidth="2.5" />
                  <line x1={midX} y1={midY} x2={pB.x} y2={pB.y} stroke="#94a3b8" strokeWidth="2.5" />
                  {/* Cylindrical toroid or choke coil */}
                  <rect
                    x={midX - 16}
                    y={midY - 8}
                    width="32"
                    height="16"
                    rx="6"
                    fill="#15803d"
                    stroke="#166534"
                    strokeWidth="1.5"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
                  />
                  {/* Copper turns indication */}
                  <line x1={midX - 8} y1={midY - 8} x2={midX - 8} y2={midY + 8} stroke="#d97706" strokeWidth="2" />
                  <line x1={midX} y1={midY - 8} x2={midX} y2={midY + 8} stroke="#d97706" strokeWidth="2" />
                  <line x1={midX + 8} y1={midY - 8} x2={midX + 8} y2={midY + 8} stroke="#d97706" strokeWidth="2" />
                  <text
                    x={midX}
                    y={midY - 11}
                    fill="#0f172a"
                    fontSize="9"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {c.unitString}
                  </text>
                </g>
              );
            }

            return null;
          })}

          {/* Jumper Wires */}
          {jumpers.map((j) => {
            const pA = getPinCoords(j.from);
            const pB = getPinCoords(j.to);
            // Curved path arc
            const dx = pB.x - pA.x;
            const dy = pB.y - pA.y;
            const cx = (pA.x + pB.x) / 2 - dy * 0.25;
            const cy = (pA.y + pB.y) / 2 + dx * 0.25;

            return (
              <g key={j.id}>
                {/* Wire shadow */}
                <path
                  d={`M ${pA.x} ${pA.y} Q ${cx} ${cy + 4} ${pB.x} ${pB.y}`}
                  fill="none"
                  stroke="rgba(0,0,0,0.35)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Jumper insulation */}
                <path
                  d={`M ${pA.x} ${pA.y} Q ${cx} ${cy} ${pB.x} ${pB.y}`}
                  fill="none"
                  stroke={j.color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* End terminals */}
                <circle cx={pA.x} cy={pA.y} r="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
                <circle cx={pB.x} cy={pB.y} r="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
              </g>
            );
          })}

          {/* External Instrument Probes / Lead Pins */}
          {leads.generatorPlus && (
            <LeadMarker pin={leads.generatorPlus} coords={getPinCoords(leads.generatorPlus)} label="GEN (+)" color="#ef4444" />
          )}
          {leads.generatorGnd && (
            <LeadMarker pin={leads.generatorGnd} coords={getPinCoords(leads.generatorGnd)} label="GEN (GND)" color="#475569" />
          )}
          {leads.ch1Probe && (
            <LeadMarker pin={leads.ch1Probe} coords={getPinCoords(leads.ch1Probe)} label="OSC CH1" color="#10b981" />
          )}
          {leads.ch2Probe && (
            <LeadMarker pin={leads.ch2Probe} coords={getPinCoords(leads.ch2Probe)} label="OSC CH2" color="#f59e0b" />
          )}
        </svg>
      </div>

      {/* Electrical Validation & Short Circuit Diagnostic Banner */}
      <div
        className={`p-3.5 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs ${
          circuitValidation.isValid
            ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200'
            : circuitValidation.isShortCircuit
            ? 'bg-rose-950/50 border-rose-600 text-rose-200'
            : 'bg-amber-950/40 border-amber-700/60 text-amber-200'
        }`}
      >
        <div className="flex items-start gap-3">
          {circuitValidation.isValid ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-bold text-sm">
              {circuitValidation.isValid
                ? 'Devre Bağlantısı Başarılı: Hesaplama Motoru Aktif!'
                : circuitValidation.message}
            </div>
            <div className="text-[11px] opacity-90 mt-0.5 space-y-0.5">
              {circuitValidation.details.map((d, i) => (
                <div key={i}>• {d}</div>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => setWhyModalTopic('filter_theory')}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <span>Filtre Mantığını Öğren</span>
        </button>
      </div>
    </div>
  );
};

// Probe Marker helper for SVG
const LeadMarker: React.FC<{
  pin: ComponentPin;
  coords: { x: number; y: number };
  label: string;
  color: string;
}> = ({ coords, label, color }) => {
  return (
    <g>
      {/* Probe wire lead coming down */}
      <line x1={coords.x} y1={coords.y - 25} x2={coords.x} y2={coords.y} stroke={color} strokeWidth="2.5" />
      <circle cx={coords.x} cy={coords.y} r="4" fill={color} stroke="#ffffff" strokeWidth="1.5" />
      {/* Label Badge */}
      <rect
        x={coords.x - 24}
        y={coords.y - 38}
        width="48"
        height="14"
        rx="3"
        fill={color}
        stroke="#ffffff"
        strokeWidth="1"
      />
      <text
        x={coords.x}
        y={coords.y - 27}
        fill="#ffffff"
        fontSize="7.5"
        fontWeight="bold"
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
};
