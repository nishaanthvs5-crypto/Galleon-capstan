// Complete definitions for all 5 levels and 25 unique coins (IDs 1..25)
(function () {
  const LEVELS = [
    // ==================== LEVEL 1: THE GALLEON DECK (Coins 1-5) ====================
    {
      num: 1,
      name: 'THE GALLEON DECK',
      shortDesc: 'Learn movement, climb rigging, turn the giant capstan & lift the anchor.',
      theme: 'sunny',
      width: 2680,
      height: 720,
      waterY: 625,
      wind: false,
      rain: false,
      spawn: { x: 90, y: 455 },
      exit: { x: 2530, y: 450 },
      checkpoints: [
        { x: 1180, y: 520 },
        { x: 1920, y: 450 }
      ],
      platforms: [
        // Main fore deck
        { x: 0, y: 520, w: 660, h: 190, railing: true },
        // Wooden crates to practice jumping
        { x: 250, y: 468, w: 64, h: 52, style: 'crate' },
        { x: 420, y: 430, w: 72, h: 90, style: 'crate' },
        // Upper rigging walkway reachable by rope or crates
        { x: 495, y: 315, w: 210, h: 24 },
        // Mid deck section across gentle gap (gap = 110px)
        { x: 770, y: 520, w: 760, h: 190, railing: true },
        // Small crate before capstan
        { x: 860, y: 468, w: 60, h: 52, style: 'crate' },
        // Stepping beam over to high bonus platform
        { x: 1000, y: 415, w: 140, h: 24 },
        // Raised bridge (revealed when Capstan #1 completes!)
        { x: 1530, y: 450, w: 220, h: 26, style: 'bridge', linkedCapstan: 'cap1', startY: 590, targetY: 450 },
        // Quarterdeck (behind gate unlocked by Capstan #1)
        { x: 1750, y: 450, w: 930, h: 260, railing: true },
        // Elevated captain's overhang for Coin 5
        { x: 2060, y: 350, w: 190, h: 24 },
        { x: 2290, y: 400, w: 90, h: 24 }
      ],
      ropes: [
        { x: 540, y: 315, h: 200 },
        { x: 2090, y: 350, h: 100 }
      ],
      coins: [
        { id: 1, x: 282, y: 428 },
        { id: 2, x: 600, y: 274 },
        { id: 3, x: 1070, y: 374 },
        { id: 4, x: 1640, y: 406 },
        { id: 5, x: 2155, y: 308 }
      ],
      capstans: [
        {
          id: 'cap1',
          x: 1380,
          y: 520,
          anchorX: 1610,
          anchorTopY: 470,
          anchorBotY: 660,
          duration: 2.0,
          theme: 'sunny'
        }
      ],
      doors: [
        { x: 1765, y: 342, w: 28, h: 108, kind: 'gate', linkedCapstan: 'cap1' }
      ],
      keys: [],
      barrels: [
        { x: 2360, y: 432, minX: 1850, maxX: 2430, speed: 125, r: 17 }
      ],
      fallingCrates: [],
      ghosts: [],
      traps: [],
      decor: [
        { kind: 'mast', x: 340, y: 520, h: 360, flag: true },
        { kind: 'mast', x: 1180, y: 520, h: 410, flag: true },
        { kind: 'mast', x: 2180, y: 450, h: 330, flag: true },
        { kind: 'cannon', x: 155, y: 520 },
        { kind: 'cannon', x: 960, y: 520 },
        { kind: 'barrelStack', x: 1960, y: 450 },
        { kind: 'sign', x: 1250, y: 520, text: 'TURN CAPSTAN →' }
      ]
    },

    // ==================== LEVEL 2: THE STORMY OCEAN (Coins 6-10) ====================
    {
      num: 2,
      name: 'THE STORMY OCEAN',
      shortDesc: 'Brave wind, rain, lightning, rolling barrels & crumbling storm planks!',
      theme: 'storm',
      width: 2840,
      height: 720,
      waterY: 605,
      wind: true,
      rain: true,
      spawn: { x: 85, y: 430 },
      exit: { x: 2700, y: 440 },
      checkpoints: [
        { x: 1230, y: 470 },
        { x: 2050, y: 440 }
      ],
      platforms: [
        { x: 0, y: 495, w: 520, h: 220, railing: true },
        // Broken crumbling planks across storm gap
        { x: 610, y: 465, w: 115, h: 24, style: 'crumble' },
        { x: 815, y: 425, w: 115, h: 24, style: 'crumble' },
        { x: 1015, y: 465, w: 110, h: 24, style: 'crumble' },
        // Middle battered ship section
        { x: 1190, y: 470, w: 560, h: 245, railing: true },
        // High storm crow's nest beam
        { x: 1320, y: 345, w: 190, h: 24 },
        // Stepping beam to capstan upper deck
        { x: 1750, y: 470, w: 150, h: 24, style: 'bridge', linkedCapstan: 'cap2', startY: 590, targetY: 470 },
        // Final storm stern deck
        { x: 1900, y: 440, w: 940, h: 280, railing: true },
        // Broken upper planks over rolling barrels
        { x: 2150, y: 345, w: 125, h: 24, style: 'crumble' },
        { x: 2370, y: 325, w: 135, h: 24 }
      ],
      ropes: [
        { x: 1355, y: 345, h: 125 },
        { x: 2190, y: 345, h: 95 }
      ],
      coins: [
        { id: 6, x: 420, y: 445 },
        { id: 7, x: 872, y: 375 },
        { id: 8, x: 1415, y: 302 },
        { id: 9, x: 1825, y: 424 },
        { id: 10, x: 2437, y: 280 }
      ],
      capstans: [
        {
          id: 'cap2',
          x: 1620,
          y: 470,
          anchorX: 1810,
          anchorTopY: 460,
          anchorBotY: 650,
          duration: 2.2,
          theme: 'storm'
        }
      ],
      doors: [
        { x: 1930, y: 332, w: 28, h: 108, kind: 'gate', linkedCapstan: 'cap2' }
      ],
      keys: [],
      barrels: [
        { x: 440, y: 478, minX: 180, maxX: 490, speed: 155, r: 17 },
        { x: 2560, y: 422, minX: 2040, maxX: 2610, speed: 180, r: 18 }
      ],
      fallingCrates: [
        { x: 700, y: 120, w: 46, h: 46, startY: 120, floorY: 640, triggerX: 700, interval: 3.1 },
        { x: 1290, y: 120, w: 46, h: 46, startY: 120, floorY: 424, triggerX: 1290, interval: 3.5 },
        { x: 2290, y: 100, w: 48, h: 48, startY: 100, floorY: 392, triggerX: 2290, interval: 2.9 }
      ],
      ghosts: [],
      traps: [
        { kind: 'spikes', x: 2300, y: 420, w: 64, h: 20 }
      ],
      decor: [
        { kind: 'mast', x: 260, y: 495, h: 380, flag: true },
        { kind: 'mast', x: 1470, y: 470, h: 420, flag: true },
        { kind: 'mast', x: 2450, y: 440, h: 360, flag: true },
        { kind: 'cannon', x: 115, y: 495 },
        { kind: 'barrelStack', x: 2060, y: 440 }
      ]
    },

