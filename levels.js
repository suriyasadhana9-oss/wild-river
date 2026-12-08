/**
 * Five-level progression for Wild River (G0169).
 * Canvas dimensions: 960 x 600. River water: y = 68..532.
 */
const RIVER_BOUNDS = {
  width: 960,
  height: 600,
  riverTop: 68,
  riverBottom: 532
};

const LEVELS = [
  {
    id: 1,
    name: "Gentle Bend",
    subtitle: "Learn to steer as currents smoothly reverse.",
    tip: "Level 1: Watch the water chevrons — currents continuously slow, reverse, and pick up speed.",
    timeLimit: null, // Untimed warm-up level
    parTime: 25,
    startX: 480,
    goalDock: { x: 380, y: 24, w: 200, h: 44 },
    launchDock: { x: 410, y: 532, w: 140, h: 42 },
    lanes: [
      { yStart: 68, yEnd: 222, baseVx: 10, ampVx: 75, freq: 0.48, phase: 0.0, baseVy: 0, ampVy: 0 },
      { yStart: 222, yEnd: 378, baseVx: -10, ampVx: 85, freq: 0.48, phase: Math.PI * 0.75, baseVy: 0, ampVy: 0 },
      { yStart: 378, yEnd: 532, baseVx: 5, ampVx: 65, freq: 0.42, phase: Math.PI * 1.4, baseVy: 0, ampVy: 0 }
    ],
    shiftingGeometry: [],
    rocks: [
      { x: 240, y: 300, r: 22 },
      { x: 720, y: 290, r: 22 },
      { x: 480, y: 155, r: 20 }
    ],
    logs: [],
    whirlpools: [],
    stars: [
      { x: 350, y: 440 },
      { x: 590, y: 295 },
      { x: 420, y: 145 }
    ]
  },
  {
    id: 2,
    name: "Shifting Shoals",
    subtitle: "Navigate moving sandbars before the countdown hits zero.",
    tip: "Level 2: Sandbars slide across channels while the countdown ticks — time your crossing!",
    timeLimit: 45,
    parTime: 28,
    startX: 480,
    goalDock: { x: 400, y: 24, w: 160, h: 44 },
    launchDock: { x: 410, y: 532, w: 140, h: 42 },
    lanes: [
      { yStart: 68, yEnd: 184, baseVx: 0, ampVx: 105, freq: 0.62, phase: 0.2, baseVy: 6, ampVy: 10 },
      { yStart: 184, yEnd: 300, baseVx: 0, ampVx: 115, freq: 0.68, phase: Math.PI, baseVy: 0, ampVy: 0 },
      { yStart: 300, yEnd: 416, baseVx: 0, ampVx: 100, freq: 0.58, phase: 1.8, baseVy: 0, ampVy: 0 },
      { yStart: 416, yEnd: 532, baseVx: 0, ampVx: 85, freq: 0.55, phase: 0.0, baseVy: 0, ampVy: 0 }
    ],
    shiftingGeometry: [
      { kind: "sandbar", baseX: 280, y: 345, w: 170, h: 28, moveAxis: "x", amp: 180, freq: 0.7, phase: 0 },
      { kind: "sandbar", baseX: 520, y: 215, w: 170, h: 28, moveAxis: "x", amp: 190, freq: 0.75, phase: Math.PI },
      { kind: "gate", baseX: 380, y: 120, w: 190, h: 22, moveAxis: "w", amp: 110, freq: 0.9, phase: 0.5 }
    ],
    rocks: [
      { x: 140, y: 215, r: 22 },
      { x: 820, y: 215, r: 22 },
      { x: 240, y: 125, r: 19 },
      { x: 720, y: 125, r: 19 }
    ],
    logs: [
      { x: 180, y: 460, w: 92, h: 20, laneIndex: 3 },
      { x: 650, y: 268, w: 96, h: 20, laneIndex: 1 }
    ],
    whirlpools: [],
    stars: [
      { x: 250, y: 465 },
      { x: 480, y: 285 },
      { x: 640, y: 140 }
    ]
  },
  {
    id: 3,
    name: "Twin Forks",
    subtitle: "Bypass swirling eddies and pulsing floodgates.",
    tip: "Level 3: Whirlpools pull your raft sideways — use Space for a Power Stroke to break free!",
    timeLimit: 50,
    parTime: 32,
    startX: 480,
    goalDock: { x: 240, y: 24, w: 150, h: 44 },
    launchDock: { x: 410, y: 532, w: 140, h: 42 },
    lanes: [
      { yStart: 68, yEnd: 184, baseVx: -15, ampVx: 120, freq: 0.72, phase: 0.6, baseVy: 8, ampVy: 12 },
      { yStart: 184, yEnd: 300, baseVx: 15, ampVx: 130, freq: 0.76, phase: 2.2, baseVy: 0, ampVy: 14 },
      { yStart: 300, yEnd: 416, baseVx: -10, ampVx: 115, freq: 0.66, phase: 4.1, baseVy: 0, ampVy: 0 },
      { yStart: 416, yEnd: 532, baseVx: 10, ampVx: 95, freq: 0.6, phase: 1.0, baseVy: 0, ampVy: 0 }
    ],
    shiftingGeometry: [
      { kind: "sandbar", baseX: 405, y: 285, w: 150, h: 34, moveAxis: "y", amp: 46, freq: 0.8, phase: 0 },
      { kind: "gate", baseX: 110, y: 170, w: 180, h: 22, moveAxis: "x", amp: 90, freq: 0.95, phase: 0.4 },
      { kind: "gate", baseX: 640, y: 170, w: 180, h: 22, moveAxis: "x", amp: 90, freq: 0.95, phase: Math.PI + 0.4 }
    ],
    rocks: [
      { x: 480, y: 405, r: 24 },
      { x: 190, y: 340, r: 20 },
      { x: 770, y: 340, r: 20 },
      { x: 560, y: 138, r: 21 }
    ],
    logs: [
      { x: 300, y: 465, w: 94, h: 20, laneIndex: 3 },
      { x: 520, y: 84, w: 94, h: 20, laneIndex: 0 }
    ],
    whirlpools: [
      { x: 300, y: 255, r: 46, pull: 95, spin: 1 },
      { x: 675, y: 255, r: 46, pull: 95, spin: -1 }
    ],
    stars: [
      { x: 180, y: 450 },
      { x: 480, y: 225 },
      { x: 315, y: 115 }
    ]
  },
  {
    id: 4,
    name: "Logjam Rapids",
    subtitle: "Timber logs ride the reversing river currents.",
    tip: "Level 4: Drifting logs reverse direction whenever their lane's current flips!",
    timeLimit: 55,
    parTime: 35,
    startX: 200,
    goalDock: { x: 640, y: 24, w: 150, h: 44 },
    launchDock: { x: 130, y: 532, w: 140, h: 42 },
    lanes: [
      { yStart: 68, yEnd: 161, baseVx: 0, ampVx: 135, freq: 0.8, phase: 0.0, baseVy: 10, ampVy: 14 },
      { yStart: 161, yEnd: 254, baseVx: 0, ampVx: 145, freq: 0.85, phase: 1.5, baseVy: 0, ampVy: 0 },
      { yStart: 254, yEnd: 347, baseVx: 0, ampVx: 140, freq: 0.78, phase: 3.1, baseVy: 8, ampVy: 12 },
      { yStart: 347, yEnd: 440, baseVx: 0, ampVx: 130, freq: 0.75, phase: 4.7, baseVy: 0, ampVy: 0 },
      { yStart: 440, yEnd: 532, baseVx: 0, ampVx: 115, freq: 0.7, phase: 0.8, baseVy: 0, ampVy: 0 }
    ],
    shiftingGeometry: [
      { kind: "sandbar", baseX: 220, y: 385, w: 180, h: 24, moveAxis: "x", amp: 140, freq: 0.85, phase: 0.2 },
      { kind: "sandbar", baseX: 540, y: 200, w: 180, h: 24, moveAxis: "x", amp: 160, freq: 0.9, phase: 2.3 },
      { kind: "gate", baseX: 390, y: 102, w: 140, h: 22, moveAxis: "w", amp: 100, freq: 1.05, phase: 1.1 }
    ],
    rocks: [
      { x: 460, y: 500, r: 21 },
      { x: 760, y: 410, r: 22 },
      { x: 160, y: 205, r: 22 },
      { x: 840, y: 195, r: 22 },
      { x: 495, y: 132, r: 18 }
    ],
    logs: [
      { x: 260, y: 452, w: 104, h: 20, laneIndex: 4 },
      { x: 640, y: 356, w: 108, h: 20, laneIndex: 3 },
      { x: 140, y: 290, w: 110, h: 20, laneIndex: 2 },
      { x: 520, y: 288, w: 96, h: 20, laneIndex: 2 },
      { x: 300, y: 78, w: 100, h: 20, laneIndex: 0 }
    ],
    whirlpools: [
      { x: 350, y: 295, r: 44, pull: 90, spin: 1 }
    ],
    stars: [
      { x: 680, y: 480 },
      { x: 250, y: 295 },
      { x: 715, y: 120 }
    ]
  },
  {
    id: 5,
    name: "Grand Confluence",
    subtitle: "Master all wild currents, eddies, and shifting shoals.",
    tip: "Level 5: The final crossing! Read every surge, dodge drifting logs, and land at the beacon.",
    timeLimit: 65,
    parTime: 40,
    startX: 480,
    goalDock: { x: 410, y: 24, w: 140, h: 44 },
    launchDock: { x: 410, y: 532, w: 140, h: 42 },
    lanes: [
      { yStart: 68, yEnd: 161, baseVx: 0, ampVx: 155, freq: 0.92, phase: 0.3, baseVy: 12, ampVy: 18 },
      { yStart: 161, yEnd: 254, baseVx: 0, ampVx: 160, freq: 0.96, phase: 1.9, baseVy: 6, ampVy: 14 },
      { yStart: 254, yEnd: 347, baseVx: 0, ampVx: 150, freq: 0.88, phase: 3.6, baseVy: 0, ampVy: 16 },
      { yStart: 347, yEnd: 440, baseVx: 0, ampVx: 145, freq: 0.84, phase: 5.0, baseVy: 8, ampVy: 12 },
      { yStart: 440, yEnd: 532, baseVx: 0, ampVx: 125, freq: 0.78, phase: 1.1, baseVy: 0, ampVy: 0 }
    ],
    shiftingGeometry: [
      { kind: "sandbar", baseX: 160, y: 392, w: 170, h: 24, moveAxis: "x", amp: 130, freq: 0.95, phase: 0 },
      { kind: "sandbar", baseX: 610, y: 392, w: 170, h: 24, moveAxis: "x", amp: 130, freq: 0.95, phase: Math.PI },
      { kind: "gate", baseX: 400, y: 278, w: 160, h: 26, moveAxis: "w", amp: 120, freq: 1.1, phase: 0.7 },
      { kind: "sandbar", baseX: 395, y: 142, w: 170, h: 24, moveAxis: "x", amp: 210, freq: 1.0, phase: 1.6 }
    ],
    rocks: [
      { x: 280, y: 498, r: 21 },
      { x: 680, y: 498, r: 21 },
      { x: 120, y: 295, r: 22 },
      { x: 840, y: 295, r: 22 },
      { x: 250, y: 122, r: 19 },
      { x: 710, y: 122, r: 19 }
    ],
    logs: [
      { x: 180, y: 448, w: 105, h: 20, laneIndex: 4 },
      { x: 580, y: 358, w: 105, h: 20, laneIndex: 3 },
      { x: 350, y: 196, w: 112, h: 20, laneIndex: 1 },
      { x: 110, y: 76, w: 100, h: 20, laneIndex: 0 },
      { x: 620, y: 76, w: 100, h: 20, laneIndex: 0 }
    ],
    whirlpools: [
      { x: 270, y: 210, r: 46, pull: 105, spin: 1 },
      { x: 690, y: 210, r: 46, pull: 105, spin: -1 }
    ],
    stars: [
      { x: 140, y: 470 },
      { x: 740, y: 285 },
      { x: 480, y: 110 }
    ]
  }
];

window.RIVER_BOUNDS = RIVER_BOUNDS;
window.LEVELS = LEVELS;
