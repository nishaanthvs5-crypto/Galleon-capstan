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

    // ==================== LEVEL 3: THE HIDDEN TREASURE ROOM (Coins 11-15) ====================
    {
      num: 3,
      name: 'THE HIDDEN TREASURE ROOM',
      shortDesc: 'Find hidden keys, unlock treasure doors, dodge moving traps & solve the capstan puzzle.',
      theme: 'cargo',
      width: 2920,
      height: 720,
      waterY: 660,
      wind: false,
      rain: false,
      spawn: { x: 85, y: 455 },
      exit: { x: 2770, y: 460 },
      checkpoints: [
        { x: 1090, y: 520 },
        { x: 1990, y: 460 }
      ],
      platforms: [
        // Entry cargo bay
        { x: 0, y: 520, w: 690, h: 200 },
        // Upper rack holding Key #1 and Coin 11
        { x: 190, y: 405, w: 170, h: 24 },
        { x: 400, y: 315, w: 190, h: 24 },
        // Beyond Treasure Door #1
        { x: 690, y: 520, w: 660, h: 200 },
        // Raised cargo ledge with Coin 12
        { x: 810, y: 428, w: 180, h: 24 },
        // Capstan lift bridge (raises when Capstan #3 turns!)
        { x: 1350, y: 460, w: 230, h: 26, style: 'bridge', linkedCapstan: 'cap3', startY: 590, targetY: 460 },
        // Mid vault room
        { x: 1580, y: 460, w: 620, h: 260 },
        // Side alcove above vault for Key #2 & Coin 13
        { x: 1680, y: 345, w: 220, h: 24 },
        { x: 1940, y: 270, w: 170, h: 24 },
        // Moving elevator platform before final treasure room
        { x: 2200, y: 460, w: 120, h: 24, style: 'bridge', move: { axis: 'y', min: 390, max: 495, speed: 65 } },
        // Secret treasure room
        { x: 2320, y: 460, w: 600, h: 260 },
        // Gold shelf for Coin 15
        { x: 2520, y: 368, w: 170, h: 24 }
      ],
      ropes: [
        { x: 230, y: 405, h: 115 },
        { x: 445, y: 315, h: 110 },
        { x: 1720, y: 345, h: 115 },
        { x: 1965, y: 270, h: 85 }
      ],
      coins: [
        { id: 11, x: 495, y: 272 },
        { id: 12, x: 900, y: 368 },
        { id: 13, x: 1465, y: 416 },
        { id: 14, x: 2025, y: 228 },
        { id: 15, x: 2605, y: 308 }
      ],
      keys: [
        { id: 'k3_1', x: 545, y: 280 },
        { id: 'k3_2', x: 2060, y: 235 }
      ],
      doors: [
        { x: 640, y: 412, w: 34, h: 108, kind: 'key' },
        { x: 1598, y: 352, w: 28, h: 108, kind: 'gate', linkedCapstan: 'cap3' },
        { x: 2345, y: 352, w: 34, h: 108, kind: 'key' }
      ],
      capstans: [
        {
          id: 'cap3',
          x: 1215,
          y: 520,
          anchorX: 1445,
          anchorTopY: 460,
          anchorBotY: 650,
          duration: 2.2,
          theme: 'cargo'
        }
      ],
      barrels: [],
      fallingCrates: [
        { x: 950, y: 120, w: 46, h: 46, startY: 120, floorY: 474, triggerX: 950, interval: 3.4 }
      ],
      ghosts: [],
      traps: [
        { kind: 'spikes', x: 750, y: 500, w: 64, h: 20 },
        { kind: 'blade', baseX: 1750, baseY: 444, cx: 1750, cy: 444, r: 22, moveX: 120, speed: 2.2 },
        { kind: 'pendulum', pivotX: 2475, pivotY: 195, length: 200, maxAngle: 0.72, speed: 2.3 },
        { kind: 'spikes', x: 2560, y: 440, w: 80, h: 20 }
      ],
      decor: [
        { kind: 'lantern', x: 260, y: 230 },
        { kind: 'lantern', x: 790, y: 230 },
        { kind: 'lantern', x: 1240, y: 230 },
        { kind: 'lantern', x: 1770, y: 210 },
        { kind: 'lantern', x: 2240, y: 210 },
        { kind: 'lantern', x: 2650, y: 220 },
        { kind: 'chestProp', x: 1120, y: 520 },
        { kind: 'chestProp', x: 2430, y: 460 },
        { kind: 'barrelStack', x: 1640, y: 460 }
      ]
    },

    // ==================== LEVEL 4: THE GHOST SHIP (Coins 16-20) ====================
    {
      num: 4,
      name: 'THE GHOST SHIP',
      shortDesc: 'Evade ghost pirates, cross haunted crumbling planks & awaken the ancient capstan!',
      theme: 'ghost',
      width: 3040,
      height: 720,
      waterY: 615,
      wind: false,
      rain: false,
      spawn: { x: 85, y: 445 },
      exit: { x: 2890, y: 440 },
      checkpoints: [
        { x: 1290, y: 480 },
        { x: 2140, y: 440 }
      ],
      platforms: [
        { x: 0, y: 510, w: 560, h: 210, railing: true },
        // Haunted broken platforms across eerie fog gap
        { x: 650, y: 470, w: 120, h: 24, style: 'crumble' },
        { x: 860, y: 420, w: 120, h: 24, style: 'crumble' },
        { x: 1065, y: 465, w: 110, h: 24, style: 'crumble' },
        // Mid spectral deck
        { x: 1230, y: 480, w: 620, h: 240, railing: true },
        // High phantom ledge with Coin 18
        { x: 1410, y: 360, w: 180, h: 24 },
        // Moving haunted platform between mid deck & capstan lock
        { x: 1850, y: 440, w: 200, h: 26, style: 'bridge', linkedCapstan: 'cap4', startY: 590, targetY: 440 },
        // Stern deck with patrolling ghosts & traps
        { x: 2050, y: 440, w: 990, h: 280, railing: true },
        { x: 2300, y: 345, w: 140, h: 24, style: 'crumble' },
        { x: 2520, y: 315, w: 180, h: 24 }
      ],
      ropes: [
        { x: 1445, y: 360, h: 120 },
        { x: 2340, y: 345, h: 95 }
      ],
      coins: [
        { id: 16, x: 420, y: 455 },
        { id: 17, x: 920, y: 372 },
        { id: 18, x: 1500, y: 318 },
        { id: 19, x: 1950, y: 396 },
        { id: 20, x: 2610, y: 272 }
      ],
      keys: [],
      doors: [
        { x: 2078, y: 332, w: 28, h: 108, kind: 'gate', linkedCapstan: 'cap4' }
      ],
      capstans: [
        {
          id: 'cap4',
          x: 1715,
          y: 480,
          anchorX: 1945,
          anchorTopY: 445,
          anchorBotY: 645,
          duration: 2.4,
          theme: 'ghost'
        }
      ],
      ghosts: [
        { x: 350, y: 462, minX: 210, maxX: 520, vx: 82, phase: 0.4 },
        { x: 1440, y: 432, minX: 1280, maxX: 1610, vx: 98, phase: 1.7 },
        { x: 2320, y: 392, minX: 2170, maxX: 2520, vx: 112, phase: 2.5 },
        { x: 2720, y: 392, minX: 2520, maxX: 2820, vx: -102, phase: 0.9 }
      ],
      traps: [
        { kind: 'pendulum', pivotX: 775, pivotY: 200, length: 205, maxAngle: 0.72, speed: 2.1, spectral: true },
        { kind: 'blade', baseX: 2450, baseY: 422, cx: 2450, cy: 422, r: 22, moveX: 140, speed: 2.5, spectral: true },
        { kind: 'spikes', x: 2650, y: 420, w: 72, h: 20 }
      ],
      barrels: [],
      fallingCrates: [],
      decor: [
        { kind: 'mast', x: 280, y: 510, h: 390, flag: true, ghost: true },
        { kind: 'mast', x: 1580, y: 480, h: 420, flag: true, ghost: true },
        { kind: 'mast', x: 2580, y: 440, h: 380, flag: true, ghost: true },
        { kind: 'lantern', x: 140, y: 330, ghost: true },
        { kind: 'lantern', x: 1320, y: 300, ghost: true },
        { kind: 'lantern', x: 2180, y: 270, ghost: true },
        { kind: 'lantern', x: 2790, y: 270, ghost: true }
      ]
    },

    // ==================== LEVEL 5: THE CAPTAIN'S TREASURE (Coins 21-25 + BOSS!) ====================
    {
      num: 5,
      name: "THE CAPTAIN'S TREASURE",
      shortDesc: 'Cross the shipwreck, turn the final capstan, defeat Captain Blacktide & claim the chest!',
      theme: 'island',
      width: 3180,
      height: 720,
      waterY: 630,
      wind: false,
      rain: false,
      spawn: { x: 85, y: 445 },
      exit: null, // Uses Legendary Treasure Chest instead!
      chest: { x: 2980, y: 490 },
      checkpoints: [
        { x: 1180, y: 470 },
        { x: 2030, y: 490 }
      ],
      platforms: [
        // Tropical beach landing
        { x: 0, y: 510, w: 540, h: 210, style: 'sand' },
        // Shipwreck hull planks over lagoon
        { x: 635, y: 470, w: 120, h: 24, style: 'crumble' },
        { x: 855, y: 430, w: 125, h: 24, style: 'crumble' },
        // Shipwreck main deck (final capstan!)
        { x: 1070, y: 470, w: 690, h: 250, railing: true },
        { x: 1250, y: 355, w: 185, h: 24 },
        // Raised stone/rope cave bridge unlocked by Capstan #5
        { x: 1760, y: 490, w: 190, h: 26, style: 'bridge', linkedCapstan: 'cap5', startY: 615, targetY: 490 },
        // Treasure Cave Boss Arena!
        { x: 1950, y: 490, w: 1230, h: 230, style: 'rock' },
        // High ledges in boss arena to dodge charges & reach Coin 24
        { x: 2140, y: 385, w: 150, h: 24, style: 'rock' },
        { x: 2410, y: 385, w: 170, h: 24, style: 'rock' }
      ],
      ropes: [
        { x: 1290, y: 355, h: 115 },
        { x: 2175, y: 385, h: 105 },
        { x: 2450, y: 385, h: 105 }
      ],
      coins: [
        { id: 21, x: 405, y: 455 },
        { id: 22, x: 917, y: 382 },
        { id: 23, x: 1345, y: 312 },
        { id: 24, x: 2495, y: 340 },
        { id: 25, x: 2860, y: 440 }
      ],
      keys: [],
      doors: [
        // Gate before boss arena (linked to Capstan #5)
        { x: 1975, y: 382, w: 28, h: 108, kind: 'gate', linkedCapstan: 'cap5' },
        // Gate guarding the Legendary Treasure Chest (opens when Captain Blacktide is defeated!)
        { x: 2790, y: 368, w: 30, h: 122, kind: 'gate', linkedBoss: true }
      ],
      capstans: [
        {
          id: 'cap5',
          x: 1605,
          y: 470,
          anchorX: 1850,
          anchorTopY: 465,
          anchorBotY: 655,
          duration: 2.3,
          theme: 'sunny'
        }
      ],
      boss: {
        x: 2480,
        y: 382,
        w: 64,
        h: 108,
        hp: 4,
        maxHp: 4,
        arenaMinX: 2040,
        arenaMaxX: 2710,
        floorY: 490
      },
      barrels: [
        { x: 470, y: 492, minX: 190, maxX: 510, speed: 145, r: 17 }
      ],
      fallingCrates: [
        { x: 1420, y: 120, w: 46, h: 46, startY: 120, floorY: 424, triggerX: 1420, interval: 3.6 }
      ],
      ghosts: [],
      traps: [
        { kind: 'spikes', x: 2345, y: 470, w: 68, h: 20 }
      ],
      decor: [
        { kind: 'palm', x: 150, y: 510 },
        { kind: 'palm', x: 460, y: 510 },
        { kind: 'mast', x: 1380, y: 470, h: 370, flag: true },
        { kind: 'caveArch', x: 2020, y: 490, w: 1120 },
        { kind: 'lantern', x: 2210, y: 260 },
        { kind: 'lantern', x: 2560, y: 260 },
        { kind: 'lantern', x: 2980, y: 310 }
      ]
    }
  ];

  window.GAME_LEVELS = LEVELS;
})();
