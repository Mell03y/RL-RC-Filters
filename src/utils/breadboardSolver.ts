import {
  CircuitType,
  CircuitValidationResult,
  ComponentPin,
  ExternalLeadConnection,
  JumperWire,
  PlacedComponent,
} from '../types/electronics';

// Disjoint Set (Union-Find) to group electrically connected breadboard holes
class DisjointSet {
  parent: Map<string, string> = new Map();

  find(item: string): string {
    if (!this.parent.has(item)) {
      this.parent.set(item, item);
      return item;
    }
    const p = this.parent.get(item)!;
    if (p === item) return item;
    const root = this.find(p);
    this.parent.set(item, root);
    return root;
  }

  union(a: string, b: string) {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) {
      this.parent.set(rootA, rootB);
    }
  }

  areConnected(a: string, b: string): boolean {
    return this.find(a) === this.find(b);
  }
}

/**
 * Returns the base electrical node name of a pin on an un-jumpered breadboard.
 * - Rows 1-30 columns a,b,c,d,e share node "ROW_TOP_{row}"
 * - Rows 1-30 columns f,g,h,i,j share node "ROW_BOT_{row}"
 * - Top rails: "RAIL_TOP_PLUS", "RAIL_TOP_MINUS"
 * - Bottom rails: "RAIL_BOT_PLUS", "RAIL_BOT_MINUS"
 */
export function getBaseNode(pin: ComponentPin): string {
  if (pin.col === 'tp') return 'RAIL_TOP_PLUS';
  if (pin.col === 'tm') return 'RAIL_TOP_MINUS';
  if (pin.col === 'bp') return 'RAIL_BOT_PLUS';
  if (pin.col === 'bm') return 'RAIL_BOT_MINUS';

  if (['a', 'b', 'c', 'd', 'e'].includes(pin.col)) {
    return `ROW_TOP_${pin.row}`;
  }
  return `ROW_BOT_${pin.row}`;
}

export function pinToString(pin: ComponentPin | null): string {
  if (!pin) return 'Bağlı Değil';
  if (pin.col === 'tp') return `Üst (+) Ray delik ${pin.row}`;
  if (pin.col === 'tm') return `Üst (-) Ray delik ${pin.row}`;
  if (pin.col === 'bp') return `Alt (+) Ray delik ${pin.row}`;
  if (pin.col === 'bm') return `Alt (-) GND Ray delik ${pin.row}`;
  return `${pin.col.toUpperCase()}${pin.row}`;
}

