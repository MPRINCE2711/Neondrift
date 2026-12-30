/**
 * NEON DRIFT: OVERDRIVE 3D
 * 3D-Projected Open-Space Arcade Action Engine with Ship Upgrades & Live Hangar Preview.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'neon_drift_overdrive_3d_v3';
  const OLD_KEYS = ['neon_drift_overdrive_3d_v2', 'neon_drift_overdrive_3d_v1', 'neon_drift_overdrive_save_v1'];

  const SHIP_DEFS = [
    {
      id: 'viper',
      name: 'VIPER MK-I',
      role: 'INTERCEPTOR',
      costType: 'money',
      cost: 0,
      color: '#00f5d4',
      statsLabel: 'Balanced Speed • Agile Dash • Starter Craft',
      speedMult: 1.0,
      fireMult: 1.0,
      hpBonus: 0,
      bountyMult: 1.0,
      dmgBonus: 0,
      radius: 15
    },
    {
      id: 'phantom',
      name: 'PHANTOM STEALTH',
      role: 'STEALTH STRIKER',
      costType: 'money',
      cost: 450,
      color: '#a855f7',
      statsLabel: '+18% Speed • +15% Fire Rate • Narrow Hitbox',
      speedMult: 1.18,
      fireMult: 1.15,
      hpBonus: 0,
      bountyMult: 1.08,
      dmgBonus: 0,
      radius: 13.5
    },
    {
      id: 'titan',
      name: 'TITAN DREADNOUGHT',
      role: 'HEAVY CRUISER',
      costType: 'money',
      cost: 1200,
      color: '#ff7b00',
      statsLabel: '+2 Max Hull • Heavy Shield • +15% Cannon Power',
      speedMult: 0.96,
      fireMult: 1.08,
      hpBonus: 2,
      bountyMult: 1.1,
      dmgBonus: 1,
      radius: 17
    },
    {
      id: 'apex',
      name: 'CELESTIAL APEX',
      role: 'MYTHIC GODSHIP',
      costType: 'diamonds',
      cost: 12,
      color: '#ffd166',
      statsLabel: '+22% Speed • +1 Hull • +25% Bounty • +1 Dmg',
      speedMult: 1.22,
      fireMult: 1.25,
      hpBonus: 1,
      bountyMult: 1.25,
      dmgBonus: 1,
      radius: 15
    }
  ];

  // Cheap early levels, steeply rising higher-tier costs
  const UPGRADE_DEFS = [
    {
      id: 'weapons',
      name: 'Plasma Cannons',
      desc: 'Adds multi-barrel spread, bolt velocity & faster fire rate.',
      maxLevel: 5,
      baseCost: 35,
      costScale: 2.55
    },
    {
      id: 'thrusters',
      name: 'Hyper Thrusters',
      desc: 'Boosts top flight speed (+10%/lv) & trims Dash cooldown.',
      maxLevel: 5,
      baseCost: 35,
      costScale: 2.45
    },
    {
      id: 'hull',
      name: 'Titanium Hull & Shield',
      desc: '+1 Max Hull Armor per level. Lv2+ unlocks regenerating Shield!',
      maxLevel: 5,
      baseCost: 45,
      costScale: 2.6
    },
    {
      id: 'bounty',
      name: 'Coin Magnet & Bounty',
      desc: 'Wider $ coin magnet & +30% Money dropped by aliens per level.',
      maxLevel: 5,
      baseCost: 35,
      costScale: 2.45
    },
    {
      id: 'crit',
      name: 'Quantum Crit Core',
      desc: '+12% Crit Hit chance/lv (2X golden plasma damage & burst sparks!).',
      maxLevel: 5,
      baseCost: 40,
      costScale: 2.5
    },
    {
      id: 'overdrive',
      name: 'Reactor Fever Booster',
      desc: 'Longer Combo timer & Powerups (+1.8s/lv) + triggers Fever earlier!',
      maxLevel: 5,
      baseCost: 45,
      costScale: 2.55
    },
    {
      id: 'wingman',
      name: '360° Auto Wing-Turret',
      desc: 'Mounts an independent tracking turret blasting foes from any angle.',
      maxLevel: 5,
      baseCost: 55,
      costScale: 2.6
    },
    {
      id: 'nanobots',
      name: 'Nano-Repair & Reflex',
      desc: 'Slowly auto-heals Hull HP over time & boosts Graze Dash refund.',
      maxLevel: 5,
      baseCost: 50,
      costScale: 2.55
    }
  ];

  // Consumable limited gadgets: buy ammo packs AND upgrade strength separately!
  const GADGET_SHOP_DEFS = [
    {
      id: 'emp',
      upgradeId: 'gadgetEmp',
      name: 'EMP Shockwave [1]',
      desc: 'Clears enemy bullets & blasts ships nearby. Limited charges!',
      ammoLabel: 'BOMBS',
      packSize: 2,
      packCost: 30,
      maxLevel: 4,
      baseCost: 50,
      costScale: 2.45
    },
    {
      id: 'drones',
      upgradeId: 'gadgetDrones',
      name: 'Orbital Drones [2]',
      desc: 'Deploys 3D attack drones that shoot aliens & intercept fire.',
      ammoLabel: 'DRONE CELLS',
      packSize: 2,
      packCost: 40,
      maxLevel: 4,
      baseCost: 60,
      costScale: 2.5
    },
    {
      id: 'missiles',
      upgradeId: 'gadgetMissiles',
      name: 'Front Seeker Missiles [3]',
      desc: 'Launches homing missiles strictly from ship nose (+2 & splash/lv).',
      ammoLabel: 'SALVOS',
      packSize: 2,
      packCost: 35,
      maxLevel: 4,
      baseCost: 55,
      costScale: 2.45
    },
    {
      id: 'beams',
      upgradeId: 'gadgetBeams',
      name: 'Nova Laser Beam [4]',
      desc: 'Fires a piercing hyper-beam ahead (+duration & damage per level).',
      ammoLabel: 'BEAM CORES',
      packSize: 1,
      packCost: 55,
      maxLevel: 4,
      baseCost: 70,
      costScale: 2.6
    },
    {
      id: 'thunder',
      upgradeId: 'gadgetThunder',
      name: 'Thunder Chain Strike [5]',
      desc: 'Strikes nearby fleets with chaining electric lightning bolts!',
      ammoLabel: 'BOLTS',
      packSize: 2,
      packCost: 40,
      maxLevel: 4,
      baseCost: 60,
      costScale: 2.5
    },
    {
      id: 'deathblade',
      upgradeId: 'gadgetDeathblade',
      name: 'Death Blade Scythes [6]',
      desc: 'Spins giant Death Scythes in a wide orbit slicing everything!',
      ammoLabel: 'BLADES',
      packSize: 2,
      packCost: 45,
      maxLevel: 4,
      baseCost: 65,
      costScale: 2.55
    },
    {
      id: 'nanoshield',
      upgradeId: 'gadgetNanoshield',
      name: 'Nano Energy Shield [7]',
      desc: 'Deploys an invincible hex Nano-Shield protecting your craft.',
      ammoLabel: 'CELLS',
      packSize: 2,
      packCost: 45,
      maxLevel: 4,
      baseCost: 60,
      costScale: 2.5
    },
    {
      id: 'kamehameha',
      upgradeId: 'gadgetKamehameha',
      name: 'Super Kamehameha [8]',
      desc: 'Goku-style ki charge into a screen-shaking Mega Plasma Beam!',
      ammoLabel: 'KI CORES',
      packSize: 1,
      packCost: 65,
      maxLevel: 4,
      baseCost: 80,
      costScale: 2.65
    }
  ];

  const DIAMOND_GEAR_DEFS = [
    {
      id: 'aegis',
      name: 'Quantum Aegis Core',
      cost: 4,
      desc: 'Start every mission shielded & recharge barrier 40% faster.'
    },
    {
      id: 'harvester',
      name: 'Void Harvester',
      cost: 5,
      desc: '2x Coin & Diamond pull radius + +35% Diamond drop chance.'
    },
    {
      id: 'chrono',
      name: 'Chrono Overcharger',
      cost: 6,
      desc: '-25% all Gadget cooldowns + auto 3s Slow-Mo when dropping to 1 HP.'
    },
    {
      id: 'splitter',
      name: 'Plasma Rail-Splitter',
      cost: 8,
      desc: 'Every 4th auto-cannon burst fires twin piercing heavy rail-bolts.'
    }
  ];

  const DEFAULT_SAVE = {
    highScore: 0,
    bestWave: 1,
    money: 0,
    diamonds: 0,
    muted: false,
    controlMode: 'auto',
    selectedShip: 'viper',
    unlockedShips: ['viper'],
    unlockedDiamondGear: [],
    equippedDiamondGear: [],
    gadgetStock: {
      emp: 0,
      drones: 0,
      missiles: 0,
      beams: 0,
      thunder: 0,
      deathblade: 0,
      nanoshield: 0,
      kamehameha: 0
    },
    upgrades: {
      weapons: 0,
      thrusters: 0,
      hull: 0,
      bounty: 0,
      crit: 0,
      overdrive: 0,
      wingman: 0,
      nanobots: 0,
      gadgetEmp: 0,
      gadgetDrones: 0,
      gadgetMissiles: 0,
      gadgetBeams: 0,
      gadgetThunder: 0,
      gadgetDeathblade: 0,
      gadgetNanoshield: 0,
      gadgetKamehameha: 0
    }
  };

  function cloneDefaultSave() {
    return JSON.parse(JSON.stringify(DEFAULT_SAVE));
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = cloneDefaultSave();
        return {
          ...def,
          ...parsed,
          unlockedShips: Array.isArray(parsed.unlockedShips) && parsed.unlockedShips.length ? parsed.unlockedShips : ['viper'],
          unlockedDiamondGear: Array.isArray(parsed.unlockedDiamondGear) ? parsed.unlockedDiamondGear : [],
          equippedDiamondGear: Array.isArray(parsed.equippedDiamondGear) ? parsed.equippedDiamondGear : [],
          gadgetStock: { ...def.gadgetStock, ...(parsed.gadgetStock || {}) },
          upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) }
        };
      }
      // Clear any previous save keys so player starts 100% fresh from 0
      OLD_KEYS.forEach((k) => {
        try { localStorage.removeItem(k); } catch (_) {}
      });
      const fresh = cloneDefaultSave();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    } catch (_) {
      return cloneDefaultSave();
    }
  }

  function writeSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => min + Math.random() * (max - min);
  const posMod = (n, m) => ((n % m) + m) % m;
  const distSq = (ax, ay, bx, by) => {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
  };

  function getSelectedShipDef(id = save.selectedShip) {
    return SHIP_DEFS.find((s) => s.id === id) || SHIP_DEFS[0];
  }

  function hasDiamondGear(gearId) {
    return Array.isArray(save.equippedDiamondGear) && save.equippedDiamondGear.includes(gearId);
  }

  function getShipTierInfo() {
    const s = getSelectedShipDef();
    return { code: s.id.toUpperCase(), label: `${s.name} • ${s.role}` };
  }

  // ==================== 3D POLYHEDRON MESH ENGINE ====================
  const LIGHT_DIR = (() => {
    const lx = -0.45, ly = -0.62, lz = 0.64;
    const len = Math.hypot(lx, ly, lz);
    return { x: lx / len, y: ly / len, z: lz / len };
  })();

  function createRockMesh3D() {
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      const jitter = rand(0.76, 1.18);
      return [x / len * jitter, y / len * jitter, z / len * jitter];
    });
    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    return { verts, faces };
  }

  function createOctaCoreMesh3D() {
    const verts = [
      [0, -1.15, 0], [0, 1.15, 0],
      [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]
    ];
    const faces = [
      [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2],
      [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5]
    ];
    return { verts, faces };
  }

  const BOSS_CORE_MESH = createOctaCoreMesh3D();

  function rotateVertex3D(v, cx, sx, cy, sy, cz, sz) {
    let x = v[0], y = v[1], z = v[2];
    // X axis
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;
    y = y1; z = z1;
    // Y axis
    const x2 = x * cy + z * sy;
    const z2 = -x * sy + z * cy;
    x = x2; z = z2;
    // Z axis
    const x3 = x * cz - y * sz;
    const y3 = x * sz + y * cz;
    return [x3, y3, z];
  }

  function drawMesh3D(targetCtx, cxPos, cyPos, radius, rx, ry, rz, mesh, baseRgb, rimColor) {
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosZ = Math.cos(rz), sinZ = Math.sin(rz);

    const tVerts = mesh.verts.map((v) => rotateVertex3D(v, cosX, sinX, cosY, sinY, cosZ, sinZ));
    const visibleFaces = [];

    for (let i = 0; i < mesh.faces.length; i++) {
      const [i0, i1, i2] = mesh.faces[i];
      const v0 = tVerts[i0];
      const v1 = tVerts[i1];
      const v2 = tVerts[i2];

      const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
      const vx = v2[0] - v0[0], vy = v2[1] - v0[1], vz = v2[2] - v0[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;

      if (nz <= 0) continue; // backface culling
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen; ny /= nLen; nz /= nLen;

      const dot = nx * LIGHT_DIR.x + ny * LIGHT_DIR.y + nz * LIGHT_DIR.z;
      const shade = clamp(0.24 + dot * 0.76, 0.16, 1.05);
      const avgZ = (v0[2] + v1[2] + v2[2]) / 3;
      visibleFaces.push({ v0, v1, v2, shade, avgZ });
    }

    visibleFaces.sort((a, b) => a.avgZ - b.avgZ);

    const persp = 3.6;
    for (const f of visibleFaces) {
      const proj = (v) => {
        const s = persp / (persp - v[2] * 0.65);
        return [cxPos + v[0] * radius * s, cyPos + v[1] * radius * s];
      };
      const p0 = proj(f.v0);
      const p1 = proj(f.v1);
      const p2 = proj(f.v2);

      const r = Math.min(255, Math.round(baseRgb[0] * f.shade));
      const g = Math.min(255, Math.round(baseRgb[1] * f.shade));
      const b = Math.min(255, Math.round(baseRgb[2] * f.shade));

      targetCtx.fillStyle = `rgb(${r},${g},${b})`;
      targetCtx.strokeStyle = rimColor;
      targetCtx.lineWidth = 1.1;
      targetCtx.beginPath();
      targetCtx.moveTo(p0[0], p0[1]);
      targetCtx.lineTo(p1[0], p1[1]);
      targetCtx.lineTo(p2[0], p2[1]);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();
    }
  }

  // ==================== 3D PLAYER SPACESHIP RENDERER ====================
  function drawPlayerShip3D(targetCtx, x, y, angle, radius, bank, timeSec, opts) {
    const {
      shipId = 'viper',
      weaponsLv = 0,
      thrustersLv = 0,
      hullLv = 0,
      shield = false,
      overdrive = false,
      dashing = false,
      dashRatio = 1,
      speedRatio = 0.4
    } = opts;

    targetCtx.save();
    targetCtx.translate(x, y);

    // Dash Cooldown / Ready Ring (only in live game)
    if (opts.showRings) {
      if (dashRatio < 1) {
        targetCtx.strokeStyle = 'rgba(0, 245, 212, 0.4)';
        targetCtx.lineWidth = 2.6;
        targetCtx.beginPath();
        targetCtx.arc(0, 0, radius + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dashRatio);
        targetCtx.stroke();
      } else {
        targetCtx.strokeStyle = 'rgba(255, 46, 147, 0.5)';
        targetCtx.lineWidth = 1.5;
        targetCtx.beginPath();
        targetCtx.arc(0, 0, radius + 11, 0, Math.PI * 2);
        targetCtx.stroke();
      }

      if (shield) {
        targetCtx.strokeStyle = '#00f5d4';
        targetCtx.lineWidth = 2.8;
        targetCtx.shadowColor = '#00f5d4';
        targetCtx.shadowBlur = 14;
        targetCtx.beginPath();
        targetCtx.arc(0, 0, radius + 17, 0, Math.PI * 2);
        targetCtx.stroke();
        targetCtx.shadowBlur = 0;
      }

      if (overdrive) {
        targetCtx.strokeStyle = '#ff2e93';
        targetCtx.lineWidth = 3;
        targetCtx.shadowColor = '#ff2e93';
        targetCtx.shadowBlur = 18;
        targetCtx.beginPath();
        targetCtx.arc(0, 0, radius + 22, 0, Math.PI * 2);
        targetCtx.stroke();
        targetCtx.shadowBlur = 0;
      }
    }

    targetCtx.rotate(angle);

    // 3D banking foreshortening
    const topScale = clamp(1 - bank * 0.38, 0.55, 1.25);
    const botScale = clamp(1 + bank * 0.38, 0.55, 1.25);
    const flicker = 0.85 + Math.sin(timeSec * 38) * 0.15;
    const plumeLen = (14 + thrustersLv * 3.5 + (dashing ? 22 : speedRatio * 10)) * flicker;

    const paletteMap = {
      viper: { top: '#00f5d4', bot: '#008c9e', edge: '#a8fff3', flame: '#00f5d4', core: '#99f6e4' },
      phantom: { top: '#a855f7', bot: '#4c1d95', edge: '#e879f9', flame: '#c084fc', core: '#f3e8ff' },
      titan: { top: '#fb923c', bot: '#9a3412', edge: '#ffd166', flame: '#ff7b00', core: '#fed7aa' },
      apex: { top: '#ffd166', bot: '#0369a1', edge: '#38bdf8', flame: '#38bdf8', core: '#fef08a' },
      godform: { top: '#ffd166', bot: '#1e1b4b', edge: '#fef08a', flame: '#a855f7', core: '#ffffff' }
    };
    const isTransformed = Boolean(opts.transformed);
    const activeShipId = isTransformed ? 'godform' : shipId;
    const pal = paletteMap[activeShipId] || paletteMap.viper;
    const tint = opts.customTint || null;

    // Dual Engine Exhaust Plumes
    const drawExhaust = (ey, w) => {
      const grad = targetCtx.createLinearGradient(-radius * 0.65, ey, -radius * 0.65 - plumeLen, ey);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, overdrive ? '#ff2e93' : pal.flame);
      grad.addColorStop(1, 'rgba(0, 187, 249, 0)');
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.moveTo(-radius * 0.62, ey - w);
      targetCtx.lineTo(-radius * 0.62 - plumeLen, ey);
      targetCtx.lineTo(-radius * 0.62, ey + w);
      targetCtx.closePath();
      targetCtx.fill();
    };
    drawExhaust(-radius * 0.38 * topScale, Math.max(3, radius * 0.25));
    drawExhaust(radius * 0.38 * botScale, Math.max(3, radius * 0.25));
    if (shipId === 'titan' || shipId === 'apex') {
      drawExhaust(0, Math.max(3, radius * 0.22));
    }

    // Upgrade Wing Cannons
    const cannonColor = weaponsLv >= 3 ? '#ffd166' : '#8be9fd';
    targetCtx.fillStyle = cannonColor;
    if (weaponsLv >= 1 || shipId === 'titan' || shipId === 'apex') {
      targetCtx.fillRect(-radius * 0.15, -radius * 0.92 * topScale - 1.5, radius * 0.85, Math.max(2.5, radius * 0.14));
      targetCtx.fillRect(-radius * 0.15, radius * 0.92 * botScale - 1.5, radius * 0.85, Math.max(2.5, radius * 0.14));
    }
    if (weaponsLv >= 3) {
      targetCtx.fillRect(-radius * 0.3, -radius * 1.22 * topScale - 1.5, radius * 0.75, Math.max(2.2, radius * 0.12));
      targetCtx.fillRect(-radius * 0.3, radius * 1.22 * botScale - 1.5, radius * 0.75, Math.max(2.2, radius * 0.12));
    }

    // 3D Shaded Wings per ship class
    const wingSpan = radius * ((shipId === 'titan' ? 1.42 : shipId === 'apex' ? 1.48 : 1.28) + Math.min(hullLv, 3) * 0.08);
    const wingTopColor = overdrive ? '#ff5ca8' : dashing ? '#e0ffff' : tint || pal.top;
    const wingBotColor = overdrive ? '#9e1357' : dashing ? '#70e0e0' : tint ? '#1e293b' : pal.bot;
    const wingEdge = tint || (hullLv >= 2 ? '#ffd166' : pal.edge);

    targetCtx.strokeStyle = wingEdge;
    targetCtx.lineWidth = Math.max(1.4, radius * 0.06);

    if (shipId === 'phantom') {
      // Dark obsidian inner stealth core + glowing violet razor-swept blades
      targetCtx.fillStyle = '#0f0722';
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.65, 0);
      targetCtx.lineTo(radius * 0.45, -wingSpan * 1.04 * topScale);
      targetCtx.lineTo(-radius * 1.02, -wingSpan * 0.48 * topScale);
      targetCtx.lineTo(-radius * 0.55, 0);
      targetCtx.lineTo(-radius * 1.02, wingSpan * 0.48 * botScale);
      targetCtx.lineTo(radius * 0.45, wingSpan * 1.04 * botScale);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      targetCtx.fillStyle = wingTopColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.55, 0);
      targetCtx.lineTo(radius * 0.55, -wingSpan * 0.92 * topScale);
      targetCtx.lineTo(-radius * 0.88, -wingSpan * 0.52 * topScale);
      targetCtx.lineTo(-radius * 0.55, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      targetCtx.fillStyle = wingBotColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.55, 0);
      targetCtx.lineTo(radius * 0.55, wingSpan * 0.92 * botScale);
      targetCtx.lineTo(-radius * 0.88, wingSpan * 0.52 * botScale);
      targetCtx.lineTo(-radius * 0.55, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      // Razor plasma wingtip edges
      targetCtx.strokeStyle = '#f0abfc';
      targetCtx.lineWidth = Math.max(2, radius * 0.08);
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.1, -radius * 0.14);
      targetCtx.lineTo(radius * 0.55, -wingSpan * 0.95 * topScale);
      targetCtx.moveTo(radius * 1.1, radius * 0.14);
      targetCtx.lineTo(radius * 0.55, wingSpan * 0.95 * botScale);
      targetCtx.stroke();
    } else if (shipId === 'titan') {
      // Twin-prow armored heavy dreadnought + molten reactor vents
      targetCtx.fillStyle = wingTopColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.42, -radius * 0.34);
      targetCtx.lineTo(radius * 0.34, -wingSpan * 0.98 * topScale);
      targetCtx.lineTo(-radius * 1.02, -wingSpan * 0.96 * topScale);
      targetCtx.lineTo(-radius * 0.72, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      targetCtx.fillStyle = wingBotColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.42, radius * 0.34);
      targetCtx.lineTo(radius * 0.34, wingSpan * 0.98 * botScale);
      targetCtx.lineTo(-radius * 1.02, wingSpan * 0.96 * botScale);
      targetCtx.lineTo(-radius * 0.72, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      // Heavy armored shoulder plates + molten reactor strips
      targetCtx.fillStyle = '#431407';
      targetCtx.fillRect(-radius * 0.55, -wingSpan * 0.72 * topScale, radius * 0.9, wingSpan * 0.28 * topScale);
      targetCtx.fillRect(-radius * 0.55, wingSpan * 0.44 * botScale, radius * 0.9, wingSpan * 0.28 * botScale);
      targetCtx.fillStyle = '#ffd166';
      targetCtx.fillRect(-radius * 0.38, -wingSpan * 0.62 * topScale, radius * 0.55, Math.max(2.5, radius * 0.08));
      targetCtx.fillRect(-radius * 0.38, wingSpan * 0.54 * botScale, radius * 0.55, Math.max(2.5, radius * 0.08));
    } else if (shipId === 'apex' || isTransformed) {
      // CELESTIAL APEX / CRITICAL GOD-FORM: Rotating cosmic halo, prismatic solar wings & floating energy blades!
      const bladeHover = Math.sin(timeSec * (isTransformed ? 6.5 : 4.2)) * radius * 0.12;
      const bladeCopies = isTransformed ? 3 : 1;

      // Rotating cosmic halo ring behind ship
      targetCtx.save();
      targetCtx.rotate(timeSec * (isTransformed ? 2.8 : 1.4));
      targetCtx.strokeStyle = isTransformed ? 'rgba(255, 209, 102, 0.9)' : 'rgba(56, 189, 248, 0.75)';
      targetCtx.lineWidth = Math.max(2, radius * 0.095);
      targetCtx.setLineDash([radius * 0.42, radius * 0.25]);
      targetCtx.beginPath();
      targetCtx.arc(0, 0, radius * (isTransformed ? 1.65 : 1.38), 0, Math.PI * 2);
      targetCtx.stroke();
      if (isTransformed) {
        targetCtx.rotate(-timeSec * 4.5);
        targetCtx.strokeStyle = 'rgba(168, 85, 247, 0.85)';
        targetCtx.beginPath();
        targetCtx.arc(0, 0, radius * 1.32, 0, Math.PI * 2);
        targetCtx.stroke();
      }
      targetCtx.setLineDash([]);
      targetCtx.restore();

      // Outer golden-cyan prismatic wings
      targetCtx.fillStyle = wingTopColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.74, 0);
      targetCtx.lineTo(-radius * 0.1, -wingSpan * 1.08 * topScale);
      targetCtx.lineTo(-radius * 1.02, -wingSpan * 0.78 * topScale);
      targetCtx.lineTo(-radius * 0.62, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      targetCtx.fillStyle = wingBotColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.74, 0);
      targetCtx.lineTo(-radius * 0.1, wingSpan * 1.08 * botScale);
      targetCtx.lineTo(-radius * 1.02, wingSpan * 0.78 * botScale);
      targetCtx.lineTo(-radius * 0.62, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      // Floating detached energy wing-blades hovering outside wings (6 blades in God-Form!)
      targetCtx.fillStyle = isTransformed ? '#ffd166' : '#38bdf8';
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = Math.max(1.2, radius * 0.05);
      for (let b = 0; b < bladeCopies; b++) {
        const shiftX = -b * radius * 0.36;
        const shiftY = b * radius * 0.22;
        [-1, 1].forEach((side) => {
          const yS = (side < 0 ? topScale : botScale) * side;
          targetCtx.beginPath();
          targetCtx.moveTo(radius * 0.55 + shiftX, (wingSpan * 1.08 + bladeHover + shiftY) * yS);
          targetCtx.lineTo(-radius * 0.35 + shiftX, (wingSpan * 1.32 + bladeHover + shiftY) * yS);
          targetCtx.lineTo(-radius * 0.85 + shiftX, (wingSpan * 0.98 + bladeHover + shiftY) * yS);
          targetCtx.closePath();
          targetCtx.fill();
          targetCtx.stroke();
        });
      }

      // Glowing star-diamond crest at dorsal spine
      targetCtx.fillStyle = isTransformed ? '#ffd166' : '#ffffff';
      targetCtx.beginPath();
      targetCtx.moveTo(-radius * 0.08, 0);
      targetCtx.lineTo(-radius * 0.32, -radius * 0.26 * topScale);
      targetCtx.lineTo(-radius * 0.56, 0);
      targetCtx.lineTo(-radius * 0.32, radius * 0.26 * botScale);
      targetCtx.closePath();
      targetCtx.fill();
    } else {
      // Viper starter delta wings
      targetCtx.fillStyle = wingTopColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.48, 0);
      targetCtx.lineTo(-radius * 0.2, -wingSpan * topScale);
      targetCtx.lineTo(-radius * 0.92, -wingSpan * 0.74 * topScale);
      targetCtx.lineTo(-radius * 0.6, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();

      targetCtx.fillStyle = wingBotColor;
      targetCtx.beginPath();
      targetCtx.moveTo(radius * 1.48, 0);
      targetCtx.lineTo(-radius * 0.2, wingSpan * botScale);
      targetCtx.lineTo(-radius * 0.92, wingSpan * 0.74 * botScale);
      targetCtx.lineTo(-radius * 0.6, 0);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.stroke();
    }

    // Dorsal Fuselage Spine (3D metallic center)
    const spineGrad = targetCtx.createLinearGradient(0, -radius * 0.35, 0, radius * 0.35);
    spineGrad.addColorStop(0, '#ffffff');
    spineGrad.addColorStop(0.5, pal.core);
    spineGrad.addColorStop(1, '#0f172a');
    targetCtx.fillStyle = spineGrad;
    targetCtx.beginPath();
    targetCtx.moveTo(radius * 1.55, 0);
    targetCtx.lineTo(-radius * 0.45, -radius * 0.36 * topScale);
    targetCtx.lineTo(-radius * 0.78, 0);
    targetCtx.lineTo(-radius * 0.45, radius * 0.36 * botScale);
    targetCtx.closePath();
    targetCtx.fill();

    // 3D Glass Cockpit Canopy + Specular Highlight
    const domeGrad = targetCtx.createRadialGradient(radius * 0.32, -2, 1, radius * 0.22, 0, radius * 0.48);
    domeGrad.addColorStop(0, '#ffffff');
    domeGrad.addColorStop(0.35, shipId === 'apex' ? '#ffd166' : shipId === 'phantom' ? '#e879f9' : '#38bdf8');
    domeGrad.addColorStop(1, '#0c2461');
    targetCtx.fillStyle = domeGrad;
    targetCtx.beginPath();
    targetCtx.ellipse(radius * 0.22, 0, radius * 0.46, radius * 0.23, 0, 0, Math.PI * 2);
    targetCtx.fill();

    targetCtx.restore();
  }

  // ==================== DOM ELEMENTS ====================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const hudEl = document.getElementById('hud');
  const hudHpBars = document.getElementById('hud-hp-bars');
  const hudScore = document.getElementById('hud-score');
  const hudComboPill = document.getElementById('combo-pill');
  const hudCombo = document.getElementById('hud-combo');
  const hudComboBar = document.getElementById('hud-combo-bar');
  const hudWave = document.getElementById('hud-wave');
  const hudWaveBar = document.getElementById('hud-wave-bar');
  const hudMoney = document.getElementById('hud-money');
  const hudDiamonds = document.getElementById('hud-diamonds');
  const hudPowerups = document.getElementById('hud-powerups');
  const missionPill = document.getElementById('mission-pill');
  const hudMissionText = document.getElementById('hud-mission-text');
  const dangerZoneBadge = document.getElementById('danger-zone-badge');
  const hudDzTimer = document.getElementById('hud-dz-timer');
  const dangerVignette = document.getElementById('danger-vignette');

  const waveBanner = document.getElementById('wave-banner');
  const waveBannerTitle = document.getElementById('wave-banner-title');
  const waveBannerSub = document.getElementById('wave-banner-sub');

  const memeToast = document.getElementById('meme-toast');
  const memePixelCanvas = document.getElementById('meme-pixel-canvas');
  const memeCtx = memePixelCanvas.getContext('2d');
  const memeKicker = document.getElementById('meme-kicker');
  const memeTitle = document.getElementById('meme-title');
  const memeSub = document.getElementById('meme-sub');

  const menuScreen = document.getElementById('menu-screen');
  const shopScreen = document.getElementById('shop-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const controlsScreen = document.getElementById('controls-screen');
  const gameoverScreen = document.getElementById('gameover-screen');
  const mpScreen = document.getElementById('mp-screen');
  const mpGameOverScreen = document.getElementById('mp-gameover-screen');

  const btnControls = document.getElementById('btn-controls');
  const btnPauseControls = document.getElementById('btn-pause-controls');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnPauseFullscreen = document.getElementById('btn-pause-fullscreen');
  const rotateOverlay = document.getElementById('rotate-overlay');
  const btnRotateFullscreen = document.getElementById('btn-rotate-fullscreen');
  const btnRotateBypass = document.getElementById('btn-rotate-bypass');
  const controlModeCards = Array.from(document.querySelectorAll('.control-mode-card'));
  let controlsReturnTo = 'menu';
  let portraitBypassed = false;

  const menuBestScore = document.getElementById('menu-best-score');
  const menuMoney = document.getElementById('menu-money');
  const menuDiamonds = document.getElementById('menu-diamonds');
  const stageShipName = document.getElementById('stage-ship-name');
  const stageShipClass = document.getElementById('stage-ship-class');
  const stageShipStats = document.getElementById('stage-ship-stats');
  const btnShipAction = document.getElementById('btn-ship-action');
  const hangarDrawer = document.getElementById('hangar-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const shopList = document.getElementById('shop-list');
  const btnTabUpgrades = document.getElementById('btn-tab-upgrades');
  const btnTabGadgets = document.getElementById('btn-tab-gadgets');
  const btnTabDiamonds = document.getElementById('btn-tab-diamonds');

  const goScore = document.getElementById('go-score');
  const goWave = document.getElementById('go-wave');
  const goSliced = document.getElementById('go-sliced');
  const goMoney = document.getElementById('go-money');
  const newRecordBadge = document.getElementById('new-record-badge');
  const goNextUpgrade = document.getElementById('go-next-upgrade');
  const btnReviveAd = document.getElementById('btn-revive-ad');
  const btnDoubleMoneyAd = document.getElementById('btn-double-money-ad');

  const muteIcon = document.getElementById('mute-icon');
  const btnMenuMute = document.getElementById('btn-menu-mute');
  const btnHudMute = document.getElementById('btn-mute');

  const touchControls = document.getElementById('touch-controls');
  const joystickZone = document.getElementById('joystick-zone');
  const joystickBase = document.getElementById('joystick-base');
  const joystickKnob = document.getElementById('joystick-knob');
  const btnTouchDash = document.getElementById('btn-touch-dash');

  const gadgetBar = document.getElementById('gadget-bar');
  const btnGadgetEmp = document.getElementById('btn-gadget-emp');
  const btnGadgetDrones = document.getElementById('btn-gadget-drones');
  const btnGadgetMissiles = document.getElementById('btn-gadget-missiles');
  const btnGadgetNova = document.getElementById('btn-gadget-nova');
  const btnGadgetThunder = document.getElementById('btn-gadget-thunder');
  const btnGadgetBlade = document.getElementById('btn-gadget-blade');
  const btnGadgetNanoShield = document.getElementById('btn-gadget-nanoshield');
  const btnGadgetKame = document.getElementById('btn-gadget-kame');
  const stockEmp = document.getElementById('stock-emp');
  const stockDrones = document.getElementById('stock-drones');
  const stockMissiles = document.getElementById('stock-missiles');
  const stockNova = document.getElementById('stock-nova');
  const stockThunder = document.getElementById('stock-thunder');
  const stockBlade = document.getElementById('stock-blade');
  const stockNanoShield = document.getElementById('stock-nanoshield');
  const stockKame = document.getElementById('stock-kame');
  const cdEmp = document.getElementById('cd-emp');
  const cdDrones = document.getElementById('cd-drones');
  const cdMissiles = document.getElementById('cd-missiles');
  const cdNova = document.getElementById('cd-nova');
  const cdThunder = document.getElementById('cd-thunder');
  const cdBlade = document.getElementById('cd-blade');
  const cdNanoShield = document.getElementById('cd-nanoshield');
  const cdKame = document.getElementById('cd-kame');

  // Engine State
  let save = loadSave();
  window.SoundFX.setMuted(save.muted);
  window.PortalSDK.init();

  let state = 'menu';
  let browseShipIdx = Math.max(0, SHIP_DEFS.findIndex((s) => s.id === save.selectedShip));
  let activeDrawerTab = null; // null | 'upgrades' | 'gadgets' | 'diamonds'
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let worldScale = 1;
  let viewWorldW = 960;
  let viewWorldH = 640;

  let lastTime = performance.now();
  let totalTime = 0;
  let bannerTimer = 0;
  let memeTimer = 0;
  let hitstopTimer = 0;
  let shakeTime = 0;
  let shakeIntensity = 0;
  let gridPulse = 0;
  let runsCompleted = 0;
  let menuCruiseX = 0;
  let menuCruiseY = 0;

  const cam = { x: 0, y: 0 };

  const keys = Object.create(null);
  const pointer = { active: false, screenX: 0, screenY: 0 };
  const touchJoy = { active: false, id: null, originX: 0, originY: 0, dx: 0, dy: 0 };
  let isTouchDevice = false;

  let run = null;
  let starLayers = [];
  let nebulae = [];
  let menuRocks = [];

  function initSpaceBackdrop() {
    starLayers = [];
    const layerConfigs = [
      { count: 65, parallax: 0.18, minR: 0.9, maxR: 1.5, alpha: 0.4, color: '#9ab8ff' },
      { count: 55, parallax: 0.48, minR: 1.3, maxR: 2.3, alpha: 0.7, color: '#e2f1ff' },
      { count: 38, parallax: 0.92, minR: 1.8, maxR: 3.1, alpha: 0.95, color: '#00f5d4' }
    ];
    for (const cfg of layerConfigs) {
      for (let i = 0; i < cfg.count; i++) {
        starLayers.push({
          x: Math.random() * 2000,
          y: Math.random() * 2000,
          r: rand(cfg.minR, cfg.maxR),
          alpha: rand(cfg.alpha * 0.5, cfg.alpha),
          parallax: cfg.parallax,
          color: cfg.color
        });
      }
    }

    nebulae = [
      { x: -350, y: -220, r: 440, parallax: 0.18, color: 'rgba(155, 93, 229, 0.18)' },
      { x: 460, y: 240, r: 500, parallax: 0.22, color: 'rgba(0, 187, 249, 0.16)' },
      { x: -200, y: 580, r: 400, parallax: 0.15, color: 'rgba(255, 46, 147, 0.12)' },
      { x: 780, y: -420, r: 460, parallax: 0.25, color: 'rgba(0, 245, 212, 0.12)' }
    ];

    menuRocks = [];
    for (let i = 0; i < 9; i++) {
      const magma = i % 3 === 0;
      menuRocks.push({
        x: rand(-700, 700),
        y: rand(-450, 450),
        radius: rand(14, 28),
        rx: rand(0, Math.PI * 2),
        ry: rand(0, Math.PI * 2),
        rz: rand(0, Math.PI * 2),
        vrx: rand(-1.4, 1.4),
        vry: rand(-1.4, 1.4),
        mesh: createRockMesh3D(),
        rgb: magma ? [185, 80, 65] : [110, 138, 190],
        rim: magma ? '#ff5400' : '#7f9cf5'
      });
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    worldScale = clamp(Math.min(viewW, viewH) / 680, 0.56, 1.25);
    viewWorldW = viewW / worldScale;
    viewWorldH = viewH / worldScale;
    if (typeof syncRotateOverlay === 'function') syncRotateOverlay();
  }

  function clearInputs() {
    for (const k in keys) keys[k] = false;
    pointer.active = false;
    touchJoy.active = false;
    touchJoy.dx = 0;
    touchJoy.dy = 0;
    joystickBase.classList.add('hidden');
  }

  function createRun() {
    const ship = getSelectedShipDef();
    const weaponsLv = save.upgrades.weapons || 0;
    const thrustersLv = save.upgrades.thrusters || 0;
    const hullLv = save.upgrades.hull || 0;
    const bountyLv = save.upgrades.bounty || 0;
    const critLv = save.upgrades.crit || 0;
    const overdriveLv = save.upgrades.overdrive || 0;
    const wingmanLv = save.upgrades.wingman || 0;
    const nanobotsLv = save.upgrades.nanobots || 0;
    const empLv = save.upgrades.gadgetEmp || 0;
    const dronesLv = save.upgrades.gadgetDrones || 0;
    const missilesLv = save.upgrades.gadgetMissiles || 0;
    const beamsLv = save.upgrades.gadgetBeams || 0;
    const thunderLv = save.upgrades.gadgetThunder || 0;
    const bladeLv = save.upgrades.gadgetDeathblade || 0;
    const nanoShieldLv = save.upgrades.gadgetNanoshield || 0;
    const kameLv = save.upgrades.gadgetKamehameha || 0;

    const hasAegis = hasDiamondGear('aegis');
    const hasHarvester = hasDiamondGear('harvester');
    const hasChrono = hasDiamondGear('chrono');
    const hasSplitter = hasDiamondGear('splitter');
    const cdMult = hasChrono ? 0.75 : 1;

    cam.x = 0;
    cam.y = 0;

    const maxHp = 3 + hullLv + (ship.hpBonus || 0);

    return {
      score: 0,
      wave: 1,
      waveTimer: 0,
      waveDuration: 20,
      dangerZoneTimer: 0,
      dangerZoneDuration: 60, // 1-minute Danger Zone
      dangerBossSpawned: false,
      mineTimer: 6,
      vortexTimer: 11,
      barrelTimer: 9,
      cargoTimer: 18,
      spawnTimer: 0.65,
      asteroidTimer: 1.8,
      powerupTimer: 9,
      slicedCount: 0,
      moneyEarned: 0,
      diamondsEarned: 0,
      combo: 1,
      comboTimer: 0,
      comboMaxTime: 3.2 + overdriveLv * 0.55,
      feverArmed: true,
      streakCount: 0,
      streakTimer: 0,
      missionsCompleted: 0,
      mission: null,
      reviveUsed: false,
      doubleMoneyUsed: false,

      player: {
        shipId: ship.id,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: -Math.PI / 2,
        bank: 0,
        radius: ship.radius || 15,
        baseSpeed: 360 * (1 + thrustersLv * 0.1) * (ship.speedMult || 1),
        hp: maxHp,
        maxHp,
        dashCooldown: 0,
        dashMaxCooldown: Math.max(0.55, 1.55 * Math.pow(0.87, thrustersLv)),
        dashTimer: 0,
        dashDuration: 0.2,
        dashDirX: 1,
        dashDirY: 0,
        fireTimer: 0,
        fireInterval: Math.max(0.12, (0.34 - weaponsLv * 0.036) / (ship.fireMult || 1)),
        shotBurstCount: 0,
        dmgBonus: ship.dmgBonus || 0,
        weaponsLv,
        thrustersLv,
        hullLv,
        bountyMult: (1 + bountyLv * 0.32) * (ship.bountyMult || 1),
        critLv,
        overdriveLv,
        wingmanLv,
        nanobotsLv,
        wingmanTimer: 0.4,
        nanoHealInterval: nanobotsLv > 0 ? Math.max(16, 48 - nanobotsLv * 7) : 0,
        nanoHealTimer: nanobotsLv > 0 ? Math.max(16, 48 - nanobotsLv * 7) : 0,
        empLv,
        dronesLv,
        missilesLv,
        beamsLv,
        thunderLv,
        bladeLv,
        nanoShieldLv,
        kameLv,
        empCooldown: 0,
        empMaxCooldown: Math.max(4.5, (11 - empLv * 1.3) * cdMult),
        dronesCooldown: 0,
        dronesMaxCooldown: Math.max(7.5, (17 - dronesLv * 1.5) * cdMult),
        dronesTimer: 0,
        droneFireTimer: 0,
        missilesCooldown: 0,
        missilesMaxCooldown: Math.max(4.5, (12 - missilesLv * 1.4) * cdMult),
        beamsCooldown: 0,
        beamsMaxCooldown: Math.max(6, (14 - beamsLv * 1.5) * cdMult),
        thunderCooldown: 0,
        thunderMaxCooldown: Math.max(4.5, (10 - thunderLv * 1.2) * cdMult),
        bladeCooldown: 0,
        bladeMaxCooldown: Math.max(6, (15 - bladeLv * 1.4) * cdMult),
        bladeTimer: 0,
        nanoShieldCooldown: 0,
        nanoShieldMaxCooldown: Math.max(6, (15 - nanoShieldLv * 1.4) * cdMult),
        nanoShieldTimer: 0,
        kameCooldown: 0,
        kameMaxCooldown: Math.max(8, (18 - kameLv * 1.5) * cdMult),
        kameChargeTimer: 0,
        kameBeamTimer: 0,
        kameTickTimer: 0,
        kameFromTransform: false,
        novaBeamTimer: 0,
        novaTickTimer: 0,
        transformTimer: 0,
        transformUsed: false,
        baseSkillsSnapshot: {
          weaponsLv,
          thrustersLv,
          critLv,
          wingmanLv,
          baseSpeed: 360 * (1 + thrustersLv * 0.1) * (ship.speedMult || 1),
          fireInterval: Math.max(0.12, (0.34 - weaponsLv * 0.036) / (ship.fireMult || 1)),
          dashMaxCooldown: Math.max(0.55, 1.55 * Math.pow(0.87, thrustersLv))
        },
        invulnTimer: 1.0,
        shield: hullLv >= 2 || hasAegis || ship.id === 'titan',
        shieldRegenTime: hasAegis ? 8.4 : 14,
        shieldRegenTimer: 0,
        hasAegis,
        hasHarvester,
        hasChrono,
        hasSplitter,
        chronoSaveUsed: false,
        magnetTimer: 0,
        overdriveTimer: 0,
        chronoTimer: 0,
        pickupRadius: 68 * (1 + bountyLv * 0.38) * (hasHarvester ? 2 : 1),
        trail: []
      },

      enemies: [],
      asteroids: [],
      mines: [],
      vortices: [],
      barrels: [],
      cargoPods: [],
      playerShots: [],
      missiles: [],
      bullets: [],
      coins: [],
      diamonds: [],
      powerups: [],
      particles: [],
      slashLines: [],
      lightningBolts: [],
      popups: [],
      shockwaves: [],
      memePop: null
    };
  }

  function rollMission(wave) {
    const pool = [
      { type: 'kill', label: 'DEFEAT ALIENS', target: 6 + Math.min(12, wave * 2), progress: 0, reward: 16 + wave * 4 },
      { type: 'dash', label: 'HYPER-DASH KILLS', target: 4 + Math.min(6, Math.floor(wave / 2)), progress: 0, reward: 20 + wave * 5 },
      { type: 'meteor', label: 'SMASH METEORITES', target: 4 + Math.min(6, Math.floor(wave / 2)), progress: 0, reward: 16 + wave * 4 },
      { type: 'money', label: 'COLLECT $ MONEY', target: 25 + wave * 12, progress: 0, reward: 18 + wave * 4 }
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function addRunMoney(rawAmount) {
    if (!run || rawAmount <= 0) return 0;
    const isGodForm = Boolean(run.player && run.player.transformTimer > 0);
    const actual = isGodForm ? Math.round(rawAmount * 0.1) : rawAmount;
    if (actual > 0) {
      save.money += actual;
      run.moneyEarned += actual;
      writeSave(save);
    }
    return actual;
  }

  function advanceMission(type, amount = 1) {
    if (!run || !run.mission) return;
    if (run.mission.type !== type) return;
    run.mission.progress += amount;
    if (run.mission.progress >= run.mission.target) {
      const reward = addRunMoney(run.mission.reward);
      run.missionsCompleted += 1;
      const diamondBonus = run.missionsCompleted % 2 === 0 ? 1 : 0;
      save.diamonds += diamondBonus;
      run.diamondsEarned += diamondBonus;
      run.score += run.mission.reward * 8;
      writeSave(save);
      window.SoundFX.playMissionComplete();
      const dTxt = diamondBonus > 0 ? ` +${diamondBonus}💎` : '';
      addPopup(run.player.x, run.player.y - 34, `MISSION CLEAR +$${reward}${dTxt}!`, '#ffd166', 19);
      run.mission = rollMission(run.wave);
    }
  }

  function startDangerZone() {
    run.dangerZoneTimer = run.dangerZoneDuration; // 60 seconds (1 minute)
    run.dangerBossSpawned = false;
    run.mineTimer = 1.4;
    dangerVignette.classList.remove('hidden');
    dangerZoneBadge.classList.remove('hidden');
    showWaveBanner('☠ 1-MIN DANGER ZONE! ☠', 'METEOR STORMS • PLASMA MINES • 2X LOOT + 3💎 REWARD', true);
    window.SoundFX.playDangerSiren();
    triggerShake(12, 0.45);
  }

  function endDangerZone() {
    run.dangerZoneTimer = 0;
    dangerVignette.classList.add('hidden');
    dangerZoneBadge.classList.add('hidden');

    const bonusMoney = addRunMoney(75 + run.wave * 12);
    const bonusDiamonds = 3;
    const bonusScore = 1500 + run.wave * 250;
    save.diamonds += bonusDiamonds;
    run.diamondsEarned += bonusDiamonds;
    run.score += bonusScore;
    writeSave(save);

    const p = run.player;
    if (p.hp < p.maxHp) p.hp += 1;
    triggerEMP(p.x, p.y, 420);
    window.PortalSDK.happyTime();
    showWaveBanner('DANGER ZONE SURVIVED!', `+$${bonusMoney} • +${bonusDiamonds}💎 • +${bonusScore} SCORE • +1 HULL`, false);
    triggerMemeReaction({
      style: 'celebrate',
      kicker: '🎺 DANGER SURVIVOR',
      title: 'ABSOLUTE MADLAD!!',
      sub: 'SURVIVED 1 MIN DANGER ZONE (+3💎)',
      sfx: 'playMemeCelebrate',
      cash: 0
    });

    // Advance cleanly to next wave after surviving the 1-minute Danger Zone
    run.wave += 1;
    run.waveTimer = 0;
    if (run.wave % 5 === 0) {
      setTimeout(() => {
        if (run && state === 'playing') spawnBoss(run.wave);
      }, 2200);
    }
  }

  function seedInitialAsteroids() {
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7 + rand(-0.3, 0.3);
      const d = rand(250, 560);
      spawnAsteroidAt(Math.cos(a) * d, Math.sin(a) * d);
    }
  }

  function showOverlay(screenEl) {
    [menuScreen, shopScreen, pauseScreen, controlsScreen, gameoverScreen, mpScreen, mpGameOverScreen].forEach((el) => {
      if (el) el.classList.remove('active');
    });
    if (screenEl) screenEl.classList.add('active');
  }

  function getControlModeLabel(mode = save.controlMode || 'auto') {
    const map = { auto: 'AUTO', keyboard: 'KEYS', mouse: 'MOUSE', touch: 'TOUCH' };
    return map[mode] || 'AUTO';
  }

  function shouldShowTouchControls() {
    const mode = save.controlMode || 'auto';
    if (mode === 'touch') return true;
    if (mode === 'keyboard') return false;
    if (mode === 'mouse') return isTouchDevice;
    return isTouchDevice;
  }

  function syncTouchVisibility() {
    const mode = save.controlMode || 'auto';
    const inGame = state === 'playing' || state === 'pvp';
    const showAll = inGame && shouldShowTouchControls();
    touchControls.classList.toggle('hidden', !showAll);
    // In finger-drag 'mouse' mode on touchscreens, hide the thumbstick zone so canvas drag steers smoothly, keeping Dash button!
    if (joystickZone) {
      joystickZone.classList.toggle('hidden', mode === 'mouse');
    }
  }

  function syncControlsUI() {
    const mode = save.controlMode || 'auto';
    const tag = getControlModeLabel(mode);
    if (btnControls) btnControls.textContent = `🎮 ${tag}`;
    if (btnPauseControls) btnPauseControls.textContent = `🎮 CONTROLS: ${tag}`;
    controlModeCards.forEach((card) => {
      card.classList.toggle('active', card.dataset.mode === mode);
    });
    syncTouchVisibility();
  }

  function updateMuteUI() {
    muteIcon.textContent = save.muted ? '🔇' : '🔊';
    if (btnHudMute) btnHudMute.classList.toggle('muted-state', Boolean(save.muted));
    btnMenuMute.textContent = save.muted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON';
    btnMenuMute.classList.toggle('muted-state', Boolean(save.muted));
  }

  function syncShipStageUI() {
    const ship = SHIP_DEFS[browseShipIdx] || SHIP_DEFS[0];
    const unlocked = save.unlockedShips.includes(ship.id);
    const equipped = save.selectedShip === ship.id;

    stageShipName.textContent = ship.name;
    stageShipClass.textContent = ship.role;
    stageShipStats.textContent = ship.statsLabel;

    btnShipAction.classList.remove('btn-diamond', 'btn-gold', 'btn-primary');
    if (equipped) {
      btnShipAction.textContent = '✓ EQUIPPED';
      btnShipAction.disabled = true;
      btnShipAction.classList.add('btn-primary');
    } else if (unlocked) {
      btnShipAction.textContent = 'EQUIP SHIP';
      btnShipAction.disabled = false;
      btnShipAction.classList.add('btn-primary');
    } else if (ship.costType === 'diamonds') {
      btnShipAction.textContent = `BUY 💎 ${ship.cost}`;
      btnShipAction.disabled = save.diamonds < ship.cost;
      btnShipAction.classList.add('btn-diamond');
    } else {
      btnShipAction.textContent = `BUY $ ${ship.cost}`;
      btnShipAction.disabled = save.money < ship.cost;
      btnShipAction.classList.add('btn-gold');
    }
  }

  function refreshMenuStats() {
    menuBestScore.textContent = save.highScore.toLocaleString();
    menuMoney.textContent = '$ ' + save.money.toLocaleString();
    menuDiamonds.textContent = '💎 ' + save.diamonds.toLocaleString();
    syncShipStageUI();
    updateMuteUI();
    syncControlsUI();
  }

  function getUpgradeCost(def, level) {
    return Math.round(def.baseCost * Math.pow(def.costScale, level));
  }

  function setDrawerTab(tab) {
    if (tab && activeDrawerTab === tab && !hangarDrawer.classList.contains('hidden')) {
      activeDrawerTab = null;
    } else {
      activeDrawerTab = tab;
    }

    btnTabUpgrades.classList.toggle('active', activeDrawerTab === 'upgrades');
    btnTabGadgets.classList.toggle('active', activeDrawerTab === 'gadgets');
    btnTabDiamonds.classList.toggle('active', activeDrawerTab === 'diamonds');

    if (!activeDrawerTab) {
      hangarDrawer.classList.add('hidden');
      return;
    }
    hangarDrawer.classList.remove('hidden');
    renderShop();
  }

  function createPixelThumb(spec, isDiamond = false) {
    const artBox = document.createElement('div');
    artBox.className = 'shop-gadget-art' + (isDiamond ? ' diamond-art' : '');
    const gCanvas = document.createElement('canvas');
    gCanvas.width = 16;
    gCanvas.height = 16;
    const gCtx = gCanvas.getContext('2d');
    drawPixelSpec(gCtx, spec, 0, 0, 1);
    artBox.appendChild(gCanvas);
    return artBox;
  }

  function renderShop() {
    if (!activeDrawerTab) return;
    shopList.innerHTML = '';

    if (activeDrawerTab === 'upgrades') {
      drawerTitle.textContent = 'SHIP UPGRADES (EARLY CHEAP -> HIGH TIER)';
      UPGRADE_DEFS.forEach((def) => {
        const level = save.upgrades[def.id] || 0;
        const isMax = level >= def.maxLevel;
        const cost = getUpgradeCost(def, level);

        const card = document.createElement('div');
        card.className = 'drawer-card';

        const top = document.createElement('div');
        top.className = 'drawer-card-top';

        const head = document.createElement('div');
        head.className = 'shop-gadget-head';

        const artBox = createPixelThumb(PIXEL_UPGRADES[def.id], false);

        const info = document.createElement('div');
        info.className = 'shop-info';
        const title = document.createElement('h3');
        title.textContent = `${def.name} (Lv ${level}/${def.maxLevel})`;
        const desc = document.createElement('p');
        desc.textContent = def.desc;
        const pips = document.createElement('div');
        pips.className = 'level-pips';
        for (let i = 0; i < def.maxLevel; i++) {
          const pip = document.createElement('span');
          pip.className = 'pip' + (i < level ? ' filled' : '');
          pips.appendChild(pip);
        }
        info.appendChild(title);
        info.appendChild(desc);
        info.appendChild(pips);

        head.appendChild(artBox);
        head.appendChild(info);
        top.appendChild(head);

        const actions = document.createElement('div');
        actions.className = 'drawer-card-actions';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn buy-btn btn-shop-buy';
        if (isMax) {
          btn.textContent = 'MAXED';
          btn.disabled = true;
        } else {
          btn.textContent = `UPGRADE $ ${cost}`;
          btn.disabled = save.money < cost;
          btn.onclick = () => {
            window.SoundFX.init();
            if (save.money >= cost && level < def.maxLevel) {
              save.money -= cost;
              save.upgrades[def.id] = level + 1;
              writeSave(save);
              window.SoundFX.playPowerup();
              refreshMenuStats();
              renderShop();
            }
          };
        }
        actions.appendChild(btn);

        card.appendChild(top);
        card.appendChild(actions);
        shopList.appendChild(card);
      });
    } else if (activeDrawerTab === 'gadgets') {
      drawerTitle.textContent = 'GADGETS & AMMO (LIMITED USE PER MISSION)';
      GADGET_SHOP_DEFS.forEach((def) => {
        const stock = save.gadgetStock[def.id] || 0;
        const level = save.upgrades[def.upgradeId] || 0;
        const isMax = level >= def.maxLevel;
        const upCost = getUpgradeCost(def, level);

        const card = document.createElement('div');
        card.className = 'drawer-card';

        const top = document.createElement('div');
        top.className = 'drawer-card-top';

        const head = document.createElement('div');
        head.className = 'shop-gadget-head';

        const artBox = createPixelThumb(PIXEL_GADGETS[def.id], false);

        const info = document.createElement('div');
        info.className = 'shop-info';
        const title = document.createElement('h3');
        title.textContent = `${def.name} • Lv ${level}/${def.maxLevel}`;
        const desc = document.createElement('p');
        desc.textContent = def.desc;
        info.appendChild(title);
        info.appendChild(desc);

        head.appendChild(artBox);
        head.appendChild(info);

        const stockTag = document.createElement('span');
        stockTag.className = 'stock-tag';
        stockTag.textContent = `STOCK: ${stock}`;

        top.appendChild(head);
        top.appendChild(stockTag);

        const actions = document.createElement('div');
        actions.className = 'drawer-card-actions';

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'btn btn-gold btn-shop-buy';
        buyBtn.textContent = `+${def.packSize} ${def.ammoLabel} ($${def.packCost})`;
        buyBtn.disabled = save.money < def.packCost || stock >= 99;
        buyBtn.onclick = () => {
          window.SoundFX.init();
          if (save.money >= def.packCost && stock < 99) {
            save.money -= def.packCost;
            save.gadgetStock[def.id] = Math.min(99, (save.gadgetStock[def.id] || 0) + def.packSize);
            writeSave(save);
            window.SoundFX.playCoin();
            refreshMenuStats();
            renderShop();
          }
        };

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn buy-btn btn-shop-buy';
        if (isMax) {
          upBtn.textContent = 'LV MAX';
          upBtn.disabled = true;
        } else {
          upBtn.textContent = `UPGRADE ($${upCost})`;
          upBtn.disabled = save.money < upCost;
          upBtn.onclick = () => {
            window.SoundFX.init();
            if (save.money >= upCost && level < def.maxLevel) {
              save.money -= upCost;
              save.upgrades[def.upgradeId] = level + 1;
              writeSave(save);
              window.SoundFX.playPowerup();
              refreshMenuStats();
              renderShop();
            }
          };
        }

        actions.appendChild(buyBtn);
        actions.appendChild(upBtn);
        card.appendChild(top);
        card.appendChild(actions);
        shopList.appendChild(card);
      });
    } else if (activeDrawerTab === 'diamonds') {
      drawerTitle.textContent = '💎 SPECIAL DIAMOND EQUIPMENTS (EARN FROM BOSS & DANGER ZONE)';
      DIAMOND_GEAR_DEFS.forEach((gear) => {
        const unlocked = save.unlockedDiamondGear.includes(gear.id);
        const equipped = hasDiamondGear(gear.id);

        const card = document.createElement('div');
        card.className = 'drawer-card diamond-card';

        const top = document.createElement('div');
        top.className = 'drawer-card-top';

        const head = document.createElement('div');
        head.className = 'shop-gadget-head';

        const artBox = createPixelThumb(PIXEL_DIAMOND_GEAR[gear.id], true);

        const info = document.createElement('div');
        info.className = 'shop-info';
        const title = document.createElement('h3');
        title.textContent = `💎 ${gear.name}`;
        const desc = document.createElement('p');
        desc.textContent = gear.desc;
        info.appendChild(title);
        info.appendChild(desc);

        head.appendChild(artBox);
        head.appendChild(info);

        const tag = document.createElement('span');
        tag.className = 'stock-tag';
        tag.textContent = equipped ? 'ACTIVE' : unlocked ? 'OWNED' : `💎 ${gear.cost}`;

        top.appendChild(head);
        top.appendChild(tag);

        const actions = document.createElement('div');
        actions.className = 'drawer-card-actions';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = unlocked ? 'btn btn-primary btn-shop-buy' : 'btn btn-diamond btn-shop-buy';
        if (!unlocked) {
          btn.textContent = `UNLOCK 💎 ${gear.cost}`;
          btn.disabled = save.diamonds < gear.cost;
          btn.onclick = () => {
            window.SoundFX.init();
            if (save.diamonds >= gear.cost) {
              save.diamonds -= gear.cost;
              save.unlockedDiamondGear.push(gear.id);
              save.equippedDiamondGear.push(gear.id);
              writeSave(save);
              window.SoundFX.playDiamond();
              refreshMenuStats();
              renderShop();
            }
          };
        } else {
          btn.textContent = equipped ? '✓ EQUIPPED (CLICK TO OFF)' : 'EQUIP GEAR';
          btn.onclick = () => {
            window.SoundFX.init();
            if (equipped) {
              save.equippedDiamondGear = save.equippedDiamondGear.filter((id) => id !== gear.id);
            } else {
              save.equippedDiamondGear.push(gear.id);
            }
            writeSave(save);
            window.SoundFX.playClick();
            renderShop();
          };
        }

        actions.appendChild(btn);
        card.appendChild(top);
        card.appendChild(actions);
        shopList.appendChild(card);
      });
    }
  }

  function showWaveBanner(title, sub, isDanger = false) {
    waveBannerTitle.textContent = title;
    waveBannerSub.textContent = sub;
    waveBanner.classList.toggle('danger-mode', isDanger);
    waveBanner.classList.remove('hidden');
    bannerTimer = isDanger ? 3.2 : 2.1;
  }

  function startNewGame() {
    window.SoundFX.init();
    window.SoundFX.playClick();
    clearInputs();
    run = createRun();
    run.mission = rollMission(1);
    seedInitialAsteroids();
    state = 'playing';
    showOverlay(null);
    hudEl.classList.remove('hidden');
    gadgetBar.classList.remove('hidden');
    btnGadgetDrones.classList.remove('hidden');
    btnGadgetNova.classList.remove('hidden');
    btnGadgetThunder.classList.remove('hidden');
    btnGadgetBlade.classList.remove('hidden');
    btnGadgetNanoShield.classList.remove('hidden');
    btnGadgetKame.classList.remove('hidden');
    dangerVignette.classList.add('hidden');
    dangerZoneBadge.classList.add('hidden');
    memeToast.classList.add('hidden');
    memeTimer = 0;
    waveBanner.classList.remove('danger-mode');
    syncTouchVisibility();
    if (isTouchDevice && !isFullscreenActive()) requestGameFullscreen(true);
    showWaveBanner('WAVE 1', 'DEFEAT ALIENS • DANGER ZONE AT WAVE 4!');
    window.SoundFX.setBgmMode('combat');
    window.PortalSDK.gameplayStart();
    updateHUD();
  }

  function triggerShake(intensity, duration) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTime = Math.max(shakeTime, duration);
  }

  function normalizeAngle(a) {
    if (!Number.isFinite(a)) return 0;
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  function addPopup(x, y, text, color = '#00f5d4', size = 16) {
    if (run.popups.length >= 40) run.popups.shift();
    run.popups.push({ x, y, text, color, size, life: 0.75, maxLife: 0.75 });
  }

  function spawnParticles(x, y, color, count = 14, speed = 220) {
    const room = 260 - run.particles.length;
    if (room <= 0) return;
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(speed * 0.35, speed);
      run.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: rand(0.25, 0.55),
        maxLife: 0.55,
        size: rand(2, 4.8),
        color
      });
    }
  }

  function spawnShockwave(x, y, color, maxRadius = 180) {
    if (run.shockwaves.length >= 20) run.shockwaves.shift();
    run.shockwaves.push({
      x,
      y,
      radius: 10,
      maxRadius,
      color,
      life: 0.35,
      maxLife: 0.35
    });
  }

  function spawnCoins(x, y, count, moneyPerCoin = 5) {
    for (let i = 0; i < count; i++) {
      if (run.coins.length >= 140) {
        const target = run.coins[i % run.coins.length];
        target.money += moneyPerCoin;
        target.scoreVal += 25;
        continue;
      }
      const a = Math.random() * Math.PI * 2;
      const s = rand(45, 135);
      run.coins.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        money: moneyPerCoin,
        scoreVal: 25,
        radius: 8,
        spin: rand(0, Math.PI * 2),
        life: 18
      });
    }
  }

  function spawnDiamonds(x, y, count = 1) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(55, 145);
      run.diamonds.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        amount: 1,
        radius: 10,
        spin: rand(0, Math.PI * 2),
        life: 24
      });
    }
  }

  function spawnPowerup(x, y, forcedType = null) {
    const types = ['shield', 'magnet', 'overdrive', 'repair', 'chrono'];
    const type = forcedType || types[Math.floor(Math.random() * types.length)];
    run.powerups.push({
      x,
      y,
      type,
      radius: 16,
      life: 24,
      pulse: 0
    });
  }

  function getSpawnAroundCamera(extraMargin = 95) {
    const halfW = viewWorldW / 2 + extraMargin;
    const halfH = viewWorldH / 2 + extraMargin;
    const side = Math.floor(Math.random() * 4);
    if (side === 0) return { x: cam.x + rand(-halfW, halfW), y: cam.y - halfH };
    if (side === 1) return { x: cam.x + halfW, y: cam.y + rand(-halfH, halfH) };
    if (side === 2) return { x: cam.x + rand(-halfW, halfW), y: cam.y + halfH };
    return { x: cam.x - halfW, y: cam.y + rand(-halfH, halfH) };
  }

  function spawnAsteroidAt(x, y, fastMeteor = false) {
    const w = run ? run.wave : 1;
    const inDz = Boolean(run && run.dangerZoneTimer > 0);
    const r = fastMeteor ? rand(24, 34) : rand(22, 38);
    let vx = 0;
    let vy = 0;
    if (fastMeteor && run) {
      // Aim fast meteor streak across the player's vicinity
      const aimX = run.player.x + rand(-180, 180);
      const aimY = run.player.y + rand(-180, 180);
      const a = Math.atan2(aimY - y, aimX - x);
      const spd = rand(180, 270) + w * 8;
      vx = Math.cos(a) * spd;
      vy = Math.sin(a) * spd;
    } else {
      const driftA = Math.random() * Math.PI * 2;
      const driftS = rand(24, 58) * (1 + Math.min(w - 1, 15) * 0.08) * (inDz ? 1.4 : 1);
      vx = Math.cos(driftA) * driftS;
      vy = Math.sin(driftA) * driftS;
    }
    const isMagma = fastMeteor || Math.random() < Math.min(0.75, 0.3 + w * 0.045);
    const hp = Math.ceil(r / 18) + Math.floor((w - 1) / 3);
    run.asteroids.push({
      x,
      y,
      vx,
      vy,
      radius: r,
      hp,
      maxHp: hp,
      grazed: false,
      rx: rand(0, Math.PI * 2),
      ry: rand(0, Math.PI * 2),
      rz: rand(0, Math.PI * 2),
      vrx: rand(-1.6, 1.6),
      vry: rand(-1.6, 1.6),
      vrz: rand(-1.1, 1.1),
      mesh: createRockMesh3D(),
      rgb: isMagma ? [195, 85, 70] : [120, 145, 195],
      rim: isMagma ? '#ff5400' : '#7f9cf5'
    });
  }

  function spawnMineAt(x, y) {
    run.mines.push({
      x,
      y,
      radius: 15,
      blastRadius: 84,
      hp: 2,
      state: 'idle', // 'idle' | 'arming'
      armTimer: 0.9,
      pulse: rand(0, Math.PI * 2),
      life: 24
    });
  }

  function spawnVortexAt(x, y) {
    run.vortices.push({
      x,
      y,
      coreRadius: 24,
      pullRadius: 270,
      spin: 0,
      slingshotCd: 0,
      life: 24
    });
  }

  function spawnPlasmaBarrelAt(x, y) {
    run.barrels.push({
      x,
      y,
      radius: 17,
      blastRadius: 270,
      hp: 2,
      pulse: rand(0, Math.PI * 2),
      life: 28
    });
  }

  function detonatePlasmaBarrel(barrel, index) {
    run.barrels.splice(index, 1);
    const { x, y, blastRadius } = barrel;
    spawnShockwave(x, y, '#00f5d4', blastRadius);
    spawnShockwave(x, y, '#ff2e93', blastRadius * 0.72);
    spawnParticles(x, y, '#ffd166', 28, 340);
    triggerShake(11, 0.28);
    gridPulse = 1;
    window.SoundFX.playExplosion();
    addPopup(x, y - 22, '💥 CHAIN DETONATION!', '#ffd166', 19);

    for (let j = run.bullets.length - 1; j >= 0; j--) {
      if (distSq(x, y, run.bullets[j].x, run.bullets[j].y) <= blastRadius * blastRadius) {
        run.bullets.splice(j, 1);
      }
    }
    for (let j = run.enemies.length - 1; j >= 0; j--) {
      const e = run.enemies[j];
      if (distSq(x, y, e.x, e.y) <= blastRadius * blastRadius) {
        damageEnemy(e, j, 5, false);
      }
    }
  }

  function spawnCargoPod() {
    const pos = getSpawnAroundCamera(110);
    const p = run.player;
    const tx = p.x + rand(-240, 240);
    const ty = p.y + rand(-240, 240);
    const a = Math.atan2(ty - pos.y, tx - pos.x);
    const spd = 195 + Math.min(run.wave * 8, 90);
    const hp = 5 + run.wave * 2;
    run.cargoPods.push({
      x: pos.x,
      y: pos.y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      angle: a,
      radius: 22,
      hp,
      maxHp: hp,
      life: 14
    });
    addPopup(p.x, p.y - 44, '💰 GOLDEN CARGO SPOTTED! HUNT IT!', '#ffd166', 17);
    window.SoundFX.playMissionComplete();
  }

  function spawnEnemyForWave() {
    const w = run.wave;
    const inDz = run.dangerZoneTimer > 0;
    const pos = getSpawnAroundCamera(80);
    const roll = Math.random();

    let type = 'interceptor';
    if (w >= 5 && roll > 0.84) type = 'stalker';
    else if (w >= 4 && roll > 0.67) type = 'sniper';
    else if (w >= 3 && roll > 0.5) type = 'carrier';
    else if (w >= 3 && roll > 0.34) type = 'rammer';
    else if (w >= 2 && roll > 0.18) type = 'saucer';

    const speedBoost = (1 + Math.min(w - 1, 18) * 0.095) * (inDz ? 1.24 : 1);
    const baseHp = Math.round(1 + (w - 1) * 0.85);
    const eliteChance = (w >= 3 ? Math.min(0.45, (w - 2) * 0.07) : 0) + (inDz ? 0.22 : 0);
    const isElite = Math.random() < eliteChance;
    const hpScale = isElite ? Math.ceil(baseHp * 1.85) : baseHp;
    const eliteSpeed = isElite ? 1.18 : 1;

    if (type === 'interceptor') {
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        radius: isElite ? 21 : 17,
        hp: hpScale,
        maxHp: hpScale,
        speed: 152 * speedBoost * eliteSpeed,
        color: isElite ? '#ffd166' : '#ff2e63',
        angle: 0
      });
    } else if (type === 'saucer') {
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        radius: isElite ? 24 : 20,
        hp: hpScale + 1,
        maxHp: hpScale + 1,
        speed: 154 * speedBoost * eliteSpeed,
        phase: rand(0, Math.PI * 2),
        fireTimer: Math.max(1.0, 2.6 - w * 0.14),
        color: isElite ? '#ffd166' : '#b565ff',
        angle: 0
      });
    } else if (type === 'rammer') {
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        radius: isElite ? 23 : 19,
        hp: hpScale + 1,
        maxHp: hpScale + 1,
        speed: 140 * speedBoost * eliteSpeed,
        lungeSpeed: 580 + Math.min(w - 1, 15) * 28,
        telegraphTime: Math.max(0.3, 0.65 - w * 0.03),
        state: 'approach',
        timer: rand(0.75, 1.3),
        dirX: 1,
        dirY: 0,
        color: isElite ? '#ffd166' : '#ff7b00',
        angle: 0
      });
    } else if (type === 'sniper') {
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        radius: isElite ? 22 : 18,
        hp: hpScale,
        maxHp: hpScale,
        speed: 158 * (1 + Math.min(w - 1, 12) * 0.05),
        aimTimer: Math.max(0.8, 1.75 - w * 0.08),
        fireInterval: Math.max(0.85, 2.1 - w * 0.1),
        bulletSpeed: Math.min(780, 500 + w * 22),
        aimAngle: 0,
        color: isElite ? '#ff2e93' : '#ffd166',
        angle: 0
      });
    } else if (type === 'carrier') {
      const cHp = Math.ceil(hpScale * 1.9 + 2);
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        radius: isElite ? 30 : 26,
        hp: cHp,
        maxHp: cHp,
        speed: 105 * speedBoost,
        fireTimer: 1.5,
        spawnDroneTimer: 3.4,
        color: isElite ? '#ffd166' : '#06b6d4',
        angle: 0
      });
    } else if (type === 'stalker') {
      run.enemies.push({
        type,
        isElite,
        x: pos.x,
        y: pos.y,
        radius: isElite ? 21 : 17,
        hp: hpScale + 1,
        maxHp: hpScale + 1,
        speed: 185 * speedBoost * eliteSpeed,
        blinkCd: rand(1.4, 2.6),
        blinkWarn: 0,
        blinkTargetX: pos.x,
        blinkTargetY: pos.y,
        color: isElite ? '#ffd166' : '#f43f5e',
        angle: 0
      });
    }
  }

  function spawnBoss(wave) {
    const pos = getSpawnAroundCamera(120);
    const maxHp = 18 + wave * 6;
    run.enemies.push({
      type: 'boss',
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      radius: 48,
      speed: 95 + Math.min(wave, 20) * 5,
      hp: maxHp,
      maxHp,
      fireTimer: 1.8,
      fireInterval: Math.max(1.05, 2.4 - wave * 0.08),
      bulletCount: Math.min(22, 10 + wave),
      bulletSpeed: Math.min(460, 260 + wave * 12),
      hitCooldown: 0,
      color: '#ff2e93',
      angle: 0
    });
    showWaveBanner(`WAVE ${wave} — ALIEN MOTHERSHIP!`, 'EXTREME THREAT • SHATTER THE 3D CORE');
    window.SoundFX.playWaveClear();
  }

  function performDash() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.dashCooldown > 0 || p.dashTimer > 0) return;

    let dx = 0;
    let dy = 0;

    if (pointer.active && !isTouchDevice) {
      const worldMouseX = cam.x + (pointer.screenX - viewW / 2) / worldScale;
      const worldMouseY = cam.y + (pointer.screenY - viewH / 2) / worldScale;
      const mdx = worldMouseX - p.x;
      const mdy = worldMouseY - p.y;
      const md = Math.hypot(mdx, mdy);
      if (md > 8) {
        dx = mdx / md;
        dy = mdy / md;
      }
    }

    if (dx === 0 && dy === 0) {
      if (Math.hypot(p.vx, p.vy) > 30) {
        const len = Math.hypot(p.vx, p.vy);
        dx = p.vx / len;
        dy = p.vy / len;
      } else {
        dx = Math.cos(p.angle);
        dy = Math.sin(p.angle);
      }
    }

    p.dashDirX = dx;
    p.dashDirY = dy;
    p.dashTimer = p.dashDuration;
    p.dashCooldown = p.dashMaxCooldown;
    p.invulnTimer = Math.max(p.invulnTimer, p.dashDuration + 0.08);
    p.angle = Math.atan2(dy, dx);

    gridPulse = 1;
    triggerShake(4, 0.12);
    spawnParticles(p.x, p.y, '#00f5d4', 12, 240);
    window.SoundFX.playDash();
  }

  function fireAutoCannons() {
    const p = run.player;
    let bestTarget = null;
    let bestDistSq = 560 * 560;

    for (const e of run.enemies) {
      const d2 = distSq(p.x, p.y, e.x, e.y);
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestTarget = e;
      }
    }
    if (!bestTarget) {
      for (const a of run.asteroids) {
        const d2 = distSq(p.x, p.y, a.x, a.y);
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestTarget = a;
        }
      }
    }

    if (!bestTarget) return;

    const aimAngle = Math.atan2(bestTarget.y - p.y, bestTarget.x - p.x);
    const barrelCount = Math.min(5, 1 + p.weaponsLv);
    const spreadStep = 0.12;
    const speed = 740 + p.weaponsLv * 25;
    const dmg = (p.weaponsLv >= 4 ? 2 : 1) + (p.dmgBonus || 0);
    p.shotBurstCount += 1;

    for (let i = 0; i < barrelCount; i++) {
      const offset = (i - (barrelCount - 1) / 2) * spreadStep;
      const a = aimAngle + offset;
      const isCrit = p.critLv > 0 && Math.random() < p.critLv * 0.12;
      run.playerShots.push({
        x: p.x + Math.cos(a) * 16,
        y: p.y + Math.sin(a) * 16,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        dmg: isCrit ? dmg * 2 : dmg,
        isCrit,
        radius: isCrit ? 7 : 5,
        pierce: 0,
        color: isCrit ? '#ff2e93' : p.weaponsLv >= 3 ? '#ffd166' : '#00f5d4',
        life: 1.05
      });
    }

    // Diamond Gear: Plasma Rail-Splitter twin piercing heavy rail-bolts on every 4th burst
    if (p.hasSplitter && p.shotBurstCount % 4 === 0) {
      [-0.06, 0.06].forEach((off) => {
        const ra = aimAngle + off;
        run.playerShots.push({
          x: p.x + Math.cos(ra) * 18,
          y: p.y + Math.sin(ra) * 18,
          vx: Math.cos(ra) * 960,
          vy: Math.sin(ra) * 960,
          dmg: dmg + 2,
          radius: 7,
          pierce: 2,
          color: '#38bdf8',
          life: 1.1
        });
      });
    }
    window.SoundFX.playLaser();
  }

  const PIXEL_MEMES = {
    moai: {
      palette: {
        a: '#a855f7', g: '#ffd166', o: '#0f172a', d: '#475569',
        s: '#94a3b8', w: '#e2e8f0', e: '#00f5d4'
      },
      grid: [
        '..a..g....g..a..',
        '.a..oooooooo..a.',
        '...owwwwwwwwo...',
        '..owssssssssdo..',
        '.aowssddddssdoa.',
        '..owsoooosoodo..',
        '..owsoeeosoeeo..',
        '..owssddssddso..',
        '.gowsddsswdsdog.',
        '..owssdsswdsdo..',
        '..owsddddddssdo.',
        '..owsooooooosdo.',
        '.aowsdddddddsdoa',
        '...oddddddddo...',
        '..a.oooooooo.a..',
        '.....g....g.....'
      ]
    },
    shock: {
      palette: {
        r: '#ff2e63', y: '#ffd166', k: '#050612', w: '#ffffff',
        b: '#38bdf8', o: '#fb923c'
      },
      grid: [
        '.y...kkkkkk...y.',
        '..y.kyyyyyyk.y..',
        '...kyyyyyyyyk...',
        '..kyykkkkkkyyk..',
        '..kykwwkkwwkyk..',
        '..kykwkkykwkyk..',
        '..kykwwkkwwkyk..',
        '..kyykkkkkkyyk..',
        '.bkyyyyyyyyyykr.',
        '.bkyyokkkkoyykr.',
        '..kyykkkkkkyyk..',
        '..kyykrrrrkyyk..',
        '..kyykrrrrkyyk..',
        '...kyykkkkyyk...',
        '.r..kkkkkkkk..y.',
        '................'
      ]
    },
    chad: {
      palette: {
        g: '#ffd166', k: '#050612', w: '#ffffff', c: '#00f5d4',
        f: '#f4a261', s: '#b5651d', h: '#334155'
      },
      grid: [
        '....hhhhhhhh....',
        '...hhhhhhhhhh...',
        '..hhhffffffhhh..',
        '..hhffffffffhh..',
        '..kkkkkkkkkkkk..',
        '..kccwkkkkccwk..',
        '..kccckkkkccck..',
        '...kkkkkkkkkk...',
        '..g.ffffffff.g..',
        '....ffssssff....',
        '....ffwwwwff....',
        '....ffffffff....',
        '....ssffffss....',
        '.....ssssss.....',
        '...g..kkkk..g...',
        '................'
      ]
    },
    cook: {
      palette: {
        r: '#ff2e63', o: '#ff7b00', y: '#ffd166', w: '#ffffff',
        k: '#0f172a', p: '#a855f7'
      },
      grid: [
        '..r..o.yy.o..r..',
        '.ro.oyyyyyyo.or.',
        '.oy.yyyyyyyy.yo.',
        '..o.kkkkkkkk.o..',
        '.r.kppppppppk.r.',
        '..kpkkkkkkkkpk..',
        '..kpkwwkkwwkpk..',
        '..kpkkkkkkkkpk..',
        '..kpkoyyyyokpk..',
        '.o.kppppppppk.o.',
        '..r.kkkkkkkk.r..',
        '.y..oooooooo..y.',
        '....rrrrrrrr....',
        '................',
        '................',
        '................'
      ]
    },
    nani: {
      palette: {
        k: '#050612', p: '#312e81', r: '#ff0044', w: '#ffffff', y: '#ffd166'
      },
      grid: [
        '....pppppppp....',
        '...pppppppppp...',
        '..ppkkkkkkkkpp..',
        '..pkkkkkkkkkkp..',
        '.ykkkkkkkkkkkky.',
        'rrrwrrrrrrrrwrrr',
        '.rrrrrrrrrrrrrr.',
        '..kkkkkkkkkkkk..',
        '..kkkkkrrkkkkk..',
        '...kkkkkkkkkk...',
        '...kkkwwwwkkk...',
        '....kkkkkkkk....',
        '..y..........y..',
        '................',
        '................',
        '................'
      ]
    },
    celebrate: {
      palette: {
        g: '#ffd166', r: '#ff2e93', c: '#00f5d4', k: '#050612',
        w: '#ffffff', f: '#fde047'
      },
      grid: [
        '.r..g..gg..g..c.',
        '..c.gggggggg.r..',
        '....gwgwgwgw....',
        '...kkkkkkkkkk...',
        '..kffffffffffk..',
        '..kkkkkkkkkkkk..',
        '..kccwkkkkccwk..',
        '..kkkkkkkkkkkk..',
        '.rkffffffffffkc.',
        '..kffwwwwwwffk..',
        '..kfffwwwwfffk..',
        '...kffffffffk...',
        '.c..kkkkkkkk..r.',
        '....r......c....',
        '................',
        '................'
      ]
    }
  };

  const PIXEL_UPGRADES = {
    weapons: {
      palette: { k: '#050816', s: '#cbd5e1', d: '#475569', c: '#00f5d4', w: '#ffffff', y: '#ffd166' },
      grid: [
        '................',
        '...ccc....ccc...',
        '...cwc....cwc...',
        '...ccc....ccc...',
        '..ksssk..ksssk..',
        '..ksdsk..ksdsk..',
        '..ksdsk..ksdsk..',
        '.kssddk..kddssk.',
        '.ksdddkkkdddksk.',
        '.ksdddyyydddksk.',
        '.kddddywyddddkk.',
        '..kdddddddddk...',
        '..ksssssssssk...',
        '...kkkkkkkkk....',
        '................',
        '................'
      ]
    },
    thrusters: {
      palette: { k: '#050816', s: '#94a3b8', d: '#334155', c: '#00f5d4', w: '#ffffff', o: '#ff7b00', y: '#ffd166' },
      grid: [
        '..........kkkk..',
        '........kkssssk.',
        '.......kssddddk.',
        '......kssddssdk.',
        '.....kssddcwcdk.',
        '....kssddcwwwdk.',
        '...kssdddcwwwk..',
        '..kyoodddsssk...',
        '.ryyooddssssk...',
        '.ryyoodddkkk....',
        'oyyood..........',
        'yo..o...........',
        '................',
        '................',
        '................',
        '................'
      ]
    },
    hull: {
      palette: { k: '#050816', c: '#00f5d4', b: '#0284c7', s: '#cbd5e1', d: '#334155', w: '#ffffff' },
      grid: [
        '................',
        '..cccccccccccc..',
        '.cbbbbwwwwbbbbc.',
        '.cbkkkkkkkkkkbc.',
        '.cbksssssssskbc.',
        '.cbksddddddskbc.',
        '.cbksdwwwwdskbc.',
        '.cbksdwccwdskbc.',
        '..cbksdccdskbc..',
        '..cbksddddskbc..',
        '...cbksssskbc...',
        '...cbkddddkbc...',
        '....cbkkkkbc....',
        '.....ccbbcc.....',
        '.......cc.......',
        '................'
      ]
    },
    bounty: {
      palette: { k: '#050816', r: '#ff2e63', w: '#ffffff', s: '#cbd5e1', y: '#ffd166', g: '#f59e0b', o: '#b45309' },
      grid: [
        '................',
        '..ssss....ssss..',
        '.swwwws..swwwws.',
        '.srrrrs..srrrrs.',
        '.krrrrk..krrrrk.',
        '.krrrrk..krrrrk.',
        '.krrrrk..krrrrk.',
        '..krrrk..krrrk..',
        '..krrrrkkrrrrk..',
        '...krrrrrrrrk...',
        '....kkkkkkkk....',
        '.....yyyyyy.....',
        '....yygwwgyy....',
        '....yggwwggy....',
        '.....yoogoo.....',
        '................'
      ]
    },
    crit: {
      palette: { k: '#050816', y: '#ffd166', w: '#ffffff', o: '#ff7b00', r: '#ff2e63' },
      grid: [
        '........yyy.....',
        '.......yywy.....',
        '......yywwk.....',
        '.....yywwk......',
        '....yywwkyy.....',
        '...yywwwwyyk....',
        '..kwwwwwwwwk....',
        '..kkkwwwwwyk....',
        '....kwwyyyk.....',
        '...kywwyk.......',
        '...ywwyk........',
        '..ywwyk.........',
        '..ywok..........',
        '.yrok...........',
        '.rk.............',
        '................'
      ]
    },
    overdrive: {
      palette: { k: '#050816', m: '#ff2e93', p: '#a855f7', c: '#00f5d4', w: '#ffffff', y: '#ffd166' },
      grid: [
        '......cccc......',
        '....cckkkkcc....',
        '...ckmppppmkc...',
        '..ckmpmyyypmkc..',
        '.ckmpywwwwypmkc.',
        '.ckmpywccwypmkc.',
        '.ckmpywcwcypmkc.',
        '.ckmpywwwwypmkc.',
        '..ckmpyyyypmkc..',
        '..ckmppppppmkc..',
        '...ckmmmmmmkc...',
        '....cckkkkcc....',
        '......cccc......',
        '....yy....yy....',
        '................',
        '................'
      ]
    },
    wingman: {
      palette: { k: '#050816', c: '#00f5d4', y: '#ffd166', s: '#cbd5e1', d: '#334155', w: '#ffffff' },
      grid: [
        '.......kk.......',
        '......kcck......',
        '......kwwk......',
        '...kkkcccckkk...',
        '..kssssssssssk..',
        '.kssddddddddssk.',
        '.ksddyyyyyyddsk.',
        '.ksddywwwwyddsk.',
        '.ksddyyccyyddsk.',
        '..kssddddddssk..',
        '...kksssssskk...',
        '..kcck....kcck..',
        '.kwwk......kwwk.',
        '.kkk........kkk.',
        '................',
        '................'
      ]
    },
    nanobots: {
      palette: { k: '#050816', g: '#4ade80', e: '#16a34a', c: '#00f5d4', w: '#ffffff' },
      grid: [
        '......kkkk......',
        '....kkggggkk....',
        '...kggwwwwggk...',
        '..kggwccccwggk..',
        '.kggwcggggcwggk.',
        '.kggcgwwwwgcggk.',
        '.kggcgwwwwgcggk.',
        '.kggcgwwwwgcggk.',
        '.kggcgwwwwgcggk.',
        '.kggwcggggcwggk.',
        '..kggwccccwggk..',
        '...kgeeeeeegk...',
        '....kkeeeeekk...',
        '......kkkk......',
        '................',
        '................'
      ]
    }
  };

  const PIXEL_DIAMOND_GEAR = {
    aegis: {
      palette: { k: '#050816', c: '#38bdf8', w: '#ffffff', b: '#0369a1', p: '#818cf8' },
      grid: [
        '......kkkk......',
        '....kkcccckk....',
        '...kcwwwwwwck...',
        '..kcwwppppwwck..',
        '.kcwppwwwwppwck.',
        '.kcwpwccccwpwck.',
        '.kbcwpcwwcpwcbk.',
        '.kbbcpwwwwpcbbk.',
        '..kbbcppppcbbk..',
        '..kbbccccccbbk..',
        '...kbbbbbbbbk...',
        '....kbbbbbbk....',
        '.....kbbbbk.....',
        '......kbbk......',
        '.......kk.......',
        '................'
      ]
    },
    harvester: {
      palette: { k: '#050816', p: '#a855f7', c: '#38bdf8', w: '#ffffff', m: '#e879f9' },
      grid: [
        '..c..........c..',
        '....p..mm..p....',
        '..p..mmmmmm..p..',
        '...pmmppppmm....',
        '.p.mpkkkkkkpm.p.',
        '..mpkcccccckpm..',
        '..mpkcwwwwckpm..',
        '.pmpkcwkkwckpmp.',
        '.pmpkcwkkwckpmp.',
        '..mpkcwwwwckpm..',
        '..mpkcccccckpm..',
        '.p.mpkkkkkkpm.p.',
        '...pmmppppmm....',
        '..p..mmmmmm..p..',
        '....p..mm..p....',
        '..c..........c..'
      ]
    },
    chrono: {
      palette: { k: '#050816', y: '#ffd166', o: '#d97706', c: '#38bdf8', w: '#ffffff' },
      grid: [
        '..kkkkkkkkkkkk..',
        '..kyyyyyyyyyyk..',
        '...kcccccccck...',
        '...kcwwwwwwck...',
        '....kccwwcck....',
        '.....kcwwck.....',
        '......kwwk......',
        '......kcck......',
        '.....kcyyck.....',
        '....kcyyyyck....',
        '...kccyyyycck...',
        '...kcyyyyyyck...',
        '..kyyyyyyyyyyk..',
        '..koooooooooook.',
        '..kkkkkkkkkkkk..',
        '................'
      ]
    },
    splitter: {
      palette: { k: '#050816', c: '#38bdf8', w: '#ffffff', d: '#334155', s: '#94a3b8', p: '#818cf8' },
      grid: [
        '........cccccc..',
        '.......cwwwwwwc.',
        '..kkkk..cccccc..',
        '.kddddk.........',
        '.ksssskkppcc....',
        '.ksddsskkppppcc.',
        '.ksddssskkwwwwc.',
        '.ksddssskkwwwwc.',
        '.ksddsskkppppcc.',
        '.ksssskkppcc....',
        '.kddddk.........',
        '..kkkk..cccccc..',
        '.......cwwwwwwc.',
        '........cccccc..',
        '................',
        '................'
      ]
    }
  };

  const PIXEL_GADGETS = {
    emp: {
      palette: { k: '#050816', c: '#00f5d4', b: '#0ea5e9', w: '#ffffff', y: '#ffd166', o: '#ff7b00' },
      grid: [
        '..........yyo...',
        '.........yoo....',
        '........y.......',
        '.....kkkkkk.....',
        '...kkbbbbbbkk...',
        '..kbccccccwwbk..',
        '.kbcwwwwccccbck.',
        '.kbcwwcccccccbk.',
        '.kbccccccbbbbck.',
        '.kbbccccbbbbbbk.',
        '..kbbbbbbbbbbk..',
        '..cckkbbbbkkcc..',
        '.c....kkkk....c.',
        '..y..........y..',
        '....c......c....',
        '................'
      ]
    },
    drones: {
      palette: { k: '#050816', g: '#ffd166', o: '#d97706', c: '#00f5d4', w: '#ffffff', r: '#ff2e63' },
      grid: [
        '................',
        '..ccc......ccc..',
        '.cwwwc....cwwwc.',
        '..ckkggggggkkc..',
        '...kggggggggk...',
        '..kggkkkkkkggk..',
        '.kggkccwwcckggk.',
        '.kgokcwwwwckogk.',
        '.kggokrrrrkogkk.',
        '..kggkkkkkkggk..',
        '...koooooooook..',
        '..ckk..kk..kkc..',
        '.c.....cc.....c.',
        '.......ww.......',
        '................',
        '................'
      ]
    },
    missiles: {
      palette: { k: '#050816', r: '#ff2e63', w: '#ffffff', s: '#cbd5e1', d: '#64748b', y: '#ffd166', o: '#ff7b00' },
      grid: [
        '............kk..',
        '...........krrk.',
        '..........krrrk.',
        '.........kssrwk.',
        '........ksswwk..',
        '.......kssssk...',
        '....kkkssddk....',
        '...krrsssddk....',
        '..krrkssdkrk....',
        '..kkkssdkrrk....',
        '....kyykrrk.....',
        '...yoyykkk......',
        '..royoo.........',
        '.ryoo...........',
        '.o..............',
        '................'
      ]
    },
    beams: {
      palette: { k: '#050816', y: '#ffd166', o: '#ff7b00', w: '#ffffff', c: '#38bdf8', d: '#334155' },
      grid: [
        '................',
        '..........o...y.',
        '.....kkkk.y..c..',
        '...kkddddkkw....',
        '..kddddywwwwwcc.',
        '.kddyyywwwwwwww.',
        '.kdyyywwwwwwwww.',
        '.kdywwwwwwwwwww.',
        '.kdyyywwwwwwwww.',
        '.kddyyywwwwwwww.',
        '..kddddywwwwwcc.',
        '...kkddddkkw....',
        '.....kkkk.y..c..',
        '..........o...y.',
        '................',
        '................'
      ]
    },
    thunder: {
      palette: { k: '#050816', y: '#ffd166', w: '#ffffff', c: '#38bdf8', b: '#0284c7' },
      grid: [
        '........ccccc...',
        '.......ccyywwc..',
        '......ccyyywwc..',
        '.....ccyyywwc...',
        '....ccyyywwc....',
        '...ccyyyywwwwwc.',
        '...cyyyyywwwwwc.',
        '...cccccyyywwc..',
        '.......cyywwc...',
        '......cyywwc....',
        '.....cyywwc.....',
        '....cyywwc......',
        '...cywwc........',
        '..cywc..........',
        '..cc............',
        '................'
      ]
    },
    deathblade: {
      palette: { k: '#050816', r: '#ff2e63', w: '#ffffff', s: '#cbd5e1', d: '#475569', c: '#00f5d4' },
      grid: [
        '....cccccc......',
        '..ccwwwwwwcc....',
        '.cwwsssssswwc...',
        '.cwssdddddsswc..',
        'cwsdrrrrrrrdswc.',
        'cwsk..kkkk..krc.',
        'cwsk..kwwk....c.',
        '.cwk..krrk......',
        '......krrk......',
        '......krrk..cwk.',
        '.c....kwwk..ksc.',
        '.crk..kkkk..ksc.',
        '.cwsdrrrrrrrdsc.',
        '..cwssdddddsswc.',
        '...ccwwwwwwsswc.',
        '......cccccc....'
      ]
    },
    nanoshield: {
      palette: { k: '#050816', g: '#4ade80', c: '#00f5d4', w: '#ffffff', b: '#065f46' },
      grid: [
        '......cccc......',
        '....ccwwwwcc....',
        '...cwggggggwc...',
        '..cwggccccggwc..',
        '.cwgcccwwcccgwc.',
        '.cwgckwwwwkcgwc.',
        '.cwgcwwggwwcgwc.',
        '.cwgcwgwwgwcgwc.',
        '.cwgcwgwwgwcgwc.',
        '.cwgcwwggwwcgwc.',
        '..cwgccwwccgwc..',
        '...cwggggggwc...',
        '....ccgbbgcc....',
        '.....ccbbcc.....',
        '.......cc.......',
        '................'
      ]
    },
    kamehameha: {
      palette: { k: '#050816', b: '#2563eb', c: '#38bdf8', w: '#ffffff', y: '#ffd166' },
      grid: [
        '................',
        '....bbbb........',
        '..bbccccbb......',
        '.bcccwwwwcb.....',
        'bccwwwwwwwwccccc',
        'bcwwwwwwwwwwwwww',
        'bcwwwwwwwwwwwwww',
        'bcwwwwwwwwwwwwww',
        'bcwwwwwwwwwwwwww',
        'bccwwwwwwwwccccc',
        '.bcccwwwwcb.....',
        '..bbccccbb......',
        '....bbbb........',
        '..y..........y..',
        '................',
        '................'
      ]
    }
  };

  function drawPixelSpec(targetCtx, spec, dx = 0, dy = 0, pixelSize = 1) {
    if (!spec) return;
    for (let row = 0; row < spec.grid.length; row++) {
      const line = spec.grid[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === '.') continue;
        const color = spec.palette[ch];
        if (!color) continue;
        targetCtx.fillStyle = color;
        targetCtx.fillRect(dx + col * pixelSize, dy + row * pixelSize, pixelSize, pixelSize);
      }
    }
  }

  function drawPixelSprite(targetCtx, spriteKey, dx = 0, dy = 0, pixelSize = 1) {
    drawPixelSpec(targetCtx, PIXEL_MEMES[spriteKey] || PIXEL_MEMES.moai, dx, dy, pixelSize);
  }

  function renderGadgetHudIcons() {
    const map = [
      ['icon-gadget-emp', PIXEL_GADGETS.emp],
      ['icon-gadget-drones', PIXEL_GADGETS.drones],
      ['icon-gadget-missiles', PIXEL_GADGETS.missiles],
      ['icon-gadget-nova', PIXEL_GADGETS.beams],
      ['icon-gadget-thunder', PIXEL_GADGETS.thunder],
      ['icon-gadget-blade', PIXEL_GADGETS.deathblade],
      ['icon-gadget-nanoshield', PIXEL_GADGETS.nanoshield],
      ['icon-gadget-kame', PIXEL_GADGETS.kamehameha]
    ];
    for (const [id, spec] of map) {
      const el = document.getElementById(id);
      if (!el) continue;
      const gCtx = el.getContext('2d');
      gCtx.clearRect(0, 0, 16, 16);
      drawPixelSpec(gCtx, spec, 0, 0, 1);
    }
  }

  const MEME_ROTATION = [
    { style: 'aura', sprite: 'moai', kicker: 'AURA FARMING', title: '+1000 AURA!', sub: 'SIGMA PILOT ENERGY', sfx: 'playMemeAura', cash: 4 },
    { style: 'shock', sprite: 'shock', kicker: 'SHOCKING', title: 'VINE BOOM?!', sub: 'HOW DID YOU HIT THAT?!', sfx: 'playMemeVineBoom', cash: 5 },
    { style: 'celebrate', sprite: 'chad', kicker: 'CELEBRATING', title: "LET'S GOOOO!!", sub: 'MLG SPACE DRIFT!', sfx: 'playMemeAirhorn', cash: 6 },
    { style: 'aura', sprite: 'cook', kicker: 'AURA +2500', title: 'LET HIM COOK!', sub: 'ALIENS ARE SHAKING', sfx: 'playMemeAura', cash: 7 },
    { style: 'shock', sprite: 'nani', kicker: 'ANIME SHOCK', title: 'NANI?!', sub: 'INSANE REFLEXES!', sfx: 'playMemeNani', cash: 8 },
    { style: 'celebrate', sprite: 'celebrate', kicker: 'PARTY TIME', title: 'SHEEEEESH!!', sub: 'PURE CHAD AIM!', sfx: 'playMemeCelebrate', cash: 10 },
    { style: 'shock', sprite: 'shock', kicker: 'REALITY CHECK', title: 'EMOTIONAL DAMAGE!', sub: 'ALIEN FLEET CRYING', sfx: 'playMemeEmotional', cash: 10 },
    { style: 'aura', sprite: 'moai', kicker: 'MAX AURA', title: 'GIGACHAD PILOT!', sub: '+9999 COSMIC AURA', sfx: 'playMemeAura', cash: 12 }
  ];

  function triggerMemeReaction(preset) {
    if (!preset) return;
    const spriteKey = preset.sprite || 'moai';
    memeToast.className = `meme-toast style-${preset.style}`;
    memeCtx.clearRect(0, 0, 16, 16);
    drawPixelSprite(memeCtx, spriteKey, 0, 0, 1);

    memeKicker.textContent = preset.kicker;
    memeTitle.textContent = preset.title;
    memeSub.textContent = preset.cash ? `${preset.sub} (+$${preset.cash})` : preset.sub;
    // Restart slam animation cleanly
    memeToast.classList.remove('hidden');
    void memeToast.offsetWidth;
    memeTimer = 3.4;

    if (run) {
      run.memePop = { sprite: spriteKey, life: 1.45, maxLife: 1.45 };
    }

    if (preset.cash && run) {
      addRunMoney(preset.cash);
    }
    window.SoundFX.init();
    if (preset.sfx && typeof window.SoundFX[preset.sfx] === 'function') {
      window.SoundFX[preset.sfx]();
    }
    if (run && preset.style === 'aura') {
      spawnShockwave(run.player.x, run.player.y, '#a855f7', 120);
      spawnParticles(run.player.x, run.player.y, '#ffd166', 18, 220);
    }
  }

  function checkKillMemeMilestone(kills, isBoss) {
    if (isBoss) {
      triggerMemeReaction({
        style: 'aura',
        sprite: 'chad',
        kicker: 'BOSS DESTROYED',
        title: 'GIGACHAD SLAYER!',
        sub: '+5000 AURA FARMED',
        sfx: 'playMemeAirhorn',
        cash: 15
      });
      return;
    }
    const milestones = [2, 5, 9, 14, 20, 28, 38, 50, 65, 80, 100];
    let idx = milestones.indexOf(kills);
    if (idx === -1 && kills > 100 && (kills - 100) % 18 === 0) {
      idx = milestones.length + Math.floor((kills - 100) / 18);
    }
    if (idx !== -1) {
      triggerMemeReaction(MEME_ROTATION[idx % MEME_ROTATION.length]);
    }
  }

  function defeatEnemy(enemy, index, viaDash = false) {
    run.enemies.splice(index, 1);
    run.slicedCount += 1;
    bumpCombo();
    advanceMission('kill', 1);
    if (viaDash) advanceMission('dash', 1);

    // Rapid Kill Streak callouts
    run.streakCount += 1;
    run.streakTimer = 2.6;
    const streakLabels = {
      4: ['QUAD KILL!', 6],
      8: ['RAMPAGE!', 12],
      14: ['GODLIKE!!', 22]
    };
    if (streakLabels[run.streakCount]) {
      const [sLabel, sCash] = streakLabels[run.streakCount];
      const gained = addRunMoney(sCash);
      addPopup(run.player.x, run.player.y - 42, `${sLabel} +$${gained}`, '#ff2e93', 20);
    }

    const inDz = run.dangerZoneTimer > 0;
    const dzMult = inDz ? 2 : 1;
    const isBoss = enemy.type === 'boss';
    const basePts = isBoss ? 600 : enemy.type === 'saucer' ? 90 : 65;
    const pts = basePts * run.combo * dzMult;
    run.score += pts;

    if (viaDash) {
      hitstopTimer = 0.022;
      run.slashLines.push({
        x: enemy.x,
        y: enemy.y,
        angle: Math.atan2(run.player.dashDirY || run.player.vy, run.player.dashDirX || run.player.vx),
        life: 0.22,
        maxLife: 0.22
      });
    }

    triggerShake(isBoss ? 11 : 5, isBoss ? 0.25 : 0.12);
    spawnParticles(enemy.x, enemy.y, enemy.color, isBoss ? 36 : 16, isBoss ? 360 : 260);
    if (isBoss) {
      spawnShockwave(enemy.x, enemy.y, '#00f5d4', 280);
      window.SoundFX.playExplosion();
      window.PortalSDK.happyTime();
    } else {
      window.SoundFX.playSlice(run.combo);
    }

    // Balanced rewarding coin drops: regular kills give modest coins, bosses/elites/carriers give big paydays
    const waveBonus = 1 + Math.min(run.wave - 1, 10) * 0.1;
    const baseCoinCount = isBoss ? 10 : enemy.type === 'carrier' ? 3 : 1;
    const coinCount = enemy.isElite && !isBoss ? baseCoinCount + 1 : baseCoinCount;
    const baseCoinMoney = isBoss ? 8 : enemy.type === 'carrier' ? 5 : enemy.type === 'rammer' ? 3 : 2;
    const coinMoney = Math.max(1, Math.round(baseCoinMoney * waveBonus * dzMult));
    spawnCoins(enemy.x, enemy.y, coinCount, coinMoney);

    // 💎 Diamond Drops: Bosses guarantee 2-3 diamonds; Elites & Carriers have drop chance
    const luckBoost = run.player.hasHarvester ? 1.35 : 1;
    if (isBoss) {
      spawnDiamonds(enemy.x, enemy.y, inDz ? 3 : 2);
    } else if (enemy.isElite && Math.random() < 0.45 * luckBoost) {
      spawnDiamonds(enemy.x, enemy.y, 1);
    } else if (enemy.type === 'carrier' && Math.random() < 0.35 * luckBoost) {
      spawnDiamonds(enemy.x, enemy.y, 1);
    }

    addPopup(enemy.x, enemy.y - 14, isBoss ? `MOTHERSHIP +${pts}` : `+${pts}`, isBoss ? '#ffd166' : inDz ? '#ff758f' : '#00f5d4', isBoss ? 22 : 16);
    checkKillMemeMilestone(run.slicedCount, isBoss);

    if (isBoss || Math.random() < 0.085) {
      spawnPowerup(enemy.x, enemy.y);
    }
  }

  function damageEnemy(enemy, index, dmg, viaDash = false) {
    enemy.hp -= dmg;
    if (enemy.hp <= 0) {
      defeatEnemy(enemy, index, viaDash);
    } else {
      spawnParticles(enemy.x, enemy.y, '#ffffff', 5, 140);
      if (viaDash && enemy.type === 'boss') {
        enemy.hitCooldown = 0.38;
        const p = run.player;
        p.invulnTimer = Math.max(p.invulnTimer, 0.35);
        const ang = Math.atan2(p.y - enemy.y, p.x - enemy.x);
        p.vx = Math.cos(ang) * 420;
        p.vy = Math.sin(ang) * 420;
        p.dashTimer = 0;
        triggerShake(7, 0.16);
        addPopup(enemy.x, enemy.y - 44, `CORE HIT! (${enemy.hp} HP)`, '#ff99cb', 15);
      }
    }
  }

  function shatterAsteroid(asteroid, index) {
    run.asteroids.splice(index, 1);
    bumpCombo();
    advanceMission('meteor', 1);
    const dzMult = run.dangerZoneTimer > 0 ? 2 : 1;
    const pts = 45 * run.combo * dzMult;
    run.score += pts;
    triggerShake(4.5, 0.12);
    spawnParticles(asteroid.x, asteroid.y, asteroid.rim, 16, 250);
    if (Math.random() < 0.6) spawnCoins(asteroid.x, asteroid.y, 1, 2 * dzMult);
    addPopup(asteroid.x, asteroid.y - 12, `SHATTERED +${pts}`, '#a3bffa', 15);
    window.SoundFX.playSlice(run.combo);
  }

  function bumpCombo() {
    run.combo = Math.min(15, run.combo + 1);
    run.comboTimer = run.comboMaxTime;
    const feverGoal = Math.max(7, 12 - (run.player.overdriveLv || 0));
    if (run.combo >= feverGoal && run.feverArmed && run.player.overdriveTimer <= 0) {
      run.feverArmed = false;
      run.player.overdriveTimer = 5.5 + (run.player.overdriveLv || 0) * 0.9;
      spawnShockwave(run.player.x, run.player.y, '#ff2e93', 180);
      addPopup(run.player.x, run.player.y - 44, `🔥 ${feverGoal}x COMBO FEVER OVERDRIVE!`, '#ff2e93', 20);
      window.SoundFX.playPowerup();
    }
  }

  function triggerEMP(x, y, radius = 320) {
    spawnShockwave(x, y, '#00f5d4', radius);
    triggerShake(10, 0.24);
    window.SoundFX.playExplosion();

    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const e = run.enemies[i];
      if (e.type !== 'boss' && distSq(x, y, e.x, e.y) <= radius * radius) {
        defeatEnemy(e, i, false);
      }
    }
    for (let i = run.asteroids.length - 1; i >= 0; i--) {
      const a = run.asteroids[i];
      if (distSq(x, y, a.x, a.y) <= radius * radius) {
        shatterAsteroid(a, i);
      }
    }
    for (let i = run.bullets.length - 1; i >= 0; i--) {
      const b = run.bullets[i];
      if (distSq(x, y, b.x, b.y) <= radius * radius) {
        spawnParticles(b.x, b.y, '#00f5d4', 5, 140);
        run.bullets.splice(i, 1);
      }
    }
    for (let i = run.mines.length - 1; i >= 0; i--) {
      const m = run.mines[i];
      if (distSq(x, y, m.x, m.y) <= radius * radius) {
        spawnParticles(m.x, m.y, '#ff4d6d', 10, 180);
        spawnCoins(m.x, m.y, 2, 5);
        run.mines.splice(i, 1);
      }
    }
  }

  function consumeGadgetOrFree(key, label) {
    const p = run.player;
    if (p.transformTimer > 0) return { ok: true, free: true, left: '∞' };
    if ((save.gadgetStock[key] || 0) <= 0) {
      addPopup(p.x, p.y - 24, `OUT OF ${label}! BUY IN HANGAR`, '#ff4d6d', 15);
      return { ok: false };
    }
    save.gadgetStock[key] -= 1;
    writeSave(save);
    return { ok: true, free: false, left: `${save.gadgetStock[key]} LEFT` };
  }

  function buildLightningTree(x1, y1, x2, y2, segs = 10, spread = 28) {
    const main = [{ x: x1, y: y1 }];
    const branches = [];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const bx = x1 + (x2 - x1) * t + rand(-spread, spread);
      const by = y1 + (y2 - y1) * t + rand(-spread, spread);
      main.push({ x: bx, y: by });
      if (i > 1 && i < segs - 1 && Math.random() < 0.42) {
        const ang = Math.atan2(y2 - y1, x2 - x1) + (Math.random() < 0.5 ? 0.65 : -0.65) + rand(-0.25, 0.25);
        const len = rand(38, 88);
        const mx = bx + Math.cos(ang) * len * 0.5 + rand(-10, 10);
        const my = by + Math.sin(ang) * len * 0.5 + rand(-10, 10);
        branches.push([{ x: bx, y: by }, { x: mx, y: my }, { x: bx + Math.cos(ang) * len, y: by + Math.sin(ang) * len }]);
      }
    }
    main.push({ x: x2, y: y2 });
    return { main, branches };
  }

  function activateEmpGadget() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.empCooldown > 0) return;
    const res = consumeGadgetOrFree('emp', 'EMP BOMBS');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.empCooldown = god ? 2.0 : p.empMaxCooldown;
    const radius = (290 + p.empLv * 48) * (god ? 1.5 : 1);
    const dmg = (4 + p.empLv * 2) * (god ? 2 : 1);
    spawnShockwave(p.x, p.y, '#00f5d4', radius);
    triggerShake(11, 0.25);
    gridPulse = 1;
    window.SoundFX.playExplosion();
    addPopup(p.x, p.y - 26, `EMP SHOCKWAVE! (${res.left})`, '#00f5d4', 18);

    for (let i = run.bullets.length - 1; i >= 0; i--) {
      const b = run.bullets[i];
      if (distSq(p.x, p.y, b.x, b.y) <= radius * radius) {
        spawnParticles(b.x, b.y, '#00f5d4', 5, 140);
        run.bullets.splice(i, 1);
      }
    }
    for (let i = run.asteroids.length - 1; i >= 0; i--) {
      const a = run.asteroids[i];
      if (distSq(p.x, p.y, a.x, a.y) <= radius * radius) {
        a.hp -= dmg;
        if (a.hp <= 0) shatterAsteroid(a, i);
      }
    }
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const e = run.enemies[i];
      if (distSq(p.x, p.y, e.x, e.y) <= radius * radius) {
        const pushA = Math.atan2(e.y - p.y, e.x - p.x);
        e.x += Math.cos(pushA) * 75;
        e.y += Math.sin(pushA) * 75;
        damageEnemy(e, i, dmg, false);
      }
    }
    updateHUD();
  }

  function activateDronesGadget() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.dronesCooldown > 0 || p.dronesTimer > 0) return;
    const res = consumeGadgetOrFree('drones', 'DRONES');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.dronesTimer = (9 + p.dronesLv * 2.2) * (god ? 1.2 : 1);
    p.dronesCooldown = god ? 2.0 : p.dronesMaxCooldown;
    p.droneFireTimer = 0.05;
    spawnShockwave(p.x, p.y, '#ffd166', 90);
    window.SoundFX.playGadget();
    addPopup(p.x, p.y - 26, `DRONES DEPLOYED! (${res.left})`, '#ffd166', 18);
    updateHUD();
  }

  function activateMissilesGadget() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.missilesCooldown > 0) return;
    const res = consumeGadgetOrFree('missiles', 'MISSILES');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.missilesCooldown = god ? 2.0 : p.missilesMaxCooldown;
    const count = 6 + p.missilesLv * 2 + (god ? 6 : 0);
    const dmg = (3 + p.missilesLv) * (god ? 2 : 1);
    const cosA = Math.cos(p.angle);
    const sinA = Math.sin(p.angle);
    const perpX = -sinA;
    const perpY = cosA;

    // Launch missiles strictly forward from the nose of the ship
    for (let i = 0; i < count; i++) {
      const laneOffset = (i - (count - 1) / 2) * 5.2;
      const launchA = p.angle + (i - (count - 1) / 2) * 0.025;
      run.missiles.push({
        x: p.x + cosA * 24 + perpX * laneOffset,
        y: p.y + sinA * 24 + perpY * laneOffset,
        vx: Math.cos(launchA) * 620,
        vy: Math.sin(launchA) * 620,
        angle: launchA,
        speed: 650,
        dmg,
        splashRadius: (70 + p.missilesLv * 12) * (god ? 1.4 : 1),
        life: 2.7
      });
    }
    triggerShake(5, 0.14);
    window.SoundFX.playMissile();
    addPopup(p.x, p.y - 26, `FRONT SALVO x${count}! (${res.left})`, '#ff7b00', 18);
    updateHUD();
  }

  function activateNovaBeam() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.beamsCooldown > 0 || p.novaBeamTimer > 0) return;
    const res = consumeGadgetOrFree('beams', 'BEAM CORES');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.beamsCooldown = god ? 2.0 : p.beamsMaxCooldown;
    p.novaBeamTimer = 2.4 + p.beamsLv * 0.45 + (god ? 1.0 : 0);
    p.novaTickTimer = 0;
    p.invulnTimer = Math.max(p.invulnTimer, p.novaBeamTimer);
    triggerShake(10, 0.3);
    spawnShockwave(p.x, p.y, '#ffd166', 200);
    window.SoundFX.playNovaBeam();
    addPopup(p.x, p.y - 30, `🔥 NOVA BEAM! (${res.left})`, '#ffd166', 20);
    updateHUD();
  }

  function activateThunderAttack() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.thunderCooldown > 0) return;
    const res = consumeGadgetOrFree('thunder', 'THUNDER BOLTS');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.thunderCooldown = god ? 2.0 : p.thunderMaxCooldown;
    const maxTargets = 5 + p.thunderLv * 2 + (god ? 5 : 0);
    const dmg = (4 + p.thunderLv * 2) * (god ? 2 : 1);
    const rangeSq = (god ? 820 : 620) ** 2;

    const candidates = run.enemies
      .map((e, idx) => ({ e, idx, d2: distSq(p.x, p.y, e.x, e.y) }))
      .filter((item) => item.d2 <= rangeSq)
      .sort((a, b) => a.d2 - b.d2)
      .slice(0, maxTargets);

    let prevX = p.x;
    let prevY = p.y;
    for (const item of candidates) {
      const tx = item.e.x;
      const ty = item.e.y;
      const tree = buildLightningTree(prevX, prevY, tx, ty, 10, 26);
      run.lightningBolts.push({ main: tree.main, branches: tree.branches, life: 0.52, maxLife: 0.52, gold: god });
      spawnParticles(tx, ty, god ? '#ffd166' : '#38bdf8', 14, 280);
      prevX = tx;
      prevY = ty;
    }
    if (candidates.length === 0) {
      for (let k = 0; k < (god ? 6 : 4); k++) {
        const ang = (Math.PI * 2 * k) / (god ? 6 : 4) + rand(-0.25, 0.25);
        const ex = p.x + Math.cos(ang) * (god ? 400 : 300);
        const ey = p.y + Math.sin(ang) * (god ? 400 : 300);
        const tree = buildLightningTree(p.x, p.y, ex, ey, 11, 28);
        run.lightningBolts.push({ main: tree.main, branches: tree.branches, life: 0.48, maxLife: 0.48, gold: god });
      }
    }

    const hitTargets = candidates.map((c) => c.e);
    for (let j = run.enemies.length - 1; j >= 0; j--) {
      if (hitTargets.includes(run.enemies[j])) {
        damageEnemy(run.enemies[j], j, dmg, false);
      }
    }

    triggerShake(god ? 13 : 9, 0.26);
    gridPulse = 1;
    window.SoundFX.playThunder();
    addPopup(p.x, p.y - 28, `⚡ REAL THUNDER STORM! (${res.left})`, god ? '#ffd166' : '#38bdf8', 19);
    updateHUD();
  }

  function activateDeathBlade() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.bladeCooldown > 0 || p.bladeTimer > 0) return;
    const res = consumeGadgetOrFree('deathblade', 'DEATH BLADES');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.bladeCooldown = god ? 2.0 : p.bladeMaxCooldown;
    p.bladeTimer = 5.5 + p.bladeLv * 1.1 + (god ? 2.5 : 0);
    spawnShockwave(p.x, p.y, '#ffd166', god ? 235 : 170 + p.bladeLv * 16);
    window.SoundFX.playDeathBlade();
    addPopup(p.x, p.y - 28, `⚔️ GOLDEN DEATH BLADES! (${res.left})`, '#ffd166', 19);
    updateHUD();
  }

  function activateNanoShield() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.nanoShieldCooldown > 0 || p.nanoShieldTimer > 0) return;
    const res = consumeGadgetOrFree('nanoshield', 'NANO SHIELDS');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.nanoShieldCooldown = god ? 2.0 : p.nanoShieldMaxCooldown;
    p.nanoShieldTimer = 4.8 + p.nanoShieldLv * 0.9 + (god ? 2.2 : 0);
    spawnShockwave(p.x, p.y, '#4ade80', god ? 150 : 120);
    window.SoundFX.playNanoShield();
    addPopup(p.x, p.y - 28, `🛡️ MEGA NANO SHIELD! (${res.left})`, '#4ade80', 18);
    updateHUD();
  }

  function activateKamehameha() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.kameCooldown > 0 || p.kameChargeTimer > 0 || p.kameBeamTimer > 0) return;
    const res = consumeGadgetOrFree('kamehameha', 'KI CORES');
    if (!res.ok) return;

    const god = p.transformTimer > 0;
    p.kameCooldown = god ? 2.0 : p.kameMaxCooldown;
    p.kameFromTransform = god;
    p.kameChargeTimer = god ? 1.05 : 0.85;
    p.invulnTimer = Math.max(p.invulnTimer, p.kameChargeTimer + 0.15);
    window.SoundFX.playKamehamehaCharge();
    addPopup(
      p.x,
      p.y - 34,
      god ? '🕳️ BLACK-HOLE SINGULARITY FORMING...' : '🔵 KA... ME... HA... ME...',
      god ? '#a855f7' : '#38bdf8',
      20
    );
    updateHUD();
  }

  function activateCriticalGodForm(p) {
    p.transformUsed = true;
    p.transformTimer = 10.0;
    p.weaponsLv = 5;
    p.thrustersLv = 5;
    p.critLv = 5;
    p.wingmanLv = 5;
    p.baseSpeed = p.baseSkillsSnapshot.baseSpeed * 1.28;
    p.fireInterval = 0.095;
    p.dashMaxCooldown = 0.48;
    p.empCooldown = 0;
    p.dronesCooldown = 0;
    p.missilesCooldown = 0;
    p.beamsCooldown = 0;
    p.thunderCooldown = 0;
    p.bladeCooldown = 0;
    p.nanoShieldCooldown = 0;
    p.kameCooldown = 0;
    p.invulnTimer = Math.max(p.invulnTimer, 1.6);

    triggerShake(14, 0.45);
    spawnShockwave(p.x, p.y, '#ffd166', 320);
    spawnShockwave(p.x, p.y, '#a855f7', 220);
    spawnParticles(p.x, p.y, '#ffd166', 32, 340);
    window.SoundFX.playKamehamehaCharge();
    showWaveBanner('⚡ CRITICAL GOD-FORM AWAKENED (10s)!', 'MAX SKILLS • UNLIMITED GADGETS (2s CD) • ONLY 10% EARNING IN THIS FORM!', true);
    addPopup(p.x, p.y - 42, '👑 GOD-FORM 10s! (10% EARNING)', '#ffd166', 20);
  }

  function handlePlayerHit() {
    if (state !== 'playing' || !run) return;
    const p = run.player;
    if (p.nanoShieldTimer > 0) {
      spawnShockwave(p.x, p.y, '#4ade80', 85);
      spawnParticles(p.x, p.y, '#00f5d4', 10, 180);
      addPopup(p.x, p.y - 24, '🛡️ NANO BLOCKED!', '#4ade80', 15);
      return;
    }
    if (p.invulnTimer > 0 || p.dashTimer > 0 || p.overdriveTimer > 0) return;

    if (p.shield) {
      p.shield = false;
      p.shieldRegenTimer = p.shieldRegenTime || 14;
      p.invulnTimer = 1.25;
      triggerEMP(p.x, p.y, 190);
      addPopup(p.x, p.y - 24, 'SHIELD ABSORBED!', '#00f5d4', 17);
      window.SoundFX.playShieldBreak();
      return;
    }

    p.hp -= 1;
    p.invulnTimer = 1.1;
    triggerShake(10, 0.22);
    spawnParticles(p.x, p.y, '#ff4d6d', 20, 260);
    window.SoundFX.playShieldBreak();

    // Critical Moment (1 HP): Transform into 10s Advanced God-Form!
    if (p.hp === 1 && !p.transformUsed) {
      activateCriticalGodForm(p);
    }

    // Diamond Gear: Chrono Overcharger auto Slow-Mo on critical 1 HP
    if (p.hp === 1 && p.hasChrono && !p.chronoSaveUsed) {
      p.chronoSaveUsed = true;
      p.chronoTimer = Math.max(p.chronoTimer, 3.0);
      addPopup(p.x, p.y - 36, '⏱ CHRONO OVERCHARGE SAVE!', '#38bdf8', 17);
    }

    if (p.hp > 0) {
      addPopup(p.x, p.y - 22, 'HULL HIT!', '#ff4d6d', 17);
      return;
    }

    triggerShake(15, 0.35);
    spawnParticles(p.x, p.y, '#ff2e93', 38, 360);
    spawnShockwave(p.x, p.y, '#ff4d6d', 240);
    window.SoundFX.playMemeEmotional();
    finishRun();
  }

  function finishRun() {
    if (state === 'gameover') return;
    state = 'gameover';
    runsCompleted += 1;
    clearInputs();
    window.PortalSDK.gameplayStop();

    let isNewRecord = false;
    if (run.score > save.highScore) {
      save.highScore = run.score;
      isNewRecord = true;
      window.PortalSDK.happyTime();
    }
    if (run.wave > save.bestWave) {
      save.bestWave = run.wave;
    }
    writeSave(save);

    hudEl.classList.add('hidden');
    gadgetBar.classList.add('hidden');
    btnGadgetDrones.classList.remove('hidden');
    btnGadgetNova.classList.remove('hidden');
    btnGadgetThunder.classList.remove('hidden');
    btnGadgetBlade.classList.remove('hidden');
    btnGadgetNanoShield.classList.remove('hidden');
    btnGadgetKame.classList.remove('hidden');
    dangerVignette.classList.add('hidden');
    dangerZoneBadge.classList.add('hidden');
    missionPill.classList.add('hidden');
    touchControls.classList.add('hidden');
    waveBanner.classList.add('hidden');
    memeToast.classList.add('hidden');
    memeTimer = 0;
    dangerVignette.classList.add('hidden');
    dangerZoneBadge.classList.add('hidden');

    goScore.textContent = run.score.toLocaleString();
    goWave.textContent = String(run.wave);
    goSliced.textContent = String(run.slicedCount);
    goMoney.textContent = `+$${run.moneyEarned.toLocaleString()}`;
    newRecordBadge.classList.toggle('hidden', !isNewRecord);

    // Addiction hook: show cheapest available/nearest upgrade
    let cheapest = null;
    for (const def of UPGRADE_DEFS) {
      const lv = save.upgrades[def.id] || 0;
      if (lv >= def.maxLevel) continue;
      const cost = getUpgradeCost(def, lv);
      if (!cheapest || cost < cheapest.cost) cheapest = { name: def.name, cost };
    }
    if (cheapest) {
      goNextUpgrade.classList.remove('hidden');
      if (save.money >= cheapest.cost) {
        goNextUpgrade.classList.remove('gold');
        goNextUpgrade.textContent = `🚀 UPGRADE READY: ${cheapest.name} ($${cheapest.cost})!`;
      } else {
        goNextUpgrade.classList.add('gold');
        goNextUpgrade.textContent = `💡 $${cheapest.cost - save.money} more for ${cheapest.name}`;
      }
    } else {
      goNextUpgrade.classList.add('hidden');
    }

    btnReviveAd.disabled = run.reviveUsed;
    btnReviveAd.classList.toggle('hidden', run.reviveUsed);
    btnDoubleMoneyAd.disabled = run.doubleMoneyUsed || run.moneyEarned <= 0;
    btnDoubleMoneyAd.classList.toggle('hidden', run.doubleMoneyUsed);

    showOverlay(gameoverScreen);
    refreshMenuStats();
  }

  function reviveRun() {
    if (!run || run.reviveUsed) return;
    run.reviveUsed = true;

    const p = run.player;
    p.hp = p.maxHp;
    p.vx = 0;
    p.vy = 0;
    p.invulnTimer = 2.4;
    p.dashCooldown = 0;

    state = 'playing';
    showOverlay(null);
    hudEl.classList.remove('hidden');
    gadgetBar.classList.remove('hidden');
    btnGadgetDrones.classList.remove('hidden');
    btnGadgetNova.classList.remove('hidden');
    btnGadgetThunder.classList.remove('hidden');
    btnGadgetBlade.classList.remove('hidden');
    btnGadgetNanoShield.classList.remove('hidden');
    btnGadgetKame.classList.remove('hidden');
    if (run.dangerZoneTimer > 0) {
      dangerVignette.classList.remove('hidden');
      dangerZoneBadge.classList.remove('hidden');
    }
    syncTouchVisibility();

    triggerEMP(p.x, p.y, 360);
    addPopup(p.x, p.y - 26, 'HULL RESTORED!', '#ffd166', 20);
    window.PortalSDK.gameplayStart();
    updateHUD();
  }

  function updateHUD() {
    if (!run || state !== 'playing') return;
    const p = run.player;

    hudScore.textContent = run.score.toLocaleString();
    const inDz = run.dangerZoneTimer > 0;
    hudWave.textContent = inDz ? `WAVE ${run.wave} • 2X` : `WAVE ${run.wave}`;
    const wavePct = inDz ? (run.dangerZoneTimer / run.dangerZoneDuration) * 100 : Math.min(100, (run.waveTimer / run.waveDuration) * 100);
    hudWaveBar.style.width = wavePct.toFixed(1) + '%';
    hudMoney.textContent = save.money.toLocaleString();
    hudDiamonds.textContent = save.diamonds.toLocaleString();

    if (inDz) {
      dangerZoneBadge.classList.remove('hidden');
      const sec = Math.max(0, Math.ceil(run.dangerZoneTimer));
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      hudDzTimer.textContent = `${mm}:${ss}`;
    } else {
      dangerZoneBadge.classList.add('hidden');
    }

    if (run.mission) {
      missionPill.classList.remove('hidden');
      hudMissionText.textContent = `🎯 ${run.mission.label} (${Math.min(run.mission.progress, run.mission.target)}/${run.mission.target}) • +$${run.mission.reward}`;
    } else {
      missionPill.classList.add('hidden');
    }

    // Hull HP Pips
    hudHpBars.innerHTML = '';
    for (let i = 0; i < p.maxHp; i++) {
      const pip = document.createElement('span');
      let cls = 'hp-pip';
      if (i < p.hp) cls += p.hp === 1 ? ' low' : ' active';
      pip.className = cls;
      hudHpBars.appendChild(pip);
    }

    if (run.combo > 1) {
      hudComboPill.classList.remove('hidden');
      hudCombo.textContent = `x${run.combo}`;
      hudComboBar.style.transform = `scaleX(${clamp(run.comboTimer / run.comboMaxTime, 0, 1)})`;
    } else {
      hudComboPill.classList.add('hidden');
    }

    hudPowerups.innerHTML = '';
    if (p.shield) {
      const chip = document.createElement('span');
      chip.className = 'pu-chip';
      chip.textContent = 'SHIELD';
      hudPowerups.appendChild(chip);
    }
    if (p.magnetTimer > 0) {
      const chip = document.createElement('span');
      chip.className = 'pu-chip gold';
      chip.textContent = `MAGNET ${Math.ceil(p.magnetTimer)}s`;
      hudPowerups.appendChild(chip);
    }
    if (p.overdriveTimer > 0) {
      const chip = document.createElement('span');
      chip.className = 'pu-chip rainbow';
      chip.textContent = `OVERDRIVE ${Math.ceil(p.overdriveTimer)}s`;
      hudPowerups.appendChild(chip);
    }
    if (p.transformTimer > 0) {
      const chip = document.createElement('span');
      chip.className = 'pu-chip rainbow';
      chip.textContent = `👑 GOD-FORM ${Math.ceil(p.transformTimer)}s • 10% LOOT`;
      hudPowerups.appendChild(chip);
    }
    if (p.chronoTimer > 0) {
      const chip = document.createElement('span');
      chip.className = 'pu-chip';
      chip.textContent = `CHRONO ${Math.ceil(p.chronoTimer)}s`;
      hudPowerups.appendChild(chip);
    }

    const godMode = p.transformTimer > 0;
    const syncLimitedBtn = (btn, cdEl, stockEl, stockVal, cd, isActive) => {
      const hasStock = stockVal > 0 || godMode;
      stockEl.textContent = godMode ? '∞' : String(stockVal);
      btn.classList.toggle('empty', !hasStock && !isActive);
      btn.classList.toggle('active-gadget', Boolean(isActive));
      if (isActive) {
        btn.disabled = true;
        cdEl.classList.remove('hidden');
        cdEl.textContent = 'ON';
      } else if (cd > 0) {
        btn.disabled = true;
        cdEl.classList.remove('hidden');
        cdEl.textContent = String(Math.ceil(cd));
      } else if (!hasStock) {
        btn.disabled = true;
        cdEl.classList.add('hidden');
      } else {
        btn.disabled = false;
        cdEl.classList.add('hidden');
      }
    };
    syncLimitedBtn(btnGadgetEmp, cdEmp, stockEmp, save.gadgetStock.emp || 0, p.empCooldown, false);
    syncLimitedBtn(btnGadgetDrones, cdDrones, stockDrones, save.gadgetStock.drones || 0, p.dronesCooldown, p.dronesTimer > 0);
    syncLimitedBtn(btnGadgetMissiles, cdMissiles, stockMissiles, save.gadgetStock.missiles || 0, p.missilesCooldown, false);
    syncLimitedBtn(btnGadgetNova, cdNova, stockNova, save.gadgetStock.beams || 0, p.beamsCooldown, p.novaBeamTimer > 0);
    syncLimitedBtn(btnGadgetThunder, cdThunder, stockThunder, save.gadgetStock.thunder || 0, p.thunderCooldown, false);
    syncLimitedBtn(btnGadgetBlade, cdBlade, stockBlade, save.gadgetStock.deathblade || 0, p.bladeCooldown, p.bladeTimer > 0);
    syncLimitedBtn(btnGadgetNanoShield, cdNanoShield, stockNanoShield, save.gadgetStock.nanoshield || 0, p.nanoShieldCooldown, p.nanoShieldTimer > 0);
    syncLimitedBtn(btnGadgetKame, cdKame, stockKame, save.gadgetStock.kamehameha || 0, p.kameCooldown, p.kameChargeTimer > 0 || p.kameBeamTimer > 0);
  }

  function resolveControlInput(shipX = 0, shipY = 0, useWorldTarget = false) {
    const mode = save.controlMode || 'auto';
    let ix = 0;
    let iy = 0;
    let aimAngle = null;

    if (mode !== 'mouse') {
      if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    }

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      pointer.active = false;
    } else if ((mode === 'touch' || mode === 'auto') && touchJoy.active && (Math.abs(touchJoy.dx) > 0.08 || Math.abs(touchJoy.dy) > 0.08)) {
      ix = touchJoy.dx;
      iy = touchJoy.dy;
    } else if ((mode === 'mouse' || (mode === 'auto' && !isTouchDevice)) && pointer.active) {
      if (useWorldTarget) {
        const worldMouseX = cam.x + (pointer.screenX - viewW / 2) / worldScale;
        const worldMouseY = cam.y + (pointer.screenY - viewH / 2) / worldScale;
        const dx = worldMouseX - shipX;
        const dy = worldMouseY - shipY;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          ix = dx / dist;
          iy = dy / dist;
        }
      } else {
        const dx = pointer.screenX - viewW / 2;
        const dy = pointer.screenY - viewH / 2;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          ix = dx / dist;
          iy = dy / dist;
        }
      }
      aimAngle = Math.atan2(pointer.screenY - viewH / 2, pointer.screenX - viewW / 2);
    }
    return { ix, iy, aimAngle };
  }

  function getPvpInput() {
    return resolveControlInput(0, 0, false);
  }

  function update(dt) {
    if (state !== 'playing' && state !== 'paused' && state !== 'pvp') {
      const menuAngle = -0.14;
      menuCruiseX += Math.cos(menuAngle) * 380 * dt;
      menuCruiseY += Math.sin(menuAngle) * 380 * dt;
      for (const mr of menuRocks) {
        mr.rx += mr.vrx * dt;
        mr.ry += mr.vry * dt;
        mr.x -= Math.cos(menuAngle) * 180 * dt;
        mr.y -= Math.sin(menuAngle) * 180 * dt;
        if (mr.x < -820) mr.x += 1640;
        if (mr.x > 820) mr.x -= 1640;
        if (mr.y < -520) mr.y += 1040;
        if (mr.y > 520) mr.y -= 1040;
      }
      if (!run) {
        cam.x = menuCruiseX;
        cam.y = menuCruiseY;
      }
    }

    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) waveBanner.classList.add('hidden');
    }

    if (memeTimer > 0) {
      memeTimer -= dt;
      if (memeTimer <= 0) memeToast.classList.add('hidden');
    }

    if (shakeTime > 0) {
      shakeTime -= dt;
      if (shakeTime <= 0) shakeIntensity = 0;
    }

    if (state === 'gameover' || state === 'mp_over') {
      window.SoundFX.setBgmMode('gameover');
    } else if (state === 'pvp') {
      window.SoundFX.setBgmMode('boss');
    } else if (state === 'playing' && run) {
      if (run.player.overdriveTimer > 0) window.SoundFX.setBgmMode('overdrive');
      else if (run.dangerZoneTimer > 0 || run.enemies.some((e) => e.type === 'boss')) window.SoundFX.setBgmMode('boss');
      else window.SoundFX.setBgmMode('combat');
    } else {
      window.SoundFX.setBgmMode('menu');
    }

    if (state === 'pvp' && window.Multiplayer) {
      const inp = getPvpInput();
      window.Multiplayer.update(dt, inp, inp.aimAngle);
      return;
    }

    if (state !== 'playing' || !run) return;

    if (run.memePop) {
      run.memePop.life -= dt;
      if (run.memePop.life <= 0) run.memePop = null;
    }

    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      return;
    }

    if (shakeTime > 0) {
      shakeTime -= dt;
      if (shakeTime <= 0) shakeIntensity = 0;
    }

    gridPulse = Math.max(0, gridPulse - dt * 2.5);

    const p = run.player;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.magnetTimer > 0) p.magnetTimer = Math.max(0, p.magnetTimer - dt);
    if (p.overdriveTimer > 0) p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);
    if (p.chronoTimer > 0) p.chronoTimer = Math.max(0, p.chronoTimer - dt);
    if (p.empCooldown > 0) p.empCooldown = Math.max(0, p.empCooldown - dt);
    if (p.dronesCooldown > 0) p.dronesCooldown = Math.max(0, p.dronesCooldown - dt);
    if (p.dronesTimer > 0) p.dronesTimer = Math.max(0, p.dronesTimer - dt);
    if (p.missilesCooldown > 0) p.missilesCooldown = Math.max(0, p.missilesCooldown - dt);
    if (p.beamsCooldown > 0) p.beamsCooldown = Math.max(0, p.beamsCooldown - dt);
    if (p.thunderCooldown > 0) p.thunderCooldown = Math.max(0, p.thunderCooldown - dt);
    if (p.bladeCooldown > 0) p.bladeCooldown = Math.max(0, p.bladeCooldown - dt);
    if (p.bladeTimer > 0) p.bladeTimer = Math.max(0, p.bladeTimer - dt);
    if (p.nanoShieldCooldown > 0) p.nanoShieldCooldown = Math.max(0, p.nanoShieldCooldown - dt);
    if (p.nanoShieldTimer > 0) p.nanoShieldTimer = Math.max(0, p.nanoShieldTimer - dt);
    if (p.kameCooldown > 0) p.kameCooldown = Math.max(0, p.kameCooldown - dt);
    if (p.novaBeamTimer > 0) p.novaBeamTimer = Math.max(0, p.novaBeamTimer - dt);

    if (p.transformTimer > 0) {
      p.transformTimer -= dt;
      if (p.transformTimer <= 0) {
        p.transformTimer = 0;
        const snap = p.baseSkillsSnapshot;
        if (snap) {
          p.weaponsLv = snap.weaponsLv;
          p.thrustersLv = snap.thrustersLv;
          p.critLv = snap.critLv;
          p.wingmanLv = snap.wingmanLv;
          p.baseSpeed = snap.baseSpeed;
          p.fireInterval = snap.fireInterval;
          p.dashMaxCooldown = snap.dashMaxCooldown;
        }
        addPopup(p.x, p.y - 30, 'GOD-FORM ENDED • NORMAL LOOT', '#a855f7', 16);
      }
    }

    // Goku / Black-Hole Kamehameha Phase 1 -> Phase 2 HAAA!! Transition
    if (p.kameChargeTimer > 0) {
      p.kameChargeTimer -= dt;
      if (p.kameChargeTimer <= 0) {
        p.kameChargeTimer = 0;
        p.kameBeamTimer = (p.kameFromTransform ? 2.9 : 2.6) + p.kameLv * 0.45;
        p.kameTickTimer = 0;
        p.invulnTimer = Math.max(p.invulnTimer, p.kameBeamTimer);
        triggerShake(p.kameFromTransform ? 20 : 16, 0.5);
        spawnShockwave(p.x, p.y, p.kameFromTransform ? '#a855f7' : '#38bdf8', p.kameFromTransform ? 340 : 260);
        window.SoundFX.playKamehamehaBlast();
        addPopup(p.x, p.y - 36, p.kameFromTransform ? '🕳️ BLACK-HOLE VOID BEAM!!' : '💥 HAAAAAAAA!!', p.kameFromTransform ? '#ffd166' : '#ffffff', 24);
      }
    }
    if (p.kameBeamTimer > 0) {
      p.kameBeamTimer = Math.max(0, p.kameBeamTimer - dt);
      p.kameTickTimer -= dt;
      if (p.kameTickTimer <= 0) {
        p.kameTickTimer = 0.08;
        const bx1 = p.x;
        const by1 = p.y;
        const dirX = Math.cos(p.angle);
        const dirY = Math.sin(p.angle);
        const kLen = p.kameFromTransform ? 1120 : 960;
        const kHalfW = p.kameFromTransform ? 86 : 54;
        const onKame = (tx, ty, extraR = 0) => {
          const rx = tx - bx1;
          const ry = ty - by1;
          const along = rx * dirX + ry * dirY;
          if (along < -10 || along > kLen) return false;
          const perp = Math.abs(rx * -dirY + ry * dirX);
          return perp <= kHalfW + extraR;
        };
        for (let i = run.bullets.length - 1; i >= 0; i--) {
          if (onKame(run.bullets[i].x, run.bullets[i].y, 12)) run.bullets.splice(i, 1);
        }
        for (let i = run.mines.length - 1; i >= 0; i--) {
          if (onKame(run.mines[i].x, run.mines[i].y, run.mines[i].radius)) run.mines.splice(i, 1);
        }
        for (let i = run.asteroids.length - 1; i >= 0; i--) {
          const a = run.asteroids[i];
          if (onKame(a.x, a.y, a.radius)) {
            a.hp -= p.kameFromTransform ? 6 : 4;
            if (a.hp <= 0) shatterAsteroid(a, i);
          }
        }
        for (let i = run.enemies.length - 1; i >= 0; i--) {
          const e = run.enemies[i];
          if (onKame(e.x, e.y, e.radius)) damageEnemy(e, i, (p.kameFromTransform ? 6 : 3) + p.kameLv, false);
        }
      }
    }

    // Active Golden Fast Wide-Area Death Blade Scythes
    if (p.bladeTimer > 0) {
      const god = p.transformTimer > 0;
      const bladeRadius = (170 + p.bladeLv * 16) * (god ? 1.38 : 1);
      const bladeSpin = god ? 10.5 : 7.8;
      const hitRad = god ? 46 : 36;
      const bladeCount = god ? 4 : 3;
      for (let bIdx = 0; bIdx < bladeCount; bIdx++) {
        const ang = totalTime * bladeSpin + (Math.PI * 2 * bIdx) / bladeCount;
        const bx = p.x + Math.cos(ang) * bladeRadius;
        const by = p.y + Math.sin(ang) * bladeRadius;
        for (let j = run.bullets.length - 1; j >= 0; j--) {
          if (distSq(bx, by, run.bullets[j].x, run.bullets[j].y) <= hitRad * hitRad) {
            run.bullets.splice(j, 1);
          }
        }
        for (let j = run.enemies.length - 1; j >= 0; j--) {
          const e = run.enemies[j];
          if (distSq(bx, by, e.x, e.y) <= (hitRad + e.radius) ** 2) {
            damageEnemy(e, j, (god ? 4 : 2) + p.bladeLv, false);
          }
        }
        for (let j = run.asteroids.length - 1; j >= 0; j--) {
          const a = run.asteroids[j];
          if (distSq(bx, by, a.x, a.y) <= (hitRad + a.radius) ** 2) {
            a.hp -= god ? 4 : 2;
            if (a.hp <= 0) shatterAsteroid(a, j);
          }
        }
      }
    }

    // Active Bigger Protective Nano Shield: blocks bullets touching wide barrier
    if (p.nanoShieldTimer > 0) {
      const shieldR = p.radius + (p.transformTimer > 0 ? 54 : 36);
      for (let j = run.bullets.length - 1; j >= 0; j--) {
        const b = run.bullets[j];
        if (distSq(p.x, p.y, b.x, b.y) <= (shieldR + b.radius) ** 2) {
          spawnParticles(b.x, b.y, '#4ade80', 4, 120);
          run.bullets.splice(j, 1);
        }
      }
    }

    for (let i = run.lightningBolts.length - 1; i >= 0; i--) {
      run.lightningBolts[i].life -= dt;
      if (run.lightningBolts[i].life <= 0) run.lightningBolts.splice(i, 1);
    }

    const enemyDt = p.chronoTimer > 0 ? dt * 0.32 : dt;

    // Regenerating Shield for Hull Lv 2+ or Quantum Aegis Core
    if ((p.hullLv >= 2 || p.hasAegis || p.shipId === 'titan') && !p.shield) {
      p.shieldRegenTimer -= dt;
      if (p.shieldRegenTimer <= 0) {
        p.shield = true;
        addPopup(p.x, p.y - 24, 'SHIELD RECHARGED', '#00f5d4', 14);
      }
    }

    if (run.combo > 1) {
      run.comboTimer -= dt;
      if (run.comboTimer <= 0) {
        run.combo = 1;
        run.feverArmed = true;
      }
    }

    if (run.streakTimer > 0) {
      run.streakTimer -= dt;
      if (run.streakTimer <= 0) run.streakCount = 0;
    }

    // Auto-Fire Plasma Cannons
    p.fireTimer -= dt;
    if (p.fireTimer <= 0) {
      p.fireTimer = p.fireInterval;
      fireAutoCannons();
    }

    // Upgrade: 360° Auto Wing-Turret
    if (p.wingmanLv > 0 && run.enemies.length > 0) {
      p.wingmanTimer -= dt;
      if (p.wingmanTimer <= 0) {
        p.wingmanTimer = Math.max(0.28, 0.9 - p.wingmanLv * 0.12);
        let target = null;
        let bestD2 = 520 * 520;
        for (const e of run.enemies) {
          const d2 = distSq(p.x, p.y, e.x, e.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            target = e;
          }
        }
        if (target) {
          const ta = Math.atan2(target.y - p.y, target.x - p.x);
          const shots = p.wingmanLv >= 3 ? [-0.08, 0.08] : [0];
          for (const off of shots) {
            const ang = ta + off;
            run.playerShots.push({
              x: p.x - Math.cos(p.angle) * 10,
              y: p.y - Math.sin(p.angle) * 10,
              vx: Math.cos(ang) * 760,
              vy: Math.sin(ang) * 760,
              dmg: 1 + (p.wingmanLv >= 5 ? 1 : 0),
              radius: 4.5,
              pierce: 0,
              color: '#a855f7',
              life: 0.95
            });
          }
        }
      }
    }

    // Upgrade: Nano-Repair Hull Auto-Heal
    if (p.nanobotsLv > 0) {
      p.nanoHealTimer -= dt;
      if (p.nanoHealTimer <= 0) {
        p.nanoHealTimer = p.nanoHealInterval;
        if (p.hp < p.maxHp) {
          p.hp += 1;
          addPopup(p.x, p.y - 26, '💚 NANO-REPAIR +1 HULL', '#4ade80', 15);
          window.SoundFX.playPowerup();
        } else if (!p.shield) {
          p.shield = true;
          addPopup(p.x, p.y - 26, '🛡️ NANO-SHIELD RESTORED', '#00f5d4', 15);
          window.SoundFX.playPowerup();
        }
      }
    }

    // Active NOVA HYPER-BEAM piercing sweep straight ahead of ship
    if (p.novaBeamTimer > 0) {
      p.novaTickTimer -= dt;
      if (p.novaTickTimer <= 0) {
        p.novaTickTimer = 0.085;
        const bx1 = p.x;
        const by1 = p.y;
        const dirX = Math.cos(p.angle);
        const dirY = Math.sin(p.angle);
        const beamLen = 720;
        const beamHalfW = 36;

        const pointOnBeam = (tx, ty, extraR = 0) => {
          const rx = tx - bx1;
          const ry = ty - by1;
          const along = rx * dirX + ry * dirY;
          if (along < -10 || along > beamLen) return false;
          const perp = Math.abs(rx * -dirY + ry * dirX);
          return perp <= beamHalfW + extraR;
        };

        for (let i = run.bullets.length - 1; i >= 0; i--) {
          if (pointOnBeam(run.bullets[i].x, run.bullets[i].y, 6)) {
            spawnParticles(run.bullets[i].x, run.bullets[i].y, '#ffd166', 4, 120);
            run.bullets.splice(i, 1);
          }
        }
        for (let i = run.mines.length - 1; i >= 0; i--) {
          const mn = run.mines[i];
          if (pointOnBeam(mn.x, mn.y, mn.radius)) {
            spawnShockwave(mn.x, mn.y, '#ffd166', 75);
            spawnCoins(mn.x, mn.y, 2, 6);
            run.mines.splice(i, 1);
          }
        }
        for (let i = run.asteroids.length - 1; i >= 0; i--) {
          const a = run.asteroids[i];
          if (pointOnBeam(a.x, a.y, a.radius)) {
            a.hp -= 2;
            spawnParticles(a.x, a.y, '#ffd166', 5, 160);
            if (a.hp <= 0) shatterAsteroid(a, i);
          }
        }
        for (let i = run.enemies.length - 1; i >= 0; i--) {
          const e = run.enemies[i];
          if (pointOnBeam(e.x, e.y, e.radius)) {
            damageEnemy(e, i, 2, false);
          }
        }
      }
    }

    // Danger Zone 2-Min Survival Timer OR Normal Wave Progression
    const inDz = run.dangerZoneTimer > 0;
    if (inDz) {
      run.dangerZoneTimer -= dt;
      if (!run.dangerBossSpawned && run.dangerZoneTimer <= run.dangerZoneDuration * 0.5) {
        run.dangerBossSpawned = true;
        spawnBoss(run.wave);
      }
      if (run.dangerZoneTimer <= 0) {
        endDangerZone();
      }
    } else {
      run.waveTimer += dt;
      if (run.waveTimer >= run.waveDuration) {
        run.waveTimer = 0;
        run.wave += 1;
        run.score += 150 * run.wave;
        if (run.wave % 4 === 0) {
          startDangerZone();
        } else if (run.wave % 5 === 0) {
          spawnBoss(run.wave);
        } else {
          const subMsg =
            run.wave === 2
              ? 'UFO SAUCERS INCOMING • ENEMIES TOUGHER!'
              : run.wave === 3
              ? 'ELITE SHIPS & PLASMA MINES UNLOCKED!'
              : `DANGER LEVEL ${run.wave} • SWARMS FASTER & STRONGER!`;
          showWaveBanner(`WAVE ${run.wave}`, subMsg, false);
          window.SoundFX.playWaveClear();
        }
      }
    }

    // Enemy spawning (even denser & faster during Danger Zone)
    run.spawnTimer -= dt;
    if (run.spawnTimer <= 0) {
      const maxEnemies = Math.min(62, (inDz ? 14 : 7) + run.wave * 3);
      const squadSize = 1 + Math.floor((run.wave - 1) / 3) + (inDz ? 1 : 0);
      for (let s = 0; s < squadSize && run.enemies.length < maxEnemies; s++) {
        spawnEnemyForWave();
      }
      const baseCd = Math.max(0.16, 1.15 - run.wave * 0.085);
      run.spawnTimer = inDz ? baseCd * 0.72 : baseCd;
    }

    // 3D Meteoroid spawning (High-speed Meteor Shower during Danger Zone)
    run.asteroidTimer -= dt;
    if (run.asteroidTimer <= 0) {
      const maxAsteroids = Math.min(28, (inDz ? 16 : 8) + run.wave);
      if (run.asteroids.length < maxAsteroids) {
        const pos = getSpawnAroundCamera(130);
        spawnAsteroidAt(pos.x, pos.y, inDz && Math.random() < 0.72);
      }
      run.asteroidTimer = inDz ? 0.52 : Math.max(0.65, 2.0 - run.wave * 0.1);
    }

    // Volatile Chain-Reaction Plasma Barrels
    for (const br of run.barrels) {
      const glow = 0.55 + Math.sin(br.pulse) * 0.28;
      ctx.save();
      ctx.translate(br.x, br.y);
      ctx.strokeStyle = `rgba(0, 245, 212, ${glow})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, br.blastRadius * 0.34, br.pulse * 0.2, br.pulse * 0.2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(br.pulse * 0.35);
      ctx.fillStyle = '#0891b2';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, br.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', 0, 1);
      ctx.restore();
    }

    // Golden Supply Cargo Pods
    for (const cp of run.cargoPods) {
      ctx.save();
      ctx.translate(cp.x, cp.y);
      ctx.rotate(cp.angle);
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cp.radius * 1.2, 0);
      ctx.lineTo(cp.radius * 0.4, cp.radius * 0.78);
      ctx.lineTo(-cp.radius * 1.0, cp.radius * 0.78);
      ctx.lineTo(-cp.radius * 1.0, -cp.radius * 0.78);
      ctx.lineTo(cp.radius * 0.4, -cp.radius * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // HP bar above cargo pod
      ctx.rotate(-cp.angle);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-20, -cp.radius - 11, 40, 5);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-20, -cp.radius - 11, 40 * clamp(cp.hp / cp.maxHp, 0, 1), 5);
      ctx.restore();
    }

    // Plasma Hazard Mines (Wave 3+ & heavy in Danger Zone)
    if (run.wave >= 3 || inDz) {
      run.mineTimer -= dt;
      if (run.mineTimer <= 0) {
        const maxMines = inDz ? 11 : 4;
        if (run.mines.length < maxMines) {
          const ang = rand(0, Math.PI * 2);
          const dist = rand(260, 520);
          spawnMineAt(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
        }
        run.mineTimer = inDz ? 2.4 : 6.2;
      }
    }

    // Cosmic Black Hole / Gravity Vortex Singularities (Wave 2+)
    if (run.wave >= 2) {
      run.vortexTimer -= dt;
      if (run.vortexTimer <= 0) {
        if (run.vortices.length < 2) {
          const ang = rand(0, Math.PI * 2);
          const dist = rand(300, 540);
          spawnVortexAt(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
        }
        run.vortexTimer = rand(14, 20);
      }
    }

    // Power-up spawning
    run.powerupTimer -= dt;
    if (run.powerupTimer <= 0) {
      if (run.powerups.length < 3) {
        const ang = Math.hypot(p.vx, p.vy) > 40 ? Math.atan2(p.vy, p.vx) + rand(-0.9, 0.9) : rand(0, Math.PI * 2);
        const dist = rand(260, 480);
        spawnPowerup(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
      }
      run.powerupTimer = rand(9, 13);
    }

    // Volatile Chain-Reaction Plasma Barrels
    run.barrelTimer -= dt;
    if (run.barrelTimer <= 0) {
      if (run.barrels.length < 3) {
        const ang = rand(0, Math.PI * 2);
        const dist = rand(240, 480);
        spawnPlasmaBarrelAt(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
      }
      run.barrelTimer = rand(8, 12);
    }

    // Golden Supply Cargo Pod Hunt Event (Wave 2+)
    if (run.wave >= 2) {
      run.cargoTimer -= dt;
      if (run.cargoTimer <= 0) {
        if (run.cargoPods.length === 0) spawnCargoPod();
        run.cargoTimer = rand(18, 25);
      }
    }

    // Player Movement + 3D Banking
    const prevAngle = p.angle;
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const dashSpeed = 1040;
      p.vx = p.dashDirX * dashSpeed;
      p.vy = p.dashDirY * dashSpeed;
      p.trail.push({ x: p.x, y: p.y, angle: p.angle, alpha: 0.78 });
    } else {
      const { ix, iy } = resolveControlInput(p.x, p.y, true);

      const maxSpd = p.baseSpeed * (p.overdriveTimer > 0 ? 1.28 : 1);
      const lerpFactor = Math.min(1, dt * 12);
      p.vx += (ix * maxSpd - p.vx) * lerpFactor;
      p.vy += (iy * maxSpd - p.vy) * lerpFactor;

      if (Math.hypot(p.vx, p.vy) > 25) {
        p.angle = Math.atan2(p.vy, p.vx);
      }
    }

    // Compute smooth 3D banking angle from turn rate
    const dAng = normalizeAngle(p.angle - prevAngle);
    const targetBank = clamp(dAng * 12, -0.7, 0.7);
    p.bank += (targetBank - p.bank) * Math.min(1, dt * 10);

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Smooth camera follow
    const camLerp = Math.min(1, dt * 8.5);
    cam.x += (p.x + p.vx * 0.22 - cam.x) * camLerp;
    cam.y += (p.y + p.vy * 0.22 - cam.y) * camLerp;

    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].alpha -= dt * 3.8;
      if (p.trail[i].alpha <= 0) p.trail.splice(i, 1);
    }

    const canSlice = p.dashTimer > 0 || p.overdriveTimer > 0;
    const hitGrace = canSlice ? 10 : -4; // Harder dodging skill hitbox
    const despawnDistSq = 1800 * 1800;

    // Update Player Shots
    for (let i = run.playerShots.length - 1; i >= 0; i--) {
      const s = run.playerShots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) {
        run.playerShots.splice(i, 1);
        continue;
      }

      let removeShot = false;
      for (let j = run.enemies.length - 1; j >= 0; j--) {
        const e = run.enemies[j];
        if (distSq(s.x, s.y, e.x, e.y) <= (s.radius + e.radius) ** 2) {
          damageEnemy(e, j, s.dmg, false);
          if (s.pierce > 0) {
            s.pierce -= 1;
          } else {
            removeShot = true;
            break;
          }
        }
      }
      if (!removeShot) {
        for (let j = run.asteroids.length - 1; j >= 0; j--) {
          const a = run.asteroids[j];
          if (distSq(s.x, s.y, a.x, a.y) <= (s.radius + a.radius) ** 2) {
            a.hp -= s.dmg;
            spawnParticles(s.x, s.y, a.rim, 4, 120);
            if (a.hp <= 0) shatterAsteroid(a, j);
            removeShot = true;
            break;
          }
        }
      }
      if (!removeShot) {
        for (let j = run.mines.length - 1; j >= 0; j--) {
          const mn = run.mines[j];
          if (distSq(s.x, s.y, mn.x, mn.y) <= (s.radius + mn.radius + 4) ** 2) {
            mn.hp -= s.dmg;
            spawnParticles(s.x, s.y, '#ff4d6d', 5, 130);
            if (mn.hp <= 0) {
              run.mines.splice(j, 1);
              spawnShockwave(mn.x, mn.y, '#ffd166', 75);
              spawnCoins(mn.x, mn.y, 1, 2);
              run.score += 55 * run.combo;
              window.SoundFX.playExplosion();
            }
            removeShot = true;
            break;
          }
        }
      }
      if (!removeShot) {
        for (let j = run.barrels.length - 1; j >= 0; j--) {
          const br = run.barrels[j];
          if (distSq(s.x, s.y, br.x, br.y) <= (s.radius + br.radius + 4) ** 2) {
            br.hp -= s.dmg;
            spawnParticles(s.x, s.y, '#00f5d4', 5, 140);
            if (br.hp <= 0) detonatePlasmaBarrel(br, j);
            removeShot = true;
            break;
          }
        }
      }
      if (!removeShot) {
        for (let j = run.cargoPods.length - 1; j >= 0; j--) {
          const cp = run.cargoPods[j];
          if (distSq(s.x, s.y, cp.x, cp.y) <= (s.radius + cp.radius) ** 2) {
            cp.hp -= s.dmg;
            spawnParticles(s.x, s.y, '#ffd166', 6, 160);
            if (cp.hp <= 0) {
              run.cargoPods.splice(j, 1);
              spawnShockwave(cp.x, cp.y, '#ffd166', 140);
              spawnCoins(cp.x, cp.y, 6, 4 + Math.floor(run.wave / 2));
              spawnPowerup(cp.x, cp.y);
              if (Math.random() < (p.hasHarvester ? 0.6 : 0.4)) spawnDiamonds(cp.x, cp.y, 1);
              run.score += 350 * run.combo;
              addPopup(cp.x, cp.y - 24, '🎁 CARGO SMASHED!!', '#ffd166', 20);
              window.SoundFX.playMemeVineBoom();
            }
            removeShot = true;
            break;
          }
        }
      }
      if (removeShot) run.playerShots.splice(i, 1);
    }

    // Update Volatile Plasma Barrels (Dash-detonatable too!)
    for (let i = run.barrels.length - 1; i >= 0; i--) {
      const br = run.barrels[i];
      br.life -= dt;
      br.pulse += dt * 7;
      if (br.life <= 0 || distSq(p.x, p.y, br.x, br.y) > despawnDistSq) {
        run.barrels.splice(i, 1);
        continue;
      }
      if (canSlice && distSq(p.x, p.y, br.x, br.y) <= (p.radius + br.radius + 14) ** 2) {
        detonatePlasmaBarrel(br, i);
      }
    }

    // Update Golden Cargo Pods
    for (let i = run.cargoPods.length - 1; i >= 0; i--) {
      const cp = run.cargoPods[i];
      cp.x += cp.vx * dt;
      cp.y += cp.vy * dt;
      cp.life -= dt;
      if (cp.life <= 0) {
        run.cargoPods.splice(i, 1);
        continue;
      }
      if (canSlice && distSq(p.x, p.y, cp.x, cp.y) <= (p.radius + cp.radius + 12) ** 2) {
        run.cargoPods.splice(i, 1);
        spawnShockwave(cp.x, cp.y, '#ffd166', 140);
        spawnCoins(cp.x, cp.y, 6, 4 + Math.floor(run.wave / 2));
        spawnPowerup(cp.x, cp.y);
        if (Math.random() < (p.hasHarvester ? 0.6 : 0.4)) spawnDiamonds(cp.x, cp.y, 1);
        run.score += 350 * run.combo;
        addPopup(cp.x, cp.y - 24, '🎁 CARGO SMASHED!!', '#ffd166', 20);
        window.SoundFX.playMemeVineBoom();
      }
    }

    // Update Active Orbital Attack Drones
    if (p.dronesTimer > 0) {
      const droneCount = 2 + Math.floor(p.dronesLv / 2);
      const orbitR = 54;
      p.droneFireTimer -= dt;
      const shouldShoot = p.droneFireTimer <= 0;
      if (shouldShoot) {
        p.droneFireTimer = Math.max(0.16, 0.32 - p.dronesLv * 0.035);
      }

      for (let dIdx = 0; dIdx < droneCount; dIdx++) {
        const ang = totalTime * 2.8 + (Math.PI * 2 * dIdx) / droneCount;
        const dxPos = p.x + Math.cos(ang) * orbitR;
        const dyPos = p.y + Math.sin(ang) * orbitR;

        // Intercept enemy bullets near drone
        for (let bIdx = run.bullets.length - 1; bIdx >= 0; bIdx--) {
          const b = run.bullets[bIdx];
          if (distSq(dxPos, dyPos, b.x, b.y) <= (15 + b.radius) ** 2) {
            spawnParticles(b.x, b.y, '#00f5d4', 5, 130);
            run.bullets.splice(bIdx, 1);
          }
        }

        if (shouldShoot && run.enemies.length > 0) {
          let target = null;
          let bestD2 = 460 * 460;
          for (const e of run.enemies) {
            const d2 = distSq(dxPos, dyPos, e.x, e.y);
            if (d2 < bestD2) {
              bestD2 = d2;
              target = e;
            }
          }
          if (target) {
            const aim = Math.atan2(target.y - dyPos, target.x - dxPos);
            run.playerShots.push({
              x: dxPos,
              y: dyPos,
              vx: Math.cos(aim) * 680,
              vy: Math.sin(aim) * 680,
              dmg: 1,
              radius: 4,
              color: '#ffd166',
              life: 0.85
            });
          }
        }
      }
    }

    // Update Homing Seeker Missiles
    for (let i = run.missiles.length - 1; i >= 0; i--) {
      const m = run.missiles[i];
      m.life -= dt;
      if (m.life <= 0) {
        run.missiles.splice(i, 1);
        continue;
      }

      let nearest = null;
      let nearestD2 = 900 * 900;
      for (const e of run.enemies) {
        const desired = Math.atan2(e.y - m.y, e.x - m.x);
        const diff = normalizeAngle(desired - m.angle);
        if (Math.cos(diff) < 0.35) continue; // Strictly home forward from ship nose
        const d2 = distSq(m.x, m.y, e.x, e.y);
        if (d2 < nearestD2) {
          nearestD2 = d2;
          nearest = e;
        }
      }
      if (nearest) {
        const desired = Math.atan2(nearest.y - m.y, nearest.x - m.x);
        const diff = normalizeAngle(desired - m.angle);
        m.angle += clamp(diff, -5.5 * dt, 5.5 * dt);
      }

      m.vx = Math.cos(m.angle) * m.speed;
      m.vy = Math.sin(m.angle) * m.speed;
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      if (Math.random() < 0.6) {
        run.particles.push({
          x: m.x - Math.cos(m.angle) * 8,
          y: m.y - Math.sin(m.angle) * 8,
          vx: rand(-20, 20),
          vy: rand(-20, 20),
          life: 0.22,
          maxLife: 0.22,
          size: 2.6,
          color: '#ff7b00'
        });
      }

      let detonated = false;
      for (let j = run.enemies.length - 1; j >= 0; j--) {
        const e = run.enemies[j];
        if (distSq(m.x, m.y, e.x, e.y) <= (e.radius + 10) ** 2) {
          detonated = true;
          break;
        }
      }
      if (detonated) {
        run.missiles.splice(i, 1);
        spawnShockwave(m.x, m.y, '#ff7b00', m.splashRadius);
        spawnParticles(m.x, m.y, '#ff7b00', 14, 240);
        window.SoundFX.playExplosion();
        for (let j = run.enemies.length - 1; j >= 0; j--) {
          const e = run.enemies[j];
          if (distSq(m.x, m.y, e.x, e.y) <= m.splashRadius * m.splashRadius) {
            damageEnemy(e, j, m.dmg, false);
          }
        }
      }
    }

    // Update 3D Meteoroids + Near-Miss Graze
    for (let i = run.asteroids.length - 1; i >= 0; i--) {
      const a = run.asteroids[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rx += a.vrx * dt;
      a.ry += a.vry * dt;
      a.rz += a.vrz * dt;
      if (distSq(p.x, p.y, a.x, a.y) > despawnDistSq) {
        run.asteroids.splice(i, 1);
        continue;
      }
      const d2 = distSq(p.x, p.y, a.x, a.y);
      const touchR = p.radius + a.radius * 0.86 + hitGrace;
      if (d2 <= touchR * touchR) {
        if (canSlice) {
          shatterAsteroid(a, i);
        } else {
          handlePlayerHit();
          if (state !== 'playing') return;
        }
      } else if (!a.grazed && !canSlice && d2 <= (touchR + 22) ** 2) {
        a.grazed = true;
        run.score += 30 * run.combo;
        p.dashCooldown = Math.max(0, p.dashCooldown - 0.14);
        addPopup(p.x, p.y - 20, 'GRAZE +30', '#38bdf8', 13);
        window.SoundFX.playGraze();
      }
    }

    // Update Plasma Hazard Mines
    for (let i = run.mines.length - 1; i >= 0; i--) {
      const mn = run.mines[i];
      mn.life -= dt;
      mn.pulse += dt * (mn.state === 'arming' ? 18 : 5);
      if (mn.life <= 0 || distSq(p.x, p.y, mn.x, mn.y) > despawnDistSq) {
        run.mines.splice(i, 1);
        continue;
      }
      const d2 = distSq(p.x, p.y, mn.x, mn.y);
      if (mn.state === 'idle' && d2 <= mn.blastRadius * mn.blastRadius) {
        mn.state = 'arming';
      }
      if (mn.state === 'arming') {
        mn.armTimer -= dt;
        if (mn.armTimer <= 0) {
          run.mines.splice(i, 1);
          spawnShockwave(mn.x, mn.y, '#ff2e63', mn.blastRadius);
          spawnParticles(mn.x, mn.y, '#ff2e63', 20, 260);
          window.SoundFX.playExplosion();
          triggerShake(7, 0.18);
          if (distSq(p.x, p.y, mn.x, mn.y) <= (mn.blastRadius + p.radius * 0.6) ** 2) {
            handlePlayerHit();
            if (state !== 'playing') return;
          }
        }
      } else if (canSlice && d2 <= (p.radius + mn.radius + 10) ** 2) {
        run.mines.splice(i, 1);
        spawnShockwave(mn.x, mn.y, '#00f5d4', 75);
        spawnCoins(mn.x, mn.y, 2, 6);
        run.score += 60 * run.combo;
        window.SoundFX.playSlice(run.combo);
      }
    }

    // Update Alien Spaceship Enemies
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const e = run.enemies[i];
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (e.type !== 'boss' && dist > 1800) {
        run.enemies.splice(i, 1);
        continue;
      }

      if (e.type === 'interceptor') {
        const rushBoost = dist < 240 ? 1.24 : 1;
        e.vx = (dx / dist) * e.speed * rushBoost;
        e.vy = (dy / dist) * e.speed * rushBoost;
        e.x += e.vx * enemyDt;
        e.y += e.vy * enemyDt;
        e.angle = Math.atan2(dy, dx);
      } else if (e.type === 'saucer') {
        e.phase += enemyDt * 4.2;
        const nx = -dy / dist;
        const ny = dx / dist;
        const waveOffset = Math.sin(e.phase) * 140;
        e.x += ((dx / dist) * e.speed + nx * waveOffset) * enemyDt;
        e.y += ((dy / dist) * e.speed + ny * waveOffset) * enemyDt;
        e.angle += enemyDt * 3.4;

        e.fireTimer -= enemyDt;
        if (e.fireTimer <= 0 && dist < 580) {
          e.fireTimer = Math.max(0.95, 2.7 - run.wave * 0.14);
          const aim = Math.atan2(dy, dx);
          const spd = Math.min(480, 260 + run.wave * 16);
          const spreads = inDz || run.wave >= 4 ? [-0.22, 0, 0.22] : [0];
          for (const off of spreads) {
            run.bullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(aim + off) * spd,
              vy: Math.sin(aim + off) * spd,
              radius: 6,
              color: '#e879f9',
              life: 3.5,
              grazed: false
            });
          }
        }
      } else if (e.type === 'rammer') {
        e.timer -= enemyDt;
        if (e.state === 'approach') {
          e.x += (dx / dist) * e.speed * enemyDt;
          e.y += (dy / dist) * e.speed * enemyDt;
          e.angle = Math.atan2(dy, dx);
          if (e.timer <= 0 && dist < 440) {
            e.state = 'telegraph';
            e.timer = e.telegraphTime;
            e.dirX = dx / dist;
            e.dirY = dy / dist;
            e.angle = Math.atan2(e.dirY, e.dirX);
          }
        } else if (e.state === 'telegraph') {
          if (e.timer <= 0) {
            e.state = 'lunge';
            e.timer = 0.48;
          }
        } else if (e.state === 'lunge') {
          e.x += e.dirX * e.lungeSpeed * enemyDt;
          e.y += e.dirY * e.lungeSpeed * enemyDt;
          if (e.timer <= 0) {
            e.state = 'approach';
            e.timer = Math.max(0.65, 1.3 - run.wave * 0.05);
          }
        }
      } else if (e.type === 'sniper') {
        if (dist > 340) {
          e.x += (dx / dist) * e.speed * enemyDt;
          e.y += (dy / dist) * e.speed * enemyDt;
        } else if (dist < 220) {
          e.x -= (dx / dist) * e.speed * 0.7 * enemyDt;
          e.y -= (dy / dist) * e.speed * 0.7 * enemyDt;
        }
        e.aimAngle = Math.atan2(dy, dx);
        e.angle = e.aimAngle;
        e.aimTimer -= enemyDt;
        if (e.aimTimer <= 0) {
          e.aimTimer = e.fireInterval;
          const shots = run.wave >= 6 || e.isElite ? [-0.09, 0.09] : [0];
          for (const off of shots) {
            const ang = e.aimAngle + off;
            run.bullets.push({
              x: e.x + Math.cos(ang) * 18,
              y: e.y + Math.sin(ang) * 18,
              vx: Math.cos(ang) * e.bulletSpeed,
              vy: Math.sin(ang) * e.bulletSpeed,
              radius: 6,
              color: '#ffd166',
              life: 4
            });
          }
        }
      } else if (e.type === 'carrier') {
        if (dist > 260) {
          e.x += (dx / dist) * e.speed * enemyDt;
          e.y += (dy / dist) * e.speed * enemyDt;
        }
        e.angle = Math.atan2(dy, dx);
        e.fireTimer -= enemyDt;
        if (e.fireTimer <= 0 && dist < 620) {
          e.fireTimer = Math.max(1.2, 2.4 - run.wave * 0.08);
          const aim = e.angle;
          [-0.14, 0.14].forEach((off) => {
            run.bullets.push({
              x: e.x + Math.cos(aim + off) * 18,
              y: e.y + Math.sin(aim + off) * 18,
              vx: Math.cos(aim + off) * (310 + run.wave * 14),
              vy: Math.sin(aim + off) * (310 + run.wave * 14),
              radius: 6,
              color: '#06b6d4',
              life: 3.6
            });
          });
        }
        e.spawnDroneTimer -= enemyDt;
        if (e.spawnDroneTimer <= 0 && run.enemies.length < 68) {
          e.spawnDroneTimer = Math.max(2.8, 4.4 - run.wave * 0.1);
          run.enemies.push({
            type: 'interceptor',
            isElite: false,
            x: e.x + rand(-24, 24),
            y: e.y + rand(-24, 24),
            vx: 0,
            vy: 0,
            radius: 13,
            hp: 1 + Math.floor(run.wave / 4),
            maxHp: 1 + Math.floor(run.wave / 4),
            speed: 195 + run.wave * 8,
            color: '#22d3ee',
            angle: e.angle
          });
        }
      } else if (e.type === 'stalker') {
        e.angle = Math.atan2(dy, dx);
        if (e.blinkWarn > 0) {
          e.blinkWarn -= enemyDt;
          if (e.blinkWarn <= 0) {
            spawnParticles(e.x, e.y, '#f43f5e', 10, 200);
            e.x = e.blinkTargetX;
            e.y = e.blinkTargetY;
            spawnShockwave(e.x, e.y, '#f43f5e', 48);
          }
        } else {
          e.x += (dx / dist) * e.speed * enemyDt;
          e.y += (dy / dist) * e.speed * enemyDt;
          e.blinkCd -= enemyDt;
          if (e.blinkCd <= 0 && dist > 160 && dist < 520) {
            e.blinkCd = rand(2.2, 3.4);
            e.blinkWarn = 0.45;
            const warpAng = Math.atan2(-dy, -dx) + rand(-0.7, 0.7);
            e.blinkTargetX = p.x + Math.cos(warpAng) * 125;
            e.blinkTargetY = p.y + Math.sin(warpAng) * 125;
          }
        }
      } else if (e.type === 'boss') {
        if (e.hitCooldown > 0) e.hitCooldown -= dt;
        e.x += (dx / dist) * e.speed * enemyDt;
        e.y += (dy / dist) * e.speed * enemyDt;
        e.angle += enemyDt * 1.6;
        e.fireTimer -= enemyDt;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireInterval;
          for (let k = 0; k < e.bulletCount; k++) {
            const a = e.angle + (Math.PI * 2 * k) / e.bulletCount;
            run.bullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * e.bulletSpeed,
              vy: Math.sin(a) * e.bulletSpeed,
              radius: 7,
              color: '#ff2e93',
              life: 5
            });
          }
        }
      }

      const touchR = p.radius + e.radius + hitGrace;
      if (distSq(p.x, p.y, e.x, e.y) <= touchR * touchR) {
        if (canSlice) {
          if (e.type === 'boss') {
            if (e.hitCooldown <= 0) damageEnemy(e, i, 5, true);
          } else {
            defeatEnemy(e, i, true);
          }
        } else {
          handlePlayerHit();
          if (state !== 'playing') return;
        }
      }
    }

    // Update Enemy Bullets
    for (let i = run.bullets.length - 1; i >= 0; i--) {
      const b = run.bullets[i];
      b.x += b.vx * enemyDt;
      b.y += b.vy * enemyDt;
      b.life -= enemyDt;
      if (b.life <= 0 || distSq(p.x, p.y, b.x, b.y) > despawnDistSq) {
        run.bullets.splice(i, 1);
        continue;
      }

      const d2 = distSq(p.x, p.y, b.x, b.y);
      const touchR = p.radius + b.radius + (canSlice ? 8 : -2);
      if (d2 <= touchR * touchR) {
        if (canSlice) {
          run.bullets.splice(i, 1);
          run.score += 25 * run.combo;
          spawnParticles(b.x, b.y, '#00f5d4', 6, 150);
          window.SoundFX.playOrb(run.combo);
        } else {
          run.bullets.splice(i, 1);
          handlePlayerHit();
          if (state !== 'playing') return;
        }
      } else if (!b.grazed && !canSlice && d2 <= (touchR + 20) ** 2) {
        b.grazed = true;
        run.score += 20 * run.combo;
        p.dashCooldown = Math.max(0, p.dashCooldown - 0.12 * (1 + (p.nanobotsLv || 0) * 0.25));
        addPopup(p.x, p.y - 18, 'GRAZE +20', '#38bdf8', 12);
        window.SoundFX.playGraze();
      }
    }

    // Update 3D Spinning Money Coins
    const activePullRadius = p.magnetTimer > 0 ? 1600 : p.pickupRadius;
    for (let i = run.coins.length - 1; i >= 0; i--) {
      const c = run.coins[i];
      c.life -= dt;
      c.spin += dt * 7;
      if (c.life <= 0 || distSq(p.x, p.y, c.x, c.y) > despawnDistSq) {
        run.coins.splice(i, 1);
        continue;
      }

      const dx = p.x - c.x;
      const dy = p.y - c.y;
      const d = Math.hypot(dx, dy);

      if (d < activePullRadius && d > 0.1) {
        const pull = p.magnetTimer > 0 ? 780 : 480;
        c.vx = (dx / d) * pull;
        c.vy = (dy / d) * pull;
      } else {
        c.vx *= Math.pow(0.05, dt);
        c.vy *= Math.pow(0.05, dt);
      }

      c.x += c.vx * dt;
      c.y += c.vy * dt;

      if (d <= p.radius + c.radius + 10) {
        run.coins.splice(i, 1);
        const rawGained = Math.max(1, Math.round(c.money * p.bountyMult));
        const actual = addRunMoney(rawGained);
        advanceMission('money', actual);
        run.score += c.scoreVal * run.combo;
        run.comboTimer = Math.max(run.comboTimer, run.comboMaxTime * 0.65);
        window.SoundFX.playCoin();
      }
    }

    // Update 3D Spinning Cyan Diamonds (💎)
    for (let i = run.diamonds.length - 1; i >= 0; i--) {
      const dm = run.diamonds[i];
      dm.life -= dt;
      dm.spin += dt * 4.5;
      if (dm.life <= 0 || distSq(p.x, p.y, dm.x, dm.y) > despawnDistSq) {
        run.diamonds.splice(i, 1);
        continue;
      }
      const dx = p.x - dm.x;
      const dy = p.y - dm.y;
      const d = Math.hypot(dx, dy);
      if (d < activePullRadius * 1.15 && d > 0.1) {
        dm.vx = (dx / d) * 620;
        dm.vy = (dy / d) * 620;
      } else {
        dm.vx *= Math.pow(0.05, dt);
        dm.vy *= Math.pow(0.05, dt);
      }
      dm.x += dm.vx * dt;
      dm.y += dm.vy * dt;

      if (d <= p.radius + dm.radius + 12) {
        run.diamonds.splice(i, 1);
        save.diamonds += dm.amount;
        run.diamondsEarned += dm.amount;
        writeSave(save);
        run.score += 180 * run.combo;
        addPopup(p.x, p.y - 26, `+${dm.amount} 💎 DIAMOND!`, '#38bdf8', 18);
        window.SoundFX.playDiamond();
      }
    }

    // Update Cosmic Black Hole Vortices + Slingshot Boost
    for (let i = run.vortices.length - 1; i >= 0; i--) {
      const v = run.vortices[i];
      v.life -= dt;
      v.spin += dt * 3.8;
      if (v.slingshotCd > 0) v.slingshotCd -= dt;
      if (v.life <= 0 || distSq(p.x, p.y, v.x, v.y) > despawnDistSq) {
        run.vortices.splice(i, 1);
        continue;
      }

      // Pull enemies & crush weak aliens into coins at core
      for (let j = run.enemies.length - 1; j >= 0; j--) {
        const e = run.enemies[j];
        if (e.type === 'boss') continue;
        const dx = v.x - e.x;
        const dy = v.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d < v.pullRadius && d > 1) {
          const pull = (1 - d / v.pullRadius) * 290;
          e.x += (dx / d) * pull * dt;
          e.y += (dy / d) * pull * dt;
        }
        if (d <= v.coreRadius + 6) {
          defeatEnemy(e, j, false);
        }
      }

      // Pull enemy bullets into singularity
      for (let j = run.bullets.length - 1; j >= 0; j--) {
        const b = run.bullets[j];
        const dx = v.x - b.x;
        const dy = v.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < v.pullRadius * 0.8 && d > 1) {
          b.x += (dx / d) * 240 * dt;
          b.y += (dy / d) * 240 * dt;
        }
        if (d <= v.coreRadius) {
          run.bullets.splice(j, 1);
        }
      }

      // Player interaction: Hyper-Dash through vortex = Cosmic Slingshot!
      const pd = Math.hypot(v.x - p.x, v.y - p.y);
      if (pd < v.pullRadius && pd > 1 && !canSlice) {
        const pull = (1 - pd / v.pullRadius) * 115;
        p.vx += ((v.x - p.x) / pd) * pull * dt * 3;
        p.vy += ((v.y - p.y) / pd) * pull * dt * 3;
      }
      if (pd <= v.coreRadius + p.radius + 10) {
        if (canSlice && v.slingshotCd <= 0) {
          v.slingshotCd = 1.4;
          p.dashCooldown = 0;
          p.invulnTimer = Math.max(p.invulnTimer, 0.8);
          p.vx *= 1.35;
          p.vy *= 1.35;
          run.score += 250 * run.combo;
          spawnShockwave(v.x, v.y, '#a855f7', 170);
          spawnParticles(v.x, v.y, '#ffd166', 20, 280);
          addPopup(v.x, v.y - 24, 'SLINGSHOT +250!', '#a855f7', 19);
          window.SoundFX.playSlingshot();
        } else if (!canSlice && pd <= v.coreRadius + p.radius * 0.4) {
          handlePlayerHit();
          if (state !== 'playing') return;
        }
      }
    }

    // Update Power-ups
    for (let i = run.powerups.length - 1; i >= 0; i--) {
      const pu = run.powerups[i];
      pu.life -= dt;
      pu.pulse += dt * 4;
      if (pu.life <= 0 || distSq(p.x, p.y, pu.x, pu.y) > 2200 * 2200) {
        run.powerups.splice(i, 1);
        continue;
      }

      if (distSq(p.x, p.y, pu.x, pu.y) <= (p.radius + pu.radius + 8) ** 2) {
        run.powerups.splice(i, 1);
        window.SoundFX.playPowerup();
        spawnParticles(pu.x, pu.y, '#ffd166', 18, 240);

        const durExtra = (p.overdriveLv || 0) * 1.8;
        if (pu.type === 'shield') {
          p.shield = true;
          addPopup(pu.x, pu.y, 'SHIELD ONLINE!', '#00f5d4', 17);
        } else if (pu.type === 'magnet') {
          p.magnetTimer = 9 + durExtra;
          addPopup(pu.x, pu.y, 'MONEY MAGNET!', '#ffd166', 17);
        } else if (pu.type === 'overdrive') {
          p.overdriveTimer = 7 + durExtra;
          addPopup(pu.x, pu.y, 'OVERDRIVE FRENZY!', '#ff2e93', 18);
        } else if (pu.type === 'repair') {
          if (p.hp < p.maxHp) {
            p.hp += 1;
            addPopup(pu.x, pu.y, '+1 HULL REPAIR!', '#4ade80', 17);
          } else {
            const actual = addRunMoney(18);
            addPopup(pu.x, pu.y, `+$${actual} BONUS!`, '#ffd166', 17);
          }
        } else if (pu.type === 'chrono') {
          p.chronoTimer = 6.5 + durExtra;
          addPopup(pu.x, pu.y, 'CHRONO SLOW-MO!', '#60a5fa', 18);
        }
      }
    }

    // FX Decay
    for (let i = run.particles.length - 1; i >= 0; i--) {
      const pt = run.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.08, dt);
      pt.vy *= Math.pow(0.08, dt);
      pt.life -= dt;
      if (pt.life <= 0) run.particles.splice(i, 1);
    }

    for (let i = run.shockwaves.length - 1; i >= 0; i--) {
      const sw = run.shockwaves[i];
      sw.life -= dt;
      sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) run.shockwaves.splice(i, 1);
    }

    for (let i = run.slashLines.length - 1; i >= 0; i--) {
      run.slashLines[i].life -= dt;
      if (run.slashLines[i].life <= 0) run.slashLines.splice(i, 1);
    }

    for (let i = run.popups.length - 1; i >= 0; i--) {
      const pop = run.popups[i];
      pop.y -= 36 * dt;
      pop.life -= dt;
      if (pop.life <= 0) run.popups.splice(i, 1);
    }

    updateHUD();
  }

  // ==================== 3D ALIEN SPACESHIPS RENDERER ====================
  function drawAlienShip3D(e) {
    ctx.save();

    if (e.isElite) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 7, totalTime * 2, totalTime * 2 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (e.type === 'rammer' && e.state === 'telegraph') {
      ctx.strokeStyle = 'rgba(255, 123, 0, 0.6)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.dirX * 340, e.y + e.dirY * 340);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (e.type === 'sniper' && e.aimTimer < 1.1) {
      ctx.strokeStyle = `rgba(255, 209, 102, ${clamp(1 - e.aimTimer, 0.2, 0.85)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.aimAngle) * 700, e.y + Math.sin(e.aimAngle) * 700);
      ctx.stroke();
    }

    if (e.type === 'stalker' && e.blinkWarn > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.blinkTargetX, e.blinkTargetY, e.radius + 8, totalTime * 5, totalTime * 5 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (e.type === 'carrier') {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      const r = e.radius;
      const bodyGrad = ctx.createLinearGradient(-r, -r, r, r);
      bodyGrad.addColorStop(0, '#67e8f9');
      bodyGrad.addColorStop(0.5, '#0e7490');
      bodyGrad.addColorStop(1, '#164e63');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, -r * 0.35);
      ctx.lineTo(r * 1.15, r * 0.35);
      ctx.lineTo(-r * 0.75, r * 0.95);
      ctx.lineTo(-r * 1.05, 0);
      ctx.lineTo(-r * 0.75, -r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rotating hangar bay ring
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (e.type === 'boss') {
      // Rotating outer alien armored saucer ring
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      const ringGrad = ctx.createRadialGradient(-10, -10, 12, 0, 0, e.radius + 10);
      ringGrad.addColorStop(0, '#4c1d95');
      ringGrad.addColorStop(0.65, '#9d174d');
      ringGrad.addColorStop(1, '#ff2e93');
      ctx.strokeStyle = '#ff99cb';
      ctx.fillStyle = ringGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12;
        const r = k % 2 === 0 ? e.radius + 6 : e.radius * 0.78;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 6 glowing rim plasma nodes
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI * 2 * k) / 6;
        ctx.fillStyle = k % 2 === 0 ? '#00f5d4' : '#ffd166';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (e.radius * 0.72), Math.sin(a) * (e.radius * 0.72), 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3D Rotating Faceted Crystal Core inside Mothership
      drawMesh3D(ctx, e.x, e.y, e.radius * 0.56, totalTime * 1.8, totalTime * 2.4, totalTime * 1.1, BOSS_CORE_MESH, [255, 80, 175], '#ffd166');

      // Boss HP Arc
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (e.hp / e.maxHp));
      ctx.stroke();

      ctx.restore();
      return;
    }

    if (e.type === 'saucer') {
      // 3D Tilted Alien UFO Saucer
      ctx.translate(e.x, e.y);
      const r = e.radius;
      // Under-shadow & Metallic saucer disc
      const discGrad = ctx.createLinearGradient(0, -r * 0.45, 0, r * 0.55);
      discGrad.addColorStop(0, '#d8b4fe');
      discGrad.addColorStop(0.5, '#7e22ce');
      discGrad.addColorStop(1, '#2e1065');
      ctx.fillStyle = discGrad;
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 3, r * 1.15, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating UFO lights
      for (let k = 0; k < 5; k++) {
        const a = e.angle + (Math.PI * 2 * k) / 5;
        const lx = Math.cos(a) * r * 0.84;
        const ly = 3 + Math.sin(a) * r * 0.34;
        ctx.fillStyle = k % 2 === 0 ? '#00f5d4' : '#ffd166';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D Translucent Alien Glass Dome
      const domeGrad = ctx.createRadialGradient(-r * 0.16, -r * 0.3, 1, 0, -r * 0.15, r * 0.55);
      domeGrad.addColorStop(0, '#ffffff');
      domeGrad.addColorStop(0.4, '#4ade80');
      domeGrad.addColorStop(1, '#065f46');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.14, r * 0.52, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return;
    }

    // Interceptor, Rammer, Sniper: 3D Faceted Alien Starships
    ctx.translate(e.x, e.y);
    ctx.rotate(e.angle);
    const r = e.radius;

    // Alien Thruster Glow
    ctx.fillStyle = e.type === 'rammer' ? '#ffd166' : '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -4);
    ctx.lineTo(-r * 1.35, 0);
    ctx.lineTo(-r * 0.7, 4);
    ctx.closePath();
    ctx.fill();

    // Lit Top Wing + Shaded Bottom Wing
    const topCol =
      e.type === 'rammer' ? '#fb923c' : e.type === 'sniper' ? '#fde047' : e.type === 'stalker' ? '#fb7185' : '#ff4d8d';
    const botCol =
      e.type === 'rammer' ? '#9a3412' : e.type === 'sniper' ? '#a16207' : e.type === 'stalker' ? '#881337' : '#881337';

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;

    // Top wing facet
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.moveTo(r * 1.2, 0);
    ctx.lineTo(-r * 0.4, -r * 1.05);
    ctx.lineTo(-r * 0.85, -r * 0.45);
    ctx.lineTo(-r * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bottom wing facet
    ctx.fillStyle = botCol;
    ctx.beginPath();
    ctx.moveTo(r * 1.2, 0);
    ctx.lineTo(-r * 0.4, r * 1.05);
    ctx.lineTo(-r * 0.85, r * 0.45);
    ctx.lineTo(-r * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Alien Pod
    const podGrad = ctx.createRadialGradient(r * 0.15, -2, 1, r * 0.1, 0, r * 0.42);
    podGrad.addColorStop(0, '#ffffff');
    podGrad.addColorStop(0.5, e.type === 'sniper' ? '#38bdf8' : '#a3e635');
    podGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = podGrad;
    ctx.beginPath();
    ctx.ellipse(r * 0.1, 0, r * 0.4, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawOffscreenMarker(worldX, worldY, color, label) {
    const sx = (worldX - cam.x) * worldScale + viewW / 2;
    const sy = (worldY - cam.y) * worldScale + viewH / 2;
    const pad = 28;
    if (sx >= pad && sx <= viewW - pad && sy >= pad && sy <= viewH - pad) return;

    const ang = Math.atan2(sy - viewH / 2, sx - viewW / 2);
    const ex = clamp(sx, pad, viewW - pad);
    const ey = clamp(sy, pad + 36, viewH - pad);

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-7, 6);
    ctx.lineTo(-7, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (label) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, ex, ey - 11);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();

    if (shakeTime > 0 && state === 'playing') {
      ctx.translate(rand(-shakeIntensity, shakeIntensity), rand(-shakeIntensity, shakeIntensity));
    }

    ctx.fillStyle = '#050612';
    ctx.fillRect(0, 0, viewW, viewH);

    // 3D Parallax Nebulae
    const nebTile = 1800;
    for (const nb of nebulae) {
      const sx = posMod(nb.x - cam.x * nb.parallax, nebTile) - 250;
      const sy = posMod(nb.y - cam.y * nb.parallax, nebTile) - 250;
      if (sx < -nb.r || sx > viewW + nb.r || sy < -nb.r || sy > viewH + nb.r) continue;
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, nb.r);
      grad.addColorStop(0, nb.color);
      grad.addColorStop(1, 'rgba(5, 6, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, nb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Multi-Layer 3D Depth Starfield + Warp Streaks
    const tileW = Math.max(viewW + 120, 1400);
    const tileH = Math.max(viewH + 120, 1000);
    const isMenuFlight = !run && state === 'menu';
    const isDashing = Boolean(run && run.player.dashTimer > 0 && state === 'playing');
    const dashVx = isDashing ? run.player.dashDirX : Math.cos(-0.14);
    const dashVy = isDashing ? run.player.dashDirY : Math.sin(-0.14);

    for (let i = 0; i < starLayers.length; i++) {
      const s = starLayers[i];
      const sx = posMod(s.x - cam.x * s.parallax, tileW) - 40;
      const sy = posMod(s.y - cam.y * s.parallax, tileH) - 40;
      if (sx < -20 || sx > viewW + 20 || sy < -20 || sy > viewH + 20) continue;

      ctx.globalAlpha = s.alpha;
      if (isDashing || isMenuFlight) {
        const streakLen = (isDashing ? 24 : 18) * s.parallax + (isDashing ? 8 : 3);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.r;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - dashVx * streakLen, sy - dashVy * streakLen);
        ctx.stroke();
      } else {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // World Camera Transform
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(worldScale, worldScale);
    ctx.translate(-cam.x, -cam.y);

    // Infinite Cyber Space Sector Grid
    const gridSize = 95;
    const left = cam.x - viewWorldW / 2 - gridSize;
    const right = cam.x + viewWorldW / 2 + gridSize;
    const top = cam.y - viewWorldH / 2 - gridSize;
    const bottom = cam.y + viewWorldH / 2 + gridSize;
    const startX = Math.floor(left / gridSize) * gridSize;
    const startY = Math.floor(top / gridSize) * gridSize;

    const inDz = Boolean(run && run.dangerZoneTimer > 0);
    ctx.strokeStyle = inDz
      ? `rgba(255, 46, 99, ${0.09 + gridPulse * 0.1})`
      : `rgba(0, 245, 212, ${0.04 + gridPulse * 0.075})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= right; x += gridSize) {
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
    }
    for (let y = startY; y <= bottom; y += gridSize) {
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
    }
    ctx.stroke();

    if (state === 'gameover' || state === 'mp_over') {
      window.SoundFX.setBgmMode('gameover');
    } else if (state === 'pvp') {
      window.SoundFX.setBgmMode('boss');
    } else if (state === 'playing' && run) {
      if (run.player.overdriveTimer > 0) window.SoundFX.setBgmMode('overdrive');
      else if (run.dangerZoneTimer > 0 || run.enemies.some((e) => e.type === 'boss')) window.SoundFX.setBgmMode('boss');
      else window.SoundFX.setBgmMode('combat');
    } else {
      window.SoundFX.setBgmMode('menu');
    }

    if (state === 'pvp' && window.Multiplayer) {
      window.Multiplayer.renderWorld(ctx, totalTime);
      ctx.restore();
      window.Multiplayer.renderRadarMarkers();
      return;
    }

    if (!run) {
      // Huge animated 3D center showcase ship flying forward on Landing Hangar Screen
      if (state === 'menu') {
        const showcaseShip = SHIP_DEFS[browseShipIdx] || SHIP_DEFS[0];
        const stageRadius = clamp(Math.min(viewW, viewH) * 0.088 / Math.max(0.6, worldScale), 46, 74);
        const bankWave = Math.sin(totalTime * 1.8) * 0.44;
        const floatY = Math.sin(totalTime * 2.3) * 7;
        const menuAngle = -0.14 + Math.sin(totalTime * 0.9) * 0.05;

        // Ambient 3D Meteoroids cruising past in space background
        for (const mr of menuRocks) {
          drawMesh3D(ctx, cam.x + mr.x, cam.y + mr.y, mr.radius, mr.rx, mr.ry, mr.rz, mr.mesh, mr.rgb, mr.rim);
        }

        // High-speed wingtip slipstream streaks around center ship
        ctx.save();
        const dirX = Math.cos(menuAngle);
        const dirY = Math.sin(menuAngle);
        for (let k = 0; k < 8; k++) {
          const offsetSide = (k - 3.5) * 42;
          const phase = ((totalTime * 520 + k * 140) % 720) - 360;
          const lx = cam.x - dirX * phase - dirY * offsetSide;
          const ly = cam.y + floatY - dirY * phase + dirX * offsetSide;
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(0, 245, 212, 0.28)' : 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - dirX * 68, ly - dirY * 68);
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        // Subtle hologram hangar ring behind center ship
        const aura = ctx.createRadialGradient(cam.x, cam.y + floatY, 10, cam.x, cam.y + floatY, stageRadius * 2.8);
        aura.addColorStop(0, 'rgba(0, 245, 212, 0.16)');
        aura.addColorStop(0.55, 'rgba(56, 189, 248, 0.07)');
        aura.addColorStop(1, 'rgba(5, 6, 18, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cam.x, cam.y + floatY, stageRadius * 2.8, 0, Math.PI * 2);
        ctx.fill();

        drawPlayerShip3D(ctx, cam.x, cam.y + floatY, menuAngle, stageRadius, bankWave, totalTime, {
          shipId: showcaseShip.id,
          weaponsLv: save.upgrades.weapons || 0,
          thrustersLv: save.upgrades.thrusters || 0,
          hullLv: save.upgrades.hull || 0,
          shield: (save.upgrades.hull || 0) >= 2 || hasDiamondGear('aegis'),
          overdrive: false,
          dashing: false,
          speedRatio: 0.92,
          showRings: false
        });
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Shockwaves
    for (const sw of run.shockwaves) {
      ctx.save();
      ctx.globalAlpha = clamp(sw.life / sw.maxLife, 0, 1) * 0.85;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3D Cosmic Black Hole Vortices
    for (const v of run.vortices) {
      ctx.save();
      ctx.translate(v.x, v.y);

      // Gravity pull field ring
      const fieldGrad = ctx.createRadialGradient(0, 0, v.coreRadius, 0, 0, v.pullRadius);
      fieldGrad.addColorStop(0, 'rgba(168, 85, 247, 0.34)');
      fieldGrad.addColorStop(0.45, 'rgba(99, 102, 241, 0.12)');
      fieldGrad.addColorStop(1, 'rgba(5, 6, 18, 0)');
      ctx.fillStyle = fieldGrad;
      ctx.beginPath();
      ctx.arc(0, 0, v.pullRadius, 0, Math.PI * 2);
      ctx.fill();

      // Tilted 3D Accretion Rings
      for (let ring = 0; ring < 2; ring++) {
        ctx.save();
        ctx.rotate(v.spin * (ring === 0 ? 1 : -1.4) + ring * 1.1);
        ctx.strokeStyle = ring === 0 ? '#a855f7' : '#ffd166';
        ctx.lineWidth = ring === 0 ? 3 : 2;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.ellipse(0, 0, v.coreRadius * (2.2 - ring * 0.55), v.coreRadius * (1.05 - ring * 0.2), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Event Horizon Core
      ctx.fillStyle = '#030108';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, v.coreRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Volatile Chain-Reaction Plasma Barrels
    for (const br of run.barrels) {
      const glow = 0.55 + Math.sin(br.pulse) * 0.28;
      ctx.save();
      ctx.translate(br.x, br.y);
      ctx.strokeStyle = `rgba(0, 245, 212, ${glow})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, br.blastRadius * 0.34, br.pulse * 0.2, br.pulse * 0.2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(br.pulse * 0.35);
      ctx.fillStyle = '#0891b2';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, br.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', 0, 1);
      ctx.restore();
    }

    // Golden Supply Cargo Pods
    for (const cp of run.cargoPods) {
      ctx.save();
      ctx.translate(cp.x, cp.y);
      ctx.rotate(cp.angle);
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cp.radius * 1.2, 0);
      ctx.lineTo(cp.radius * 0.4, cp.radius * 0.78);
      ctx.lineTo(-cp.radius * 1.0, cp.radius * 0.78);
      ctx.lineTo(-cp.radius * 1.0, -cp.radius * 0.78);
      ctx.lineTo(cp.radius * 0.4, -cp.radius * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // HP bar above cargo pod
      ctx.rotate(-cp.angle);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-20, -cp.radius - 11, 40, 5);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-20, -cp.radius - 11, 40 * clamp(cp.hp / cp.maxHp, 0, 1), 5);
      ctx.restore();
    }

    // Plasma Hazard Mines
    for (const mn of run.mines) {
      const warnAlpha = mn.state === 'arming' ? 0.35 + Math.sin(mn.pulse) * 0.25 : 0.14;
      ctx.save();
      ctx.translate(mn.x, mn.y);
      ctx.strokeStyle = `rgba(255, 46, 99, ${warnAlpha + 0.25})`;
      ctx.fillStyle = `rgba(255, 46, 99, ${warnAlpha * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, mn.blastRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // 3D Spiked Mine Core
      ctx.rotate(mn.pulse * 0.25);
      ctx.fillStyle = mn.state === 'arming' ? '#ff2e63' : '#9f1239';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12;
        const r = k % 2 === 0 ? mn.radius + 4 : mn.radius * 0.65;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3D Tumbling Meteoroids
    for (const a of run.asteroids) {
      drawMesh3D(ctx, a.x, a.y, a.radius, a.rx, a.ry, a.rz, a.mesh, a.rgb, a.rim);
    }

    // 3D Spinning Gold Money Coins ($)
    for (const c of run.coins) {
      const wScale = Math.max(0.22, Math.abs(Math.cos(c.spin)));
      ctx.save();
      ctx.translate(c.x, c.y);
      // 3D rim thickness
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(1.8, 0, c.radius * wScale, c.radius, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lit gold face (fast 2-layer fill, zero per-frame gradient allocation)
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(0, 0, c.radius * wScale, c.radius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-1.5 * wScale, -2.2, c.radius * 0.52 * wScale, c.radius * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      if (wScale > 0.45) {
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 0.5);
      }
      ctx.restore();
    }

    // 3D Spinning Cyan Diamonds (💎)
    for (const dm of run.diamonds) {
      const wScale = Math.max(0.32, Math.abs(Math.cos(dm.spin)));
      const r = dm.radius;
      ctx.save();
      ctx.translate(dm.x, dm.y);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.25);
      ctx.lineTo(r * 0.95 * wScale, 0);
      ctx.lineTo(0, r * 1.25);
      ctx.lineTo(-r * 0.95 * wScale, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Power-ups
    const colorMap = { shield: '#00f5d4', magnet: '#ffd166', overdrive: '#ff2e93', repair: '#4ade80', chrono: '#60a5fa' };
    const labelMap = { shield: 'S', magnet: 'M', overdrive: '★', repair: '+', chrono: '⏱' };
    for (const pu of run.powerups) {
      const scale = 1 + Math.sin(pu.pulse) * 0.12;
      const col = colorMap[pu.type];
      ctx.save();
      ctx.translate(pu.x, pu.y);
      ctx.scale(scale, scale);
      ctx.strokeStyle = col;
      ctx.fillStyle = 'rgba(10, 14, 34, 0.88)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, pu.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelMap[pu.type], 0, 1);
      ctx.restore();
    }

    // Player Plasma Shots (fast soft glow + bright core, no shadowBlur)
    for (const s of run.playerShots) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.atan2(s.vy, s.vx));
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Homing Seeker Missiles
    for (const m of run.missiles) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      ctx.fillStyle = '#ff7b00';
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, 4.5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, -4.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3D Alien Spaceship Enemies
    for (const e of run.enemies) {
      drawAlienShip3D(e);
    }

    // Enemy Bullets (fast outer glow, no shadowBlur)
    for (const b of run.bullets) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.26;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Slash lines
    for (const sl of run.slashLines) {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      const a = sl.life / sl.maxLife;
      ctx.globalAlpha = a * 0.35;
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(36, 0);
      ctx.stroke();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(34, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const pt of run.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player Trail
    const p = run.player;
    for (const tr of p.trail) {
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.angle);
      ctx.globalAlpha = tr.alpha * 0.45;
      ctx.fillStyle = p.overdriveTimer > 0 ? '#ff2e93' : '#00f5d4';
      ctx.beginPath();
      ctx.moveTo(p.radius + 6, 0);
      ctx.lineTo(-p.radius, p.radius * 0.9);
      ctx.lineTo(-p.radius * 0.5, 0);
      ctx.lineTo(-p.radius, -p.radius * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Active NOVA HYPER-BEAM rendered forward from ship nose
    if (p.novaBeamTimer > 0) {
      const beamLen = 720;
      const flickerW = 28 + Math.sin(totalTime * 55) * 6;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const beamGrad = ctx.createLinearGradient(0, -flickerW, 0, flickerW);
      beamGrad.addColorStop(0, 'rgba(255, 123, 0, 0)');
      beamGrad.addColorStop(0.25, 'rgba(255, 123, 0, 0.72)');
      beamGrad.addColorStop(0.5, '#ffffff');
      beamGrad.addColorStop(0.75, 'rgba(0, 245, 212, 0.72)');
      beamGrad.addColorStop(1, 'rgba(0, 245, 212, 0)');
      ctx.fillStyle = beamGrad;
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 24;
      ctx.fillRect(14, -flickerW, beamLen, flickerW * 2);

      // Bright inner laser core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(14, -7, beamLen, 14);
      ctx.restore();
    }

    // Goku / Black-Hole KAMEHAMEHA Charge Sphere (Phase 1) & Mega Beam (Phase 2)
    if (p.kameChargeTimer > 0) {
      const dur = p.kameFromTransform ? 1.05 : 0.85;
      const prog = clamp(1 - p.kameChargeTimer / dur, 0, 1);
      const noseX = p.x + Math.cos(p.angle) * 30;
      const noseY = p.y + Math.sin(p.angle) * 30;
      ctx.save();
      if (p.kameFromTransform) {
        // Gradually expanding Swirling Black Hole Singularity!
        const bhR = 5 + prog * 42;
        const fieldGrad = ctx.createRadialGradient(noseX, noseY, bhR * 0.5, noseX, noseY, bhR * 2.5);
        fieldGrad.addColorStop(0, 'rgba(168, 85, 247, 0.72)');
        fieldGrad.addColorStop(0.55, 'rgba(255, 209, 102, 0.28)');
        fieldGrad.addColorStop(1, 'rgba(5, 6, 18, 0)');
        ctx.fillStyle = fieldGrad;
        ctx.beginPath();
        ctx.arc(noseX, noseY, bhR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Spinning tilted accretion rings
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        ctx.ellipse(noseX, noseY, bhR * 1.9, bhR * 0.85, totalTime * 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a855f7';
        ctx.beginPath();
        ctx.ellipse(noseX, noseY, bhR * 1.5, bhR * 0.65, -totalTime * 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Dark event horizon core
        ctx.fillStyle = '#020108';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(noseX, noseY, bhR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        const orbR = 8 + prog * 22 + Math.sin(totalTime * 60) * 3;
        const kiGrad = ctx.createRadialGradient(noseX, noseY, 2, noseX, noseY, orbR * 1.9);
        kiGrad.addColorStop(0, '#ffffff');
        kiGrad.addColorStop(0.45, '#38bdf8');
        kiGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = kiGrad;
        ctx.beginPath();
        ctx.arc(noseX, noseY, orbR * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inward swirling energy streaks
      ctx.strokeStyle = p.kameFromTransform ? '#e879f9' : '#bae6fd';
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 8; k++) {
        const ka = totalTime * 9 + (Math.PI * 2 * k) / 8;
        const dist = (1 - ((totalTime * 2.6 + k * 0.14) % 1)) * 90 + 12;
        ctx.beginPath();
        ctx.moveTo(noseX + Math.cos(ka) * dist, noseY + Math.sin(ka) * dist);
        ctx.lineTo(noseX + Math.cos(ka) * (dist - 18), noseY + Math.sin(ka) * (dist - 18));
        ctx.stroke();
      }
      ctx.restore();
    }

    if (p.kameBeamTimer > 0) {
      const isBlackBeam = Boolean(p.kameFromTransform);
      const kLen = isBlackBeam ? 1120 : 960;
      const kW = (isBlackBeam ? 86 : 54) + Math.sin(totalTime * 65) * 10;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      const kGrad = ctx.createLinearGradient(0, -kW, 0, kW);
      if (isBlackBeam) {
        kGrad.addColorStop(0, 'rgba(126, 34, 206, 0)');
        kGrad.addColorStop(0.18, 'rgba(168, 85, 247, 0.88)');
        kGrad.addColorStop(0.34, '#ffd166');
        kGrad.addColorStop(0.5, '#03010a');
        kGrad.addColorStop(0.66, '#ffd166');
        kGrad.addColorStop(0.82, 'rgba(168, 85, 247, 0.88)');
        kGrad.addColorStop(1, 'rgba(126, 34, 206, 0)');
      } else {
        kGrad.addColorStop(0, 'rgba(37, 99, 235, 0)');
        kGrad.addColorStop(0.2, 'rgba(56, 189, 248, 0.78)');
        kGrad.addColorStop(0.5, '#ffffff');
        kGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.78)');
        kGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      }
      ctx.fillStyle = kGrad;
      ctx.shadowColor = isBlackBeam ? '#a855f7' : '#38bdf8';
      ctx.shadowBlur = isBlackBeam ? 40 : 32;
      ctx.fillRect(28, -kW, kLen, kW * 2);

      // Muzzle Black-Hole / Ki Sphere
      if (isBlackBeam) {
        ctx.fillStyle = '#03010a';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(28, 0, kW * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pitch-black void inner beam core
        ctx.fillStyle = '#03010a';
        ctx.fillRect(28, -kW * 0.36, kLen, kW * 0.72);
      } else {
        const headGrad = ctx.createRadialGradient(24, 0, 6, 24, 0, kW * 1.15);
        headGrad.addColorStop(0, '#ffffff');
        headGrad.addColorStop(0.5, '#38bdf8');
        headGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(24, 0, kW * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(24, -18, kLen, 36);
      }

      // Traveling shockwave rings along the beam
      ctx.strokeStyle = isBlackBeam ? '#ffd166' : 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = isBlackBeam ? 3.5 : 3;
      for (let rIdx = 0; rIdx < 6; rIdx++) {
        const rx = 45 + ((totalTime * 1050 + rIdx * 180) % (kLen - 60));
        ctx.beginPath();
        ctx.ellipse(rx, 0, 16, kW * 0.94, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Real-World Animated Multi-Branch Thunder Lightning
    for (const bolt of run.lightningBolts) {
      const alpha = clamp(bolt.life / bolt.maxLife, 0, 1);
      const flicker = 0.65 + Math.abs(Math.sin(totalTime * 85)) * 0.35;
      ctx.save();
      ctx.globalAlpha = alpha * flicker;
      const outerCol = bolt.gold ? '#ffd166' : '#38bdf8';
      ctx.strokeStyle = outerCol;
      ctx.shadowColor = outerCol;
      ctx.shadowBlur = 24;
      ctx.lineWidth = 6.5;

      const traceJittered = (pts, jAmt) => {
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          const jx = idx === 0 || idx === pts.length - 1 ? 0 : Math.sin(totalTime * 120 + idx * 7) * jAmt;
          const jy = idx === 0 || idx === pts.length - 1 ? 0 : Math.cos(totalTime * 110 + idx * 5) * jAmt;
          if (idx === 0) ctx.moveTo(pt.x + jx, pt.y + jy);
          else ctx.lineTo(pt.x + jx, pt.y + jy);
        });
        ctx.stroke();
      };

      traceJittered(bolt.main, 5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      traceJittered(bolt.main, 5);

      // Side lightning forks
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = outerCol;
      for (const br of bolt.branches) {
        traceJittered(br, 3.5);
      }
      ctx.restore();
    }

    // Wide-Area Fast Golden Death Scythes
    if (p.bladeTimer > 0) {
      const god = p.transformTimer > 0;
      const bladeRadius = (170 + p.bladeLv * 16) * (god ? 1.38 : 1);
      const bladeSpin = god ? 10.5 : 7.8;
      const bladeCount = god ? 4 : 3;
      const bladeScale = god ? 1.45 : 1.22;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.48)';
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 9]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, bladeRadius, totalTime * 4, totalTime * 4 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let bIdx = 0; bIdx < bladeCount; bIdx++) {
        const ang = totalTime * bladeSpin + (Math.PI * 2 * bIdx) / bladeCount;
        const bx = p.x + Math.cos(ang) * bladeRadius;
        const by = p.y + Math.sin(ang) * bladeRadius;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang + totalTime * 14);
        ctx.scale(bladeScale, bladeScale);
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.quadraticCurveTo(32, -12, 22, 26);
        ctx.quadraticCurveTo(7, -3, -18, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Bigger Double-Ring Hexagonal Nano Energy Shield Barrier
    if (p.nanoShieldTimer > 0) {
      const nr = p.radius + (p.transformTimer > 0 ? 54 : 36);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, nr, 0, Math.PI * 2);
      ctx.fill();

      [1, -1].forEach((dir, idx) => {
        ctx.save();
        ctx.rotate(totalTime * 2.0 * dir);
        ctx.strokeStyle = idx === 0 ? '#4ade80' : '#00f5d4';
        ctx.lineWidth = idx === 0 ? 3.2 : 2.2;
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        const rHex = idx === 0 ? nr : nr * 0.86;
        for (let h = 0; h < 6; h++) {
          const ha = (Math.PI * 2 * h) / 6;
          if (h === 0) ctx.moveTo(Math.cos(ha) * rHex, Math.sin(ha) * rHex);
          else ctx.lineTo(Math.cos(ha) * rHex, Math.sin(ha) * rHex);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // Player 3D Spaceship
    const blinkHide = p.invulnTimer > 0 && p.dashTimer <= 0 && Math.floor(p.invulnTimer * 18) % 2 === 0;
    if (!blinkHide) {
      const dashRatio = p.dashCooldown > 0 ? 1 - p.dashCooldown / p.dashMaxCooldown : 1;
      drawPlayerShip3D(ctx, p.x, p.y, p.angle, p.radius, p.bank, totalTime, {
        shipId: p.shipId,
        transformed: p.transformTimer > 0,
        weaponsLv: p.weaponsLv,
        thrustersLv: p.thrustersLv,
        hullLv: p.hullLv,
        shield: p.shield,
        overdrive: p.overdriveTimer > 0,
        dashing: p.dashTimer > 0,
        dashRatio,
        speedRatio: clamp(Math.hypot(p.vx, p.vy) / p.baseSpeed, 0, 1),
        showRings: true
      });
    }

    // Active 3D Orbital Attack Drones
    if (p.dronesTimer > 0) {
      const droneCount = 2 + Math.floor(p.dronesLv / 2);
      const orbitR = 54;
      for (let dIdx = 0; dIdx < droneCount; dIdx++) {
        const ang = totalTime * 2.8 + (Math.PI * 2 * dIdx) / droneCount;
        const dxPos = p.x + Math.cos(ang) * orbitR;
        const dyPos = p.y + Math.sin(ang) * orbitR;
        ctx.save();
        ctx.translate(dxPos, dyPos);
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#00f5d4';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-5, 6);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-5, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Floating Pixel-Art Meme Sprite above Player
    if (run.memePop) {
      const mp = run.memePop;
      const t = 1 - mp.life / mp.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp(mp.life / 0.35, 0, 1);
      const pxSize = 2.4;
      const drawW = 16 * pxSize;
      drawPixelSprite(ctx, mp.sprite, p.x - drawW / 2, p.y - 54 - t * 22, pxSize);
      ctx.restore();
    }

    // Floating Score Popups
    for (const pop of run.popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.font = `900 ${pop.size}px 'Segoe UI', sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();

    // Edge Radar Markers
    if (run && state === 'playing') {
      for (const e of run.enemies) {
        if (e.type === 'boss') drawOffscreenMarker(e.x, e.y, '#ff2e93', 'BOSS');
      }
      for (const pu of run.powerups) {
        drawOffscreenMarker(pu.x, pu.y, '#ffd166', '');
      }
      for (const cp of run.cargoPods) {
        drawOffscreenMarker(cp.x, cp.y, '#ffd166', 'CARGO');
      }
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    totalTime += dt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('blur', () => {
    clearInputs();
    if (state === 'playing') pauseGame();
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (state === 'playing') {
        e.preventDefault();
        performDash();
      } else if (state === 'pvp' && window.Multiplayer) {
        e.preventDefault();
        window.Multiplayer.queueDash();
      }
    } else if (e.code === 'Digit1' || e.code === 'Numpad1' || e.code === 'KeyQ') {
      if (state === 'playing') activateEmpGadget();
      else if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueEmp();
    } else if (e.code === 'Digit2' || e.code === 'Numpad2' || e.code === 'KeyE') {
      if (state === 'playing') activateDronesGadget();
    } else if (e.code === 'Digit3' || e.code === 'Numpad3' || e.code === 'KeyR') {
      if (state === 'playing') activateMissilesGadget();
      else if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueMissiles();
    } else if (e.code === 'Digit4' || e.code === 'Numpad4' || e.code === 'KeyF') {
      if (state === 'playing') activateNovaBeam();
    } else if (e.code === 'Digit5' || e.code === 'Numpad5') {
      if (state === 'playing') activateThunderAttack();
    } else if (e.code === 'Digit6' || e.code === 'Numpad6') {
      if (state === 'playing') activateDeathBlade();
    } else if (e.code === 'Digit7' || e.code === 'Numpad7') {
      if (state === 'playing') activateNanoShield();
    } else if (e.code === 'Digit8' || e.code === 'Numpad8') {
      if (state === 'playing') activateKamehameha();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing') pauseGame();
      else if (state === 'paused') resumeGame();
    } else if (e.code === 'KeyM') {
      toggleMute();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const mode = save.controlMode || 'auto';
    if (mode === 'keyboard' || mode === 'touch') return;
    if (isTouchDevice && mode === 'auto') return;
    const rect = canvas.getBoundingClientRect();
    pointer.screenX = e.clientX - rect.left;
    pointer.screenY = e.clientY - rect.top;
    pointer.active = true;
  });

  canvas.addEventListener('mousedown', (e) => {
    const mode = save.controlMode || 'auto';
    if (e.button === 0 && (state === 'playing' || state === 'pvp') && mode !== 'touch') {
      window.SoundFX.init();
      const rect = canvas.getBoundingClientRect();
      pointer.screenX = e.clientX - rect.left;
      pointer.screenY = e.clientY - rect.top;
      if (mode !== 'keyboard') pointer.active = true;
      if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueDash();
      else performDash();
    }
  });

  // Finger-drag steering on canvas when Touch device uses MOUSE / FINGER DRAG control mode
  canvas.addEventListener(
    'touchstart',
    (e) => {
      if ((save.controlMode || 'auto') !== 'mouse' || (state !== 'playing' && state !== 'pvp')) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const rect = canvas.getBoundingClientRect();
      pointer.screenX = t.clientX - rect.left;
      pointer.screenY = t.clientY - rect.top;
      pointer.active = true;
    },
    { passive: true }
  );

  canvas.addEventListener(
    'touchmove',
    (e) => {
      if ((save.controlMode || 'auto') !== 'mouse' || (state !== 'playing' && state !== 'pvp')) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const rect = canvas.getBoundingClientRect();
      pointer.screenX = t.clientX - rect.left;
      pointer.screenY = t.clientY - rect.top;
      pointer.active = true;
    },
    { passive: true }
  );

  // Touch Controls (+ mouse drag fallback when user explicitly picks Virtual Joystick mode on PC)
  window.addEventListener(
    'touchstart',
    () => {
      if (!isTouchDevice) {
        isTouchDevice = true;
        syncTouchVisibility();
      }
    },
    { passive: true, once: true }
  );

  function startJoyAt(clientX, clientY, id) {
    touchJoy.active = true;
    touchJoy.id = id;
    touchJoy.originX = clientX;
    touchJoy.originY = clientY;
    touchJoy.dx = 0;
    touchJoy.dy = 0;
    joystickBase.style.left = clientX + 'px';
    joystickBase.style.top = clientY + 'px';
    joystickBase.classList.remove('hidden');
    joystickKnob.style.transform = 'translate(0px, 0px)';
  }

  function moveJoyTo(clientX, clientY) {
    const maxR = 44;
    const dx = clientX - touchJoy.originX;
    const dy = clientY - touchJoy.originY;
    const d = Math.hypot(dx, dy);
    const clamped = Math.min(d, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    touchJoy.dx = kx / maxR;
    touchJoy.dy = ky / maxR;
    joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
  }

  function stopJoy() {
    touchJoy.active = false;
    touchJoy.id = null;
    touchJoy.dx = 0;
    touchJoy.dy = 0;
    joystickBase.classList.add('hidden');
  }

  joystickZone.addEventListener('touchstart', (e) => {
    if (state !== 'playing' && state !== 'pvp') return;
    e.preventDefault();
    window.SoundFX.init();
    const t = e.changedTouches[0];
    startJoyAt(t.clientX, t.clientY, t.identifier);
  });

  joystickZone.addEventListener('touchmove', (e) => {
    if (!touchJoy.active) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === touchJoy.id) moveJoyTo(t.clientX, t.clientY);
    }
  });

  function endJoystick(e) {
    if (!touchJoy.active) return;
    for (const t of e.changedTouches) {
      if (t.identifier === touchJoy.id) stopJoy();
    }
  }
  joystickZone.addEventListener('touchend', endJoystick);
  joystickZone.addEventListener('touchcancel', endJoystick);

  joystickZone.addEventListener('mousedown', (e) => {
    if ((save.controlMode || 'auto') !== 'touch' || (state !== 'playing' && state !== 'pvp')) return;
    e.preventDefault();
    window.SoundFX.init();
    startJoyAt(e.clientX, e.clientY, 'mouse');
  });
  window.addEventListener('mousemove', (e) => {
    if (touchJoy.active && touchJoy.id === 'mouse') moveJoyTo(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (touchJoy.active && touchJoy.id === 'mouse') stopJoy();
  });

  btnTouchDash.addEventListener('click', (e) => {
    if (isTouchDevice) return;
    e.preventDefault();
    window.SoundFX.init();
    if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueDash();
    else performDash();
  });

  btnTouchDash.addEventListener('touchstart', (e) => {
    e.preventDefault();
    window.SoundFX.init();
    if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueDash();
    else performDash();
  });

  function toggleMute() {
    window.SoundFX.init();
    save.muted = !save.muted;
    window.SoundFX.setMuted(save.muted);
    writeSave(save);
    updateMuteUI();
    if (!save.muted) window.SoundFX.playClick();
  }

  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    clearInputs();
    syncTouchVisibility();
    window.PortalSDK.gameplayStop();
    showOverlay(pauseScreen);
  }

  function resumeGame() {
    if (state !== 'paused') return;
    state = 'playing';
    showOverlay(null);
    syncTouchVisibility();
    window.PortalSDK.gameplayStart();
  }

  function goToMainMenu() {
    state = 'menu';
    run = null;
    clearInputs();
    hudEl.classList.add('hidden');
    gadgetBar.classList.add('hidden');
    btnGadgetDrones.classList.remove('hidden');
    btnGadgetNova.classList.remove('hidden');
    btnGadgetThunder.classList.remove('hidden');
    btnGadgetBlade.classList.remove('hidden');
    btnGadgetNanoShield.classList.remove('hidden');
    btnGadgetKame.classList.remove('hidden');
    dangerVignette.classList.add('hidden');
    dangerZoneBadge.classList.add('hidden');
    missionPill.classList.add('hidden');
    touchControls.classList.add('hidden');
    waveBanner.classList.add('hidden');
    memeToast.classList.add('hidden');
    memeTimer = 0;
    setDrawerTab(null);
    refreshMenuStats();
    showOverlay(menuScreen);
  }

  // UI Button Wiring
  document.getElementById('btn-play').onclick = startNewGame;
  document.getElementById('btn-multiplayer').onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    if (window.Multiplayer) window.Multiplayer.openLobby();
  };

  document.getElementById('btn-ship-prev').onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    browseShipIdx = (browseShipIdx - 1 + SHIP_DEFS.length) % SHIP_DEFS.length;
    syncShipStageUI();
  };

  document.getElementById('btn-ship-next').onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    browseShipIdx = (browseShipIdx + 1) % SHIP_DEFS.length;
    syncShipStageUI();
  };

  btnShipAction.onclick = () => {
    window.SoundFX.init();
    const ship = SHIP_DEFS[browseShipIdx] || SHIP_DEFS[0];
    const unlocked = save.unlockedShips.includes(ship.id);
    if (unlocked) {
      save.selectedShip = ship.id;
      writeSave(save);
      window.SoundFX.playPowerup();
      refreshMenuStats();
      return;
    }
    if (ship.costType === 'diamonds') {
      if (save.diamonds >= ship.cost) {
        save.diamonds -= ship.cost;
        save.unlockedShips.push(ship.id);
        save.selectedShip = ship.id;
        writeSave(save);
        window.SoundFX.playDiamond();
        refreshMenuStats();
      }
    } else if (save.money >= ship.cost) {
      save.money -= ship.cost;
      save.unlockedShips.push(ship.id);
      save.selectedShip = ship.id;
      writeSave(save);
      window.SoundFX.playPowerup();
      refreshMenuStats();
    }
  };

  btnTabUpgrades.onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    setDrawerTab('upgrades');
  };
  btnTabGadgets.onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    setDrawerTab('gadgets');
  };
  btnTabDiamonds.onclick = () => {
    window.SoundFX.init();
    window.SoundFX.playClick();
    setDrawerTab('diamonds');
  };
  document.getElementById('btn-drawer-close').onclick = () => {
    window.SoundFX.playClick();
    setDrawerTab(null);
  };

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function syncFullscreenUI() {
    const active = isFullscreenActive();
    if (btnFullscreen) btnFullscreen.textContent = active ? '✕ EXIT' : '⛶ FULL';
    if (btnPauseFullscreen) btnPauseFullscreen.textContent = active ? '✕ EXIT FULLSCREEN' : '⛶ FULLSCREEN';
  }

  async function requestGameFullscreen(lockLandscape = false) {
    try {
      const el = document.documentElement;
      if (!isFullscreenActive()) {
        if (el.requestFullscreen) {
          await el.requestFullscreen({ navigationUI: 'hide' }).catch(() => el.requestFullscreen());
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
      }
      if (lockLandscape && screen.orientation && typeof screen.orientation.lock === 'function') {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}
    syncFullscreenUI();
  }

  async function toggleGameFullscreen() {
    window.SoundFX.init();
    window.SoundFX.playClick();
    try {
      if (isFullscreenActive()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        await requestGameFullscreen(isTouchDevice || viewW <= 960);
      }
    } catch (_) {}
    syncFullscreenUI();
  }

  function isMobilePortraitNeeded() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const isMobile = isTouchDevice || coarse || viewW <= 900;
    return isMobile && viewH > viewW && !portraitBypassed;
  }

  function syncRotateOverlay() {
    if (!rotateOverlay) return;
    const needRotate = isMobilePortraitNeeded();
    rotateOverlay.classList.toggle('hidden', !needRotate);
    if (viewW >= viewH) {
      portraitBypassed = false;
    }
  }

  // Unlock Web Audio cleanly on first interaction anywhere
  ['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, () => window.SoundFX.init(), { passive: true });
  });

  document.addEventListener('fullscreenchange', syncFullscreenUI);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUI);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));

  if (btnFullscreen) btnFullscreen.onclick = toggleGameFullscreen;
  if (btnPauseFullscreen) btnPauseFullscreen.onclick = toggleGameFullscreen;

  if (btnRotateFullscreen) {
    btnRotateFullscreen.onclick = () => {
      window.SoundFX.init();
      window.SoundFX.playClick();
      portraitBypassed = true;
      syncRotateOverlay();
      requestGameFullscreen(true);
    };
  }

  if (btnRotateBypass) {
    btnRotateBypass.onclick = () => {
      window.SoundFX.init();
      window.SoundFX.playClick();
      portraitBypassed = true;
      syncRotateOverlay();
      requestGameFullscreen(false);
    };
  }

  document.getElementById('btn-menu-mute').onclick = toggleMute;
  document.getElementById('btn-mute').onclick = toggleMute;

  function openControlsModal(returnTo) {
    window.SoundFX.init();
    window.SoundFX.playClick();
    controlsReturnTo = returnTo;
    syncControlsUI();
    showOverlay(controlsScreen);
  }

  if (btnControls) btnControls.onclick = () => openControlsModal('menu');
  if (btnPauseControls) btnPauseControls.onclick = () => openControlsModal('pause');

  controlModeCards.forEach((card) => {
    card.onclick = () => {
      window.SoundFX.init();
      window.SoundFX.playClick();
      save.controlMode = card.dataset.mode || 'auto';
      writeSave(save);
      syncControlsUI();
    };
  });

  document.getElementById('btn-controls-close').onclick = () => {
    window.SoundFX.playClick();
    if (controlsReturnTo === 'pause' && run) {
      showOverlay(pauseScreen);
    } else {
      showOverlay(menuScreen);
    }
  };
  document.getElementById('btn-pause').onclick = () => {
    if (state === 'pvp' && window.Multiplayer) {
      window.Multiplayer.disconnectAndExit();
    } else {
      pauseGame();
    }
  };
  btnGadgetEmp.onclick = () => {
    window.SoundFX.init();
    if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueEmp();
    else activateEmpGadget();
  };
  btnGadgetDrones.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateDronesGadget();
  };
  btnGadgetMissiles.onclick = () => {
    window.SoundFX.init();
    if (state === 'pvp' && window.Multiplayer) window.Multiplayer.queueMissiles();
    else activateMissilesGadget();
  };
  btnGadgetNova.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateNovaBeam();
  };
  btnGadgetThunder.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateThunderAttack();
  };
  btnGadgetBlade.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateDeathBlade();
  };
  btnGadgetNanoShield.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateNanoShield();
  };
  btnGadgetKame.onclick = () => {
    window.SoundFX.init();
    if (state === 'playing') activateKamehameha();
  };
  document.getElementById('btn-resume').onclick = resumeGame;
  document.getElementById('btn-pause-restart').onclick = startNewGame;
  document.getElementById('btn-pause-menu').onclick = () => {
    window.SoundFX.playClick();
    goToMainMenu();
  };

  document.getElementById('btn-retry').onclick = () => {
    if (runsCompleted % 2 === 0) {
      window.PortalSDK.showMidgameAd(startNewGame);
    } else {
      startNewGame();
    }
  };

  document.getElementById('btn-go-shop').onclick = () => {
    window.SoundFX.playClick();
    goToMainMenu();
    setDrawerTab('upgrades');
  };

  document.getElementById('btn-go-menu').onclick = () => {
    window.SoundFX.playClick();
    goToMainMenu();
  };

  btnReviveAd.onclick = () => {
    window.SoundFX.playClick();
    window.PortalSDK.showRewardedAd({
      onReward: () => reviveRun(),
      onCancel: () => {}
    });
  };

  btnDoubleMoneyAd.onclick = () => {
    window.SoundFX.playClick();
    if (!run || run.doubleMoneyUsed) return;
    window.PortalSDK.showRewardedAd({
      onReward: () => {
        run.doubleMoneyUsed = true;
        save.money += run.moneyEarned;
        writeSave(save);
        goMoney.textContent = `+$${(run.moneyEarned * 2).toLocaleString()} (2X!)`;
        btnDoubleMoneyAd.disabled = true;
        btnDoubleMoneyAd.classList.add('hidden');
        window.SoundFX.playPowerup();
        refreshMenuStats();
      },
      onCancel: () => {}
    });
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') {
      pauseGame();
    }
  });

  // Boot
  if (window.Multiplayer) {
    window.Multiplayer.setBridge({
      showOverlay,
      setState: (s) => {
        state = s;
      },
      getState: () => state,
      getUpgrades: () => save.upgrades,
      addMoney: (amt) => {
        save.money += amt;
        writeSave(save);
        refreshMenuStats();
      },
      goToMainMenu,
      enterPvpMode: () => {
        clearInputs();
        run = null;
        state = 'pvp';
        showOverlay(null);
        hudEl.classList.remove('hidden');
        gadgetBar.classList.remove('hidden');
        btnGadgetEmp.classList.remove('empty');
        btnGadgetMissiles.classList.remove('empty');
        stockEmp.classList.add('hidden');
        stockMissiles.classList.add('hidden');
        btnGadgetDrones.classList.add('hidden');
        btnGadgetNova.classList.add('hidden');
        btnGadgetThunder.classList.add('hidden');
        btnGadgetBlade.classList.add('hidden');
        btnGadgetNanoShield.classList.add('hidden');
        btnGadgetKame.classList.add('hidden');
        dangerVignette.classList.add('hidden');
        dangerZoneBadge.classList.add('hidden');
        missionPill.classList.add('hidden');
        hudComboPill.classList.add('hidden');
        hudPowerups.innerHTML = '';
        syncTouchVisibility();
        showWaveBanner('PVP ARENA LIVE!', 'FIRST TO 7 KILLS WINS • FIGHT!', true);
      },
      exitPvpToOverlay: (ov) => {
        clearInputs();
        state = 'mp_over';
        hudEl.classList.add('hidden');
        gadgetBar.classList.add('hidden');
        stockEmp.classList.remove('hidden');
        stockMissiles.classList.remove('hidden');
        btnGadgetDrones.classList.remove('hidden');
        btnGadgetNova.classList.remove('hidden');
        touchControls.classList.add('hidden');
        showOverlay(ov);
      },
      setCameraTarget: (tx, ty, dt) => {
        const lerp = Math.min(1, dt * 10);
        cam.x += (tx - cam.x) * lerp;
        cam.y += (ty - cam.y) * lerp;
      },
      updatePvpHud: ({ hp, maxHp, score, timeLeft, empCd, missilesCd }) => {
        hudScore.textContent = score.toLocaleString();
        const mm = String(Math.floor(Math.max(0, timeLeft) / 60)).padStart(2, '0');
        const ss = String(Math.max(0, timeLeft) % 60).padStart(2, '0');
        hudWave.textContent = `PVP • ${mm}:${ss}`;
        hudWaveBar.style.width = `${Math.min(100, (timeLeft / 120) * 100)}%`;
        hudMoney.textContent = save.money.toLocaleString();

        hudHpBars.innerHTML = '';
        for (let i = 0; i < maxHp; i++) {
          const pip = document.createElement('span');
          let cls = 'hp-pip';
          if (i < hp) cls += hp <= 1 ? ' low' : ' active';
          pip.className = cls;
          hudHpBars.appendChild(pip);
        }

        const sync = (btn, cdEl, cd) => {
          if (cd > 0) {
            btn.disabled = true;
            cdEl.classList.remove('hidden');
            cdEl.textContent = String(Math.ceil(cd));
          } else {
            btn.disabled = false;
            cdEl.classList.add('hidden');
          }
        };
        sync(btnGadgetEmp, cdEmp, empCd);
        sync(btnGadgetMissiles, cdMissiles, missilesCd);
      },
      triggerShake,
      triggerMemeReaction,
      createRockMesh3D,
      drawMesh3D,
      drawPlayerShip3D,
      drawOffscreenMarker
    });
  }

  function startWelcomeLoading() {
    const loadingScreen = document.getElementById('loading-screen');
    const loadingBarFill = document.getElementById('loading-bar-fill');
    const loadingStatus = document.getElementById('loading-status');
    const loadingPct = document.getElementById('loading-pct');
    const loadingShipCanvas = document.getElementById('loading-ship-canvas');
    const btnEnterHangar = document.getElementById('btn-enter-hangar');
    if (!loadingScreen) return;

    const lCtx = loadingShipCanvas ? loadingShipCanvas.getContext('2d') : null;
    const steps = [
      [18, 'INITIALIZING STARDRIVE...'],
      [42, 'CALIBRATING WARP THRUSTERS...'],
      [68, 'LOADING 3D ALIEN FLEET...'],
      [90, 'ARMING SPACE HANGAR...'],
      [100, 'WELCOME PILOT! SYSTEMS ONLINE']
    ];

    let finished = false;
    const startTs = performance.now();
    const durationMs = 1550;

    function dismissLoading() {
      if (finished) return;
      finished = true;
      loadingScreen.classList.add('fade-out');
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
        loadingScreen.classList.remove('active');
      }, 460);
    }

    if (btnEnterHangar) {
      btnEnterHangar.onclick = () => {
        window.SoundFX.init();
        window.SoundFX.playClick();
        if (isTouchDevice || viewW <= 960) requestGameFullscreen(true);
        dismissLoading();
      };
    }

    function tickLoading(now) {
      if (finished) return;
      const elapsed = now - startTs;
      const pct = Math.min(100, Math.floor((elapsed / durationMs) * 100));
      if (loadingBarFill) loadingBarFill.style.width = pct + '%';
      if (loadingPct) loadingPct.textContent = pct + '%';

      if (loadingStatus) {
        for (const [threshold, label] of steps) {
          if (pct <= threshold) {
            loadingStatus.textContent = label;
            break;
          }
        }
      }

      if (lCtx) {
        lCtx.clearRect(0, 0, 96, 96);
        drawPlayerShip3D(
          lCtx,
          48,
          48,
          -0.25 + Math.sin(now * 0.004) * 0.15,
          20,
          Math.sin(now * 0.005) * 0.35,
          now * 0.001,
          { shipId: save.selectedShip || 'viper', weaponsLv: 2, thrustersLv: 2, hullLv: 2, speedRatio: 0.9 }
        );
      }

      if (pct < 100) {
        requestAnimationFrame(tickLoading);
      } else {
        setTimeout(dismissLoading, 380);
      }
    }

    requestAnimationFrame(tickLoading);
  }

  initSpaceBackdrop();
  renderGadgetHudIcons();
  resizeCanvas();
  syncRotateOverlay();
  syncFullscreenUI();
  refreshMenuStats();
  startWelcomeLoading();
  requestAnimationFrame(loop);
})();