export function solveCircuitTopology(
  targetType: CircuitType,
  components: PlacedComponent[],
  jumpers: JumperWire[],
  leads: ExternalLeadConnection
): CircuitValidationResult {
  const details: string[] = [];

  // Check instrument leads
  if (!leads.generatorPlus || !leads.generatorGnd) {
    return {
      isValid: false,
      detectedType: null,
      message: 'Fonksiyon jeneratörü bağlantısı eksik.',
      details: ['Sinyal Jeneratörünün (+) ve GND (Toprak) uçlarını breadboarda bağlayın.'],
      isShortCircuit: false,
      nodeCount: 0,
    };
  }

  if (!leads.ch1Probe || !leads.ch1Gnd) {
    details.push('İpucu: Osiloskop CH1 ucu girişi izlemek için bağlanmalı.');
  }

  if (!leads.ch2Probe || !leads.ch2Gnd) {
    details.push('İpucu: Osiloskop CH2 ucu çıkışı izlemek için bağlanmalı.');
  }

  // Build electrical network with DisjointSet
  const dsu = new DisjointSet();

  // 1. Connect jumper wires
  for (const j of jumpers) {
    dsu.union(getBaseNode(j.from), getBaseNode(j.to));
  }

  // 2. Check for short circuits in components
  for (const c of components) {
    const nodeA = getBaseNode(c.pinA);
    const nodeB = getBaseNode(c.pinB);
    if (dsu.areConnected(nodeA, nodeB)) {
      return {
        isValid: false,
        detectedType: null,
        message: `Kısa Devre Uyarısı: ${c.type === 'resistor' ? 'Direnç' : c.type === 'capacitor' ? 'Kondansatör' : 'Bobin'} bacakları aynı elektriksel düğüme bağlı!`,
        details: [
          `Elemanın iki ucu da (${pinToString(c.pinA)} ve ${pinToString(c.pinB)}) aynı hat üzerinde olduğu için akım üzerinden akmaz.`,
          'Elemanın bir bacağını farklı bir satıra veya raya taşıyın.',
        ],
        isShortCircuit: true,
        nodeCount: 0,
      };
    }
  }

  // Check generator short circuit
  const genPlusNode = getBaseNode(leads.generatorPlus);
  const genGndNode = getBaseNode(leads.generatorGnd);

  if (dsu.areConnected(genPlusNode, genGndNode)) {
    return {
      isValid: false,
      detectedType: null,
      message: 'Tehlike: Fonksiyon jeneratörünün (+) ve (-) uçları kısa devre edilmiş!',
      details: ['Jeneratör çıkışını doğrudan toprağa bağlamayın.'],
      isShortCircuit: true,
      nodeCount: 1,
    };
  }

  // Find components
  const resistor = components.find((c) => c.type === 'resistor');
  const capacitor = components.find((c) => c.type === 'capacitor');
  const inductor = components.find((c) => c.type === 'inductor');

  // Ground node is genGndNode
  const isGnd = (pin: ComponentPin) => dsu.areConnected(getBaseNode(pin), genGndNode);
  const isVin = (pin: ComponentPin) => dsu.areConnected(getBaseNode(pin), genPlusNode);

  // Validate according to target filter type
  if (targetType === 'RC_HIGH_PASS') {
    if (!resistor || !capacitor) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Devre elemanları eksik: Bir direnç ve bir kondansatör gereklidir.',
        details: ['Çekmeceden 1 adet Direnç ve 1 adet Kondansatör sürükleyin.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    // RC High-Pass topology:
    // Vin -> Capacitor -> Vout node -> Resistor -> GND
    // Vout is measured across Resistor
    const cPinA_isVin = isVin(capacitor.pinA);
    const cPinB_isVin = isVin(capacitor.pinB);

    if (!cPinA_isVin && !cPinB_isVin) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Kondansatörün bir ucu sinyal jeneratörü girişine (Vin) bağlı olmalıdır.',
        details: ['RC Yüksek Geçiren filtrede giriş sinyali ilk olarak kondansatöre girmelidir.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const cVoutPin = cPinA_isVin ? capacitor.pinB : capacitor.pinA;
    const cVoutNode = getBaseNode(cVoutPin);

    // Resistor must be between cVoutNode and GND
    const rPinA_isVout = dsu.areConnected(getBaseNode(resistor.pinA), cVoutNode);
    const rPinB_isVout = dsu.areConnected(getBaseNode(resistor.pinB), cVoutNode);

    if (!rPinA_isVout && !rPinB_isVout) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direnç ile kondansatörün seri bağlantı düğümü (Vout) eksik veya kopuk.',
        details: ['Kondansatörün çıkış bacağı ile direncin bir bacağı aynı hatta bağlanmalıdır.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const rGndPin = rPinA_isVout ? resistor.pinB : resistor.pinA;
    if (!isGnd(rGndPin)) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direncin diğer bacağı devre toprağına (GND) bağlı olmalıdır.',
        details: ['Direncin boşta kalan bacağını (-) GND rayına veya jeneratör toprağına bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    // Check scope CH2 probe on Vout
    if (leads.ch2Probe && !dsu.areConnected(getBaseNode(leads.ch2Probe), cVoutNode)) {
      details.push('Dikkat: Osiloskop CH2 probu çıkış düğümüne (direnç üzeri) bağlanmalı.');
    }

    return {
      isValid: true,
      detectedType: 'RC_HIGH_PASS',
      message: 'Mükemmel! RC Yüksek Geçiren Süzgeç devresi doğru bağlandı.',
      details: [
        'Kondansatör serisi ve toprağa bağlı direnç doğru.',
        'Düşük frekanslarda C açık devre gibi davranıp sinyali keser.',
        'Yüksek frekanslarda C kısa devre gibi davranarak sinyali çıkışa iletir.',
      ],
      isShortCircuit: false,
      nodeCount: 3,
    };
  }

  if (targetType === 'RC_LOW_PASS') {
    if (!resistor || !capacitor) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Devre elemanları eksik: Bir direnç ve bir kondansatör gereklidir.',
        details: ['Çekmeceden 1 adet Direnç ve 1 adet Kondansatör bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    // RC Low-Pass topology:
    // Vin -> Resistor -> Vout node -> Capacitor -> GND
    const rPinA_isVin = isVin(resistor.pinA);
    const rPinB_isVin = isVin(resistor.pinB);

    if (!rPinA_isVin && !rPinB_isVin) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direncin bir ucu sinyal jeneratörü girişine (Vin) bağlı olmalıdır.',
        details: ['RC Alçak Geçiren filtrede giriş ilk olarak direnç üzerinden devrelenir.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const rVoutPin = rPinA_isVin ? resistor.pinB : resistor.pinA;
    const rVoutNode = getBaseNode(rVoutPin);

    // Capacitor must be between rVoutNode and GND
    const cPinA_isVout = dsu.areConnected(getBaseNode(capacitor.pinA), rVoutNode);
    const cPinB_isVout = dsu.areConnected(getBaseNode(capacitor.pinB), rVoutNode);

    if (!cPinA_isVout && !cPinB_isVout) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Kondansatör ile direncin çıkış düğümü (Vout) bağlı değil.',
        details: ['Direncin çıkış bacağı ile kondansatörün bir ucu ortak hatta olmalıdır.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const cGndPin = cPinA_isVout ? capacitor.pinB : capacitor.pinA;
    if (!isGnd(cGndPin)) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Kondansatörün diğer ucu devre toprağına (GND) bağlı olmalıdır.',
        details: ['Kondansatörün topraklama bacağını (-) GND rayına bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    return {
      isValid: true,
      detectedType: 'RC_LOW_PASS',
      message: 'Mükemmel! RC Alçak Geçiren Süzgeç devresi doğru bağlandı.',
      details: [
        'Direnç serisi ve toprağa bağlı paralel kondansatör doğru.',
        'Düşük frekanslarda C açık devre gibi davranıp çıkışta tam gerilim üretir.',
        'Yüksek frekanslarda C sinyali toprağa şöntler ve çıkış genliği düşer.',
      ],
      isShortCircuit: false,
      nodeCount: 3,
    };
  }

  if (targetType === 'RL_LOW_PASS') {
    if (!resistor || !inductor) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Devre elemanları eksik: Bir direnç ve bir bobin (L) gereklidir.',
        details: ['Envanterden 1 adet Bobin ve 1 adet Direnç yerleştirin.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    // RL Low-Pass topology:
    // Vin -> Inductor -> Vout node -> Resistor -> GND
    const lPinA_isVin = isVin(inductor.pinA);
    const lPinB_isVin = isVin(inductor.pinB);

    if (!lPinA_isVin && !lPinB_isVin) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Bobinin bir ucu sinyal jeneratörü girişine (Vin) bağlı olmalıdır.',
        details: ['RL Alçak Geçiren filtrede giriş sinyali ilk olarak bobine (L) girmelidir.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const lVoutPin = lPinA_isVin ? inductor.pinB : inductor.pinA;
    const lVoutNode = getBaseNode(lVoutPin);

    const rPinA_isVout = dsu.areConnected(getBaseNode(resistor.pinA), lVoutNode);
    const rPinB_isVout = dsu.areConnected(getBaseNode(resistor.pinB), lVoutNode);

    if (!rPinA_isVout && !rPinB_isVout) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Bobin ile direncin ortak çıkış düğümü (Vout) bağlı değil.',
        details: ['Bobinin çıkışı ile direncin bir ucu elektriksel olarak bağlanmalıdır.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const rGndPin = rPinA_isVout ? resistor.pinB : resistor.pinA;
    if (!isGnd(rGndPin)) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direncin diğer ucu devre toprağına (GND) bağlı olmalıdır.',
        details: ['Direncin bacağını GND rayına bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    return {
      isValid: true,
      detectedType: 'RL_LOW_PASS',
      message: 'Tebrikler! RL Alçak Geçiren Süzgeç devresi doğru bağlandı.',
      details: [
        'Bobin serisi ve direnç topraklaması kusursuz.',
        'Düşük frekansta bobin kısa devre (XL ≈ 0) davranarak sinyali geçirir.',
        'Yüksek frekansta bobinin reaktansı (XL = 2πfL) artarak akımı engeller.',
      ],
      isShortCircuit: false,
      nodeCount: 3,
    };
  }

  if (targetType === 'RL_HIGH_PASS') {
    if (!resistor || !inductor) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Devre elemanları eksik: Bir direnç ve bir bobin gereklidir.',
        details: ['Envanterden 1 adet Direnç ve 1 adet Bobin yerleştirin.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    // RL High-Pass topology:
    // Vin -> Resistor -> Vout node -> Inductor -> GND
    const rPinA_isVin = isVin(resistor.pinA);
    const rPinB_isVin = isVin(resistor.pinB);

    if (!rPinA_isVin && !rPinB_isVin) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direncin bir ucu sinyal jeneratörü girişine (Vin) bağlı olmalıdır.',
        details: ['RL Yüksek Geçiren devrede sinyal ilk olarak dirençten geçer.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const rVoutPin = rPinA_isVin ? resistor.pinB : resistor.pinA;
    const rVoutNode = getBaseNode(rVoutPin);

    const lPinA_isVout = dsu.areConnected(getBaseNode(inductor.pinA), rVoutNode);
    const lPinB_isVout = dsu.areConnected(getBaseNode(inductor.pinB), rVoutNode);

    if (!lPinA_isVout && !lPinB_isVout) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Direnç ile bobinin ortak çıkış düğümü (Vout) bağlı değil.',
        details: ['Direncin çıkışı ile bobinin üst bacağını aynı hatta bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    const lGndPin = lPinA_isVout ? inductor.pinB : inductor.pinA;
    if (!isGnd(lGndPin)) {
      return {
        isValid: false,
        detectedType: null,
        message: 'Bobinin diğer ucu devre toprağına (GND) bağlı olmalıdır.',
        details: ['Bobinin alt bacağını (-) GND rayına bağlayın.'],
        isShortCircuit: false,
        nodeCount: 2,
      };
    }

    return {
      isValid: true,
      detectedType: 'RL_HIGH_PASS',
      message: 'Harika! RL Yüksek Geçiren Süzgeç devresi doğru kuruldu.',
      details: [
        'Direnç serisi ve toprağa bağlı paralel bobin doğru.',
        'Düşük frekansta bobin sinyali toprağa kısa devre eder, Vout ≈ 0.',
        'Yüksek frekansta bobin empedansı çok yükselir ve çıkışta tam gerilim düşer.',
      ],
      isShortCircuit: false,
      nodeCount: 3,
    };
  }

  return {
    isValid: false,
    detectedType: null,
    message: 'Bilinmeyen devre türü.',
    details: [],
    isShortCircuit: false,
    nodeCount: 0,
  };
}

/**
 * Creates an exact preset breadboard wiring for a given experiment
 */
export function createPresetCircuit(type: CircuitType): {
  components: PlacedComponent[];
  jumpers: JumperWire[];
  leads: ExternalLeadConnection;
} {
  // Common breadboard layout:
  // Row 10: Vin node
  // Row 15: Vout intermediate node
  // Bottom Minus Rail: GND
  const gndRailPin: ComponentPin = { row: 15, col: 'bm' };
  const vinPin: ComponentPin = { row: 10, col: 'a' };
  const voutPin: ComponentPin = { row: 15, col: 'a' };

  if (type === 'RC_HIGH_PASS') {
    return {
      components: [
        {
          id: 'preset_c1',
          type: 'capacitor',
          value: 100e-9, // 100 nF
          unitString: '100 nF',
          pinA: { row: 10, col: 'c' },
          pinB: { row: 15, col: 'c' },
          color: '#38bdf8',
        },
        {
          id: 'preset_r1',
          type: 'resistor',
          value: 1000, // 1 kOhm
          unitString: '1 kΩ',
          pinA: { row: 15, col: 'd' },
          pinB: { row: 20, col: 'd' },
          color: '#f59e0b',
        },
      ],
      jumpers: [
        // Jumper from Row 20 to GND rail
        {
          id: 'jumper_gnd',
          from: { row: 20, col: 'e' },
          to: gndRailPin,
          color: '#000000',
        },
      ],
      leads: {
        generatorPlus: vinPin,
        generatorGnd: { row: 10, col: 'bm' },
        ch1Probe: { row: 10, col: 'b' },
        ch1Gnd: { row: 12, col: 'bm' },
        ch2Probe: voutPin,
        ch2Gnd: { row: 18, col: 'bm' },
      },
    };
  }

  if (type === 'RC_LOW_PASS') {
    return {
      components: [
        {
          id: 'preset_r1',
          type: 'resistor',
          value: 1000,
          unitString: '1 kΩ',
          pinA: { row: 10, col: 'c' },
          pinB: { row: 15, col: 'c' },
          color: '#f59e0b',
        },
        {
          id: 'preset_c1',
          type: 'capacitor',
          value: 100e-9,
          unitString: '100 nF',
          pinA: { row: 15, col: 'd' },
          pinB: { row: 20, col: 'd' },
          color: '#38bdf8',
        },
      ],
      jumpers: [
        {
          id: 'jumper_gnd',
          from: { row: 20, col: 'e' },
          to: gndRailPin,
          color: '#000000',
        },
      ],
      leads: {
        generatorPlus: vinPin,
        generatorGnd: { row: 10, col: 'bm' },
        ch1Probe: { row: 10, col: 'b' },
        ch1Gnd: { row: 12, col: 'bm' },
        ch2Probe: voutPin,
        ch2Gnd: { row: 18, col: 'bm' },
      },
    };
  }

  if (type === 'RL_LOW_PASS') {
    return {
      components: [
        {
          id: 'preset_l1',
          type: 'inductor',
          value: 100e-3, // 100 mH
          unitString: '100 mH',
          pinA: { row: 10, col: 'c' },
          pinB: { row: 15, col: 'c' },
          color: '#10b981',
          internalDcr: 18,
        },
        {
          id: 'preset_r1',
          type: 'resistor',
          value: 1000,
          unitString: '1 kΩ',
          pinA: { row: 15, col: 'd' },
          pinB: { row: 20, col: 'd' },
          color: '#f59e0b',
        },
      ],
      jumpers: [
        {
          id: 'jumper_gnd',
          from: { row: 20, col: 'e' },
          to: gndRailPin,
          color: '#000000',
        },
      ],
      leads: {
        generatorPlus: vinPin,
        generatorGnd: { row: 10, col: 'bm' },
        ch1Probe: { row: 10, col: 'b' },
        ch1Gnd: { row: 12, col: 'bm' },
        ch2Probe: voutPin,
        ch2Gnd: { row: 18, col: 'bm' },
      },
    };
  }

  // RL_HIGH_PASS
  return {
    components: [
      {
        id: 'preset_r1',
        type: 'resistor',
        value: 1000,
        unitString: '1 kΩ',
        pinA: { row: 10, col: 'c' },
        pinB: { row: 15, col: 'c' },
        color: '#f59e0b',
      },
      {
        id: 'preset_l1',
        type: 'inductor',
        value: 100e-3,
        unitString: '100 mH',
        pinA: { row: 15, col: 'd' },
        pinB: { row: 20, col: 'd' },
        color: '#10b981',
        internalDcr: 18,
      },
    ],
    jumpers: [
      {
        id: 'jumper_gnd',
        from: { row: 20, col: 'e' },
        to: gndRailPin,
        color: '#000000',
      },
    ],
    leads: {
      generatorPlus: vinPin,
      generatorGnd: { row: 10, col: 'bm' },
      ch1Probe: { row: 10, col: 'b' },
      ch1Gnd: { row: 12, col: 'bm' },
      ch2Probe: voutPin,
      ch2Gnd: { row: 18, col: 'bm' },
    },
  };
}
