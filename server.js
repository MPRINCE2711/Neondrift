/**
 * NEON DRIFT: OVERDRIVE — Zero-Dependency HTTP + RFC 6455 WebSocket Multiplayer Server
 * Supports cross-device LAN play (Wi-Fi) and cloud deployment (Render / Railway / Fly.io / VPS).
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg'
};

const PLAYER_COLORS = ['#00f5d4', '#ff2e93', '#ffd166', '#4ade80', '#a855f7', '#ff7b00'];
const ARENA_RADIUS = 1120;
const WIN_KILLS = 7;
const MATCH_SECONDS = 120;
const TICK_HZ = 30;

function getLanUrls() {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${PORT}`);
      }
    }
  }
  return urls;
}

// ==================== RFC 6455 WEBSOCKET HELPERS ====================
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeWsFrame(opcode, payloadBuffer) {
  const len = payloadBuffer.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuffer]);
}

function sendWsJson(client, data) {
  if (!client || client.closed || !client.socket || client.socket.destroyed) return;
  try {
    const buf = Buffer.from(JSON.stringify(data), 'utf8');
    client.socket.write(encodeWsFrame(0x1, buf));
  } catch (_) {}
}

function attachWsClient(socket, onMessage, onClose) {
  const client = {
    id: crypto.randomBytes(4).toString('hex'),
    socket,
    buffer: Buffer.alloc(0),
    closed: false,
    roomCode: null
  };

  socket.setNoDelay(true);

  socket.on('data', (chunk) => {
    client.buffer = Buffer.concat([client.buffer, chunk]);
    while (client.buffer.length >= 2) {
      const b0 = client.buffer[0];
      const b1 = client.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (client.buffer.length < 4) return;
        payloadLen = client.buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (client.buffer.length < 10) return;
        const bigLen = client.buffer.readBigUInt64BE(2);
        if (bigLen > 1048576n) {
          socket.destroy();
          return;
        }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      const totalLen = offset + maskLen + payloadLen;
      if (client.buffer.length < totalLen) return;

      let payload = client.buffer.subarray(offset + maskLen, totalLen);
      if (masked) {
        const mask = client.buffer.subarray(offset, offset + 4);
        const unmasked = Buffer.allocUnsafe(payloadLen);
        for (let i = 0; i < payloadLen; i++) {
          unmasked[i] = payload[i] ^ mask[i % 4];
        }
        payload = unmasked;
      }

      client.buffer = client.buffer.subarray(totalLen);

      if (opcode === 0x8) {
        client.closed = true;
        socket.end(encodeWsFrame(0x8, Buffer.alloc(0)));
        onClose(client);
        return;
      }
      if (opcode === 0x9) {
        socket.write(encodeWsFrame(0xA, payload));
        continue;
      }
      if (opcode === 0x1) {
        try {
          const msg = JSON.parse(payload.toString('utf8'));
          onMessage(client, msg);
        } catch (_) {}
      }
    }
  });

  const handleDone = () => {
    if (client.closed) return;
    client.closed = true;
    onClose(client);
  };

  socket.on('close', handleDone);
  socket.on('error', handleDone);
  return client;
}

// ==================== MULTIPLAYER ARENA & ROOMS ====================
const rooms = new Map();
const clients = new Map();

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (min, max) => min + Math.random() * (max - min);
const distSq = (ax, ay, bx, by) => {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

function getSpawnPoint(index, total) {
  const ang = (Math.PI * 2 * index) / Math.max(1, total) + rand(-0.25, 0.25);
  const r = rand(380, 680);
  return { x: Math.cos(ang) * r, y: Math.sin(ang) * r };
}

function createAsteroid(id) {
  const a = rand(0, Math.PI * 2);
  const d = rand(180, ARENA_RADIUS - 140);
  const driftA = rand(0, Math.PI * 2);
  const driftS = rand(18, 46);
  const r = rand(24, 38);
  return {
    id,
    x: Math.cos(a) * d,
    y: Math.sin(a) * d,
    vx: Math.cos(driftA) * driftS,
    vy: Math.sin(driftA) * driftS,
    radius: r,
    hp: 3,
    isMagma: Math.random() < 0.35
  };
}

function createPowerup(id) {
  const types = ['shield', 'overdrive', 'repair'];
  const a = rand(0, Math.PI * 2);
  const d = rand(120, ARENA_RADIUS - 220);
  return {
    id,
    x: Math.cos(a) * d,
    y: Math.sin(a) * d,
    type: types[Math.floor(Math.random() * types.length)],
    radius: 16
  };
}

function createPlayerState(client, name, upgrades, slotIdx) {
  const weaponsLv = clamp(Number(upgrades?.weapons) || 0, 0, 5);
  const thrustersLv = clamp(Number(upgrades?.thrusters) || 0, 0, 5);
  const hullLv = clamp(Number(upgrades?.hull) || 0, 0, 5);
  const maxHp = 5 + Math.floor(hullLv / 2);

  return {
    id: client.id,
    name: String(name || 'PILOT').trim().slice(0, 14) || 'PILOT',
    color: PLAYER_COLORS[slotIdx % PLAYER_COLORS.length],
    weaponsLv,
    thrustersLv,
    hullLv,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: 16,
    hp: maxHp,
    maxHp,
    shield: hullLv >= 3,
    kills: 0,
    deaths: 0,
    score: 0,
    respawnTimer: 0,
    invulnTimer: 1.8,
    dashCooldown: 0,
    dashTimer: 0,
    dashDirX: 1,
    dashDirY: 0,
    fireTimer: 0,
    empCooldown: 0,
    missilesCooldown: 0,
    overdriveTimer: 0,
    input: { ix: 0, iy: 0, aimAngle: null, dash: false, emp: false, missiles: false }
  };
}

function broadcastRoomLobby(room) {
  const playersList = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    isHost: p.id === room.hostId,
    tier:
      p.weaponsLv + p.thrustersLv + p.hullLv >= 10
        ? 'MK-IV'
        : p.weaponsLv + p.thrustersLv + p.hullLv >= 6
        ? 'MK-III'
        : p.weaponsLv + p.thrustersLv + p.hullLv >= 2
        ? 'MK-II'
        : 'MK-I'
  }));
  const payload = {
    type: 'room_update',
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    winKills: WIN_KILLS,
    players: playersList
  };
  for (const cid of room.players.keys()) {
    sendWsJson(clients.get(cid), payload);
  }
}

function startRoomMatch(room) {
  room.status = 'playing';
  room.timeLeft = MATCH_SECONDS;
  room.nextEntityId = 1;
  room.shots = [];
  room.missiles = [];
  room.asteroids = [];
  room.powerups = [];
  room.events = [];
  room.powerupSpawnTimer = 4;

  const pArr = Array.from(room.players.values());
  pArr.forEach((p, idx) => {
    const sp = getSpawnPoint(idx, pArr.length);
    p.x = sp.x;
    p.y = sp.y;
    p.vx = 0;
    p.vy = 0;
    p.hp = p.maxHp;
    p.shield = p.hullLv >= 3;
    p.kills = 0;
    p.deaths = 0;
    p.score = 0;
    p.respawnTimer = 0;
    p.invulnTimer = 2.0;
    p.dashCooldown = 0;
    p.dashTimer = 0;
    p.empCooldown = 0;
    p.missilesCooldown = 0;
    p.overdriveTimer = 0;
  });

  for (let i = 0; i < 10; i++) {
    room.asteroids.push(createAsteroid(room.nextEntityId++));
  }
  for (let i = 0; i < 3; i++) {
    room.powerups.push(createPowerup(room.nextEntityId++));
  }

  for (const cid of room.players.keys()) {
    sendWsJson(clients.get(cid), {
      type: 'match_start',
      code: room.code,
      arenaRadius: ARENA_RADIUS,
      winKills: WIN_KILLS
    });
  }
}

function endRoomMatch(room, winner) {
  room.status = 'ended';
  const standings = Array.from(room.players.values())
    .map((p) => ({ id: p.id, name: p.name, color: p.color, kills: p.kills, deaths: p.deaths, score: p.score }))
    .sort((a, b) => b.kills - a.kills || b.score - a.score);

  const payload = {
    type: 'match_over',
    winnerId: winner ? winner.id : standings[0]?.id || null,
    winnerName: winner ? winner.name : standings[0]?.name || 'PILOT',
    standings
  };
  for (const cid of room.players.keys()) {
    sendWsJson(clients.get(cid), payload);
  }
}

function damagePvpPlayer(room, victim, attacker, dmg, viaDash = false) {
  if (victim.respawnTimer > 0 || victim.invulnTimer > 0 || victim.dashTimer > 0 || victim.overdriveTimer > 0) return;

  if (victim.shield) {
    victim.shield = false;
    victim.invulnTimer = 0.65;
    room.events.push({ kind: 'shield_break', x: victim.x, y: victim.y, targetId: victim.id });
    return;
  }

  victim.hp -= dmg;
  room.events.push({ kind: 'hit', x: victim.x, y: victim.y, targetId: victim.id, viaDash });

  if (victim.hp <= 0) {
    victim.deaths += 1;
    victim.respawnTimer = 2.4;
    if (attacker && attacker.id !== victim.id) {
      attacker.kills += 1;
      attacker.score += 150;
      room.events.push({
        kind: 'kill',
        x: victim.x,
        y: victim.y,
        killerId: attacker.id,
        killerName: attacker.name,
        victimId: victim.id,
        victimName: victim.name,
        viaDash
      });
      if (attacker.kills >= WIN_KILLS) {
        endRoomMatch(room, attacker);
      }
    } else {
      room.events.push({
        kind: 'kill',
        x: victim.x,
        y: victim.y,
        killerId: null,
        killerName: 'SPACE',
        victimId: victim.id,
        victimName: victim.name,
        viaDash: false
      });
    }
  }
}

function stepRoom(room, dt) {
  if (room.status !== 'playing') return;

  room.timeLeft -= dt;
  if (room.timeLeft <= 0) {
    endRoomMatch(room, null);
    return;
  }

  const players = Array.from(room.players.values());

  // Respawn & Player Movement / Combat
  for (const p of players) {
    if (p.respawnTimer > 0) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        const sp = getSpawnPoint(Math.floor(Math.random() * 6), 6);
        p.x = sp.x;
        p.y = sp.y;
        p.vx = 0;
        p.vy = 0;
        p.hp = p.maxHp;
        p.invulnTimer = 2.0;
        p.shield = p.hullLv >= 3;
      }
      continue;
    }

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.empCooldown > 0) p.empCooldown = Math.max(0, p.empCooldown - dt);
    if (p.missilesCooldown > 0) p.missilesCooldown = Math.max(0, p.missilesCooldown - dt);
    if (p.overdriveTimer > 0) p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);

    // Handle Dash trigger
    if (p.input.dash) {
      p.input.dash = false;
      if (p.dashCooldown <= 0 && p.dashTimer <= 0) {
        let dx = p.input.ix;
        let dy = p.input.iy;
        if (Math.hypot(dx, dy) < 0.1) {
          dx = Math.cos(p.angle);
          dy = Math.sin(p.angle);
        } else {
          const l = Math.hypot(dx, dy);
          dx /= l;
          dy /= l;
        }
        p.dashDirX = dx;
        p.dashDirY = dy;
        p.dashTimer = 0.23;
        p.dashCooldown = Math.max(0.75, 1.35 - p.thrustersLv * 0.08);
        p.angle = Math.atan2(dy, dx);
        room.events.push({ kind: 'dash', id: p.id, x: p.x, y: p.y });
      }
    }

    // Handle EMP Gadget
    if (p.input.emp) {
      p.input.emp = false;
      if (p.empCooldown <= 0) {
        p.empCooldown = 10;
        const empR = 260;
        room.events.push({ kind: 'emp', id: p.id, x: p.x, y: p.y, radius: empR });
        for (let i = room.shots.length - 1; i >= 0; i--) {
          if (room.shots[i].ownerId !== p.id && distSq(p.x, p.y, room.shots[i].x, room.shots[i].y) <= empR * empR) {
            room.shots.splice(i, 1);
          }
        }
        for (const other of players) {
          if (other.id !== p.id && other.respawnTimer <= 0 && distSq(p.x, p.y, other.x, other.y) <= empR * empR) {
            const ang = Math.atan2(other.y - p.y, other.x - p.x);
            other.vx += Math.cos(ang) * 420;
            other.vy += Math.sin(ang) * 420;
            damagePvpPlayer(room, other, p, 2, false);
            if (room.status !== 'playing') return;
          }
        }
      }
    }

    // Handle Seeker Missiles Gadget (Launches straight from front nose of ship!)
    if (p.input.missiles) {
      p.input.missiles = false;
      if (p.missilesCooldown <= 0) {
        p.missilesCooldown = 10;
        const count = 4;
        const cosA = Math.cos(p.angle);
        const sinA = Math.sin(p.angle);
        const perpX = -sinA;
        const perpY = cosA;
        for (let k = 0; k < count; k++) {
          const lane = (k - (count - 1) / 2) * 8;
          const a = p.angle + (k - (count - 1) / 2) * 0.045;
          room.missiles.push({
            id: room.nextEntityId++,
            ownerId: p.id,
            x: p.x + cosA * 22 + perpX * lane,
            y: p.y + sinA * 22 + perpY * lane,
            angle: a,
            speed: 560,
            life: 2.6
          });
        }
        room.events.push({ kind: 'missiles', id: p.id, x: p.x, y: p.y });
      }
    }

    // Movement
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDirX * 980;
      p.vy = p.dashDirY * 980;
    } else {
      let ix = clamp(Number(p.input.ix) || 0, -1, 1);
      let iy = clamp(Number(p.input.iy) || 0, -1, 1);
      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }
      const maxSpd = (360 + p.thrustersLv * 20) * (p.overdriveTimer > 0 ? 1.25 : 1);
      const lerp = Math.min(1, dt * 12);
      p.vx += (ix * maxSpd - p.vx) * lerp;
      p.vy += (iy * maxSpd - p.vy) * lerp;
      if (Math.hypot(p.vx, p.vy) > 25) {
        p.angle = Math.atan2(p.vy, p.vx);
      } else if (typeof p.input.aimAngle === 'number') {
        p.angle = p.input.aimAngle;
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Keep inside Circular Space Arena
    const rDist = Math.hypot(p.x, p.y);
    if (rDist > ARENA_RADIUS - p.radius) {
      const ang = Math.atan2(p.y, p.x);
      p.x = Math.cos(ang) * (ARENA_RADIUS - p.radius);
      p.y = Math.sin(ang) * (ARENA_RADIUS - p.radius);
    }

    // Auto-lock Plasma Cannons at nearest rival within 580px
    p.fireTimer -= dt;
    if (p.fireTimer <= 0) {
      p.fireTimer = Math.max(0.18, 0.3 - p.weaponsLv * 0.02);
      let target = null;
      let bestD2 = 580 * 580;
      for (const other of players) {
        if (other.id === p.id || other.respawnTimer > 0) continue;
        const d2 = distSq(p.x, p.y, other.x, other.y);
        if (d2 < bestD2) {
          bestD2 = d2;
          target = other;
        }
      }
      if (target) {
        const aim = Math.atan2(target.y - p.y, target.x - p.x);
        const barrels = 1 + Math.min(2, Math.floor(p.weaponsLv / 2));
        for (let b = 0; b < barrels; b++) {
          const off = (b - (barrels - 1) / 2) * 0.13;
          const a = aim + off;
          room.shots.push({
            id: room.nextEntityId++,
            ownerId: p.id,
            color: p.color,
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 740,
            vy: Math.sin(a) * 740,
            life: 0.95
          });
        }
      }
    }

    // Dash / Overdrive collision against rival players
    if (p.dashTimer > 0 || p.overdriveTimer > 0) {
      for (const other of players) {
        if (other.id === p.id || other.respawnTimer > 0) continue;
        if (distSq(p.x, p.y, other.x, other.y) <= (p.radius + other.radius + 10) ** 2) {
          const ang = Math.atan2(other.y - p.y, other.x - p.x);
          other.vx += Math.cos(ang) * 440;
          other.vy += Math.sin(ang) * 440;
          damagePvpPlayer(room, other, p, 2, true);
          if (room.status !== 'playing') return;
        }
      }
    }
  }

  // Update Shots
  for (let i = room.shots.length - 1; i >= 0; i--) {
    const s = room.shots[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life <= 0 || Math.hypot(s.x, s.y) > ARENA_RADIUS + 40) {
      room.shots.splice(i, 1);
      continue;
    }
    let hit = false;
    for (const p of players) {
      if (p.id === s.ownerId || p.respawnTimer > 0) continue;
      if (distSq(s.x, s.y, p.x, p.y) <= (p.radius + 6) ** 2) {
        const owner = room.players.get(s.ownerId);
        damagePvpPlayer(room, p, owner, 1, false);
        if (room.status !== 'playing') return;
        hit = true;
        break;
      }
    }
    if (!hit) {
      for (let j = room.asteroids.length - 1; j >= 0; j--) {
        const a = room.asteroids[j];
        if (distSq(s.x, s.y, a.x, a.y) <= (a.radius + 5) ** 2) {
          a.hp -= 1;
          if (a.hp <= 0) {
            room.events.push({ kind: 'asteroid_break', x: a.x, y: a.y });
            room.asteroids.splice(j, 1);
            room.asteroids.push(createAsteroid(room.nextEntityId++));
          }
          hit = true;
          break;
        }
      }
    }
    if (hit) room.shots.splice(i, 1);
  }

  // Update Homing Missiles
  for (let i = room.missiles.length - 1; i >= 0; i--) {
    const m = room.missiles[i];
    m.life -= dt;
    if (m.life <= 0) {
      room.missiles.splice(i, 1);
      continue;
    }
    let target = null;
    let bestD2 = 850 * 850;
    for (const p of players) {
      if (p.id === m.ownerId || p.respawnTimer > 0) continue;
      const desired = Math.atan2(p.y - m.y, p.x - m.x);
      let diff = desired - m.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.cos(diff) < 0.2) continue; // Only home forward, never backwards
      const d2 = distSq(m.x, m.y, p.x, p.y);
      if (d2 < bestD2) {
        bestD2 = d2;
        target = p;
      }
    }
    if (target) {
      const desired = Math.atan2(target.y - m.y, target.x - m.x);
      let diff = desired - m.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      m.angle += clamp(diff, -5.2 * dt, 5.2 * dt);
    }
    m.x += Math.cos(m.angle) * m.speed * dt;
    m.y += Math.sin(m.angle) * m.speed * dt;

    for (const p of players) {
      if (p.id === m.ownerId || p.respawnTimer > 0) continue;
      if (distSq(m.x, m.y, p.x, p.y) <= (p.radius + 14) ** 2) {
        const owner = room.players.get(m.ownerId);
        damagePvpPlayer(room, p, owner, 2, false);
        room.missiles.splice(i, 1);
        if (room.status !== 'playing') return;
        break;
      }
    }
  }

  // Update Asteroids
  for (const a of room.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (Math.hypot(a.x, a.y) > ARENA_RADIUS - a.radius) {
      const nx = a.x / Math.hypot(a.x, a.y);
      const ny = a.y / Math.hypot(a.x, a.y);
      a.vx -= 2 * (a.vx * nx + a.vy * ny) * nx;
      a.vy -= 2 * (a.vx * nx + a.vy * ny) * ny;
    }
  }

  // Powerups respawn & pickup
  room.powerupSpawnTimer -= dt;
  if (room.powerupSpawnTimer <= 0) {
    if (room.powerups.length < 4) {
      room.powerups.push(createPowerup(room.nextEntityId++));
    }
    room.powerupSpawnTimer = 6.5;
  }

  for (let i = room.powerups.length - 1; i >= 0; i--) {
    const pu = room.powerups[i];
    for (const p of players) {
      if (p.respawnTimer > 0) continue;
      if (distSq(p.x, p.y, pu.x, pu.y) <= (p.radius + pu.radius + 6) ** 2) {
        if (pu.type === 'shield') p.shield = true;
        else if (pu.type === 'overdrive') p.overdriveTimer = 6;
        else if (pu.type === 'repair') p.hp = Math.min(p.maxHp, p.hp + 2);
        room.events.push({ kind: 'powerup', id: p.id, x: pu.x, y: pu.y, ptype: pu.type });
        room.powerups.splice(i, 1);
        break;
      }
    }
  }

  // Broadcast world snapshot
  const snapshot = {
    type: 'state',
    t: Math.ceil(room.timeLeft),
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      x: Math.round(p.x),
      y: Math.round(p.y),
      vx: Math.round(p.vx),
      vy: Math.round(p.vy),
      angle: Number(p.angle.toFixed(3)),
      hp: p.hp,
      maxHp: p.maxHp,
      shield: p.shield,
      kills: p.kills,
      deaths: p.deaths,
      score: p.score,
      respawn: Number(p.respawnTimer.toFixed(1)),
      invuln: p.invulnTimer > 0,
      dashing: p.dashTimer > 0,
      overdrive: p.overdriveTimer > 0,
      dashCd: Number(p.dashCooldown.toFixed(1)),
      empCd: Number(p.empCooldown.toFixed(1)),
      missilesCd: Number(p.missilesCooldown.toFixed(1)),
      wLv: p.weaponsLv,
      tLv: p.thrustersLv,
      hLv: p.hullLv
    })),
    shots: room.shots.map((s) => ({ x: Math.round(s.x), y: Math.round(s.y), vx: Math.round(s.vx), vy: Math.round(s.vy), c: s.color })),
    missiles: room.missiles.map((m) => ({ x: Math.round(m.x), y: Math.round(m.y), a: Number(m.angle.toFixed(2)) })),
    asteroids: room.asteroids.map((a) => ({ id: a.id, x: Math.round(a.x), y: Math.round(a.y), r: Math.round(a.radius), m: a.isMagma ? 1 : 0 })),
    powerups: room.powerups.map((pu) => ({ id: pu.id, x: Math.round(pu.x), y: Math.round(pu.y), t: pu.type })),
    events: room.events
  };
  room.events = [];

  for (const cid of room.players.keys()) {
    sendWsJson(clients.get(cid), snapshot);
  }
}

setInterval(() => {
  const dt = 1 / TICK_HZ;
  for (const room of rooms.values()) {
    stepRoom(room, dt);
  }
}, 1000 / TICK_HZ);

function leaveCurrentRoom(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  if (!room) return;
  room.players.delete(client.id);
  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === client.id) {
    room.hostId = room.players.keys().next().value;
  }
  broadcastRoomLobby(room);
}

function handleWsMessage(client, msg) {
  if (!msg || typeof msg.type !== 'string') return;

  if (msg.type === 'create_room') {
    leaveCurrentRoom(client);
    const code = generateRoomCode();
    const room = {
      code,
      hostId: client.id,
      status: 'lobby',
      players: new Map(),
      shots: [],
      missiles: [],
      asteroids: [],
      powerups: [],
      events: [],
      timeLeft: MATCH_SECONDS,
      nextEntityId: 1
    };
    const pState = createPlayerState(client, msg.name, msg.upgrades, 0);
    room.players.set(client.id, pState);
    rooms.set(code, room);
    client.roomCode = code;
    sendWsJson(client, { type: 'joined', clientId: client.id, code });
    broadcastRoomLobby(room);
  } else if (msg.type === 'join_room' || msg.type === 'quick_match') {
    leaveCurrentRoom(client);
    let room = null;
    if (msg.type === 'quick_match') {
      for (const r of rooms.values()) {
        if (r.status === 'lobby' && r.players.size < 6) {
          room = r;
          break;
        }
      }
      if (!room) {
        return handleWsMessage(client, { type: 'create_room', name: msg.name, upgrades: msg.upgrades });
      }
    } else {
      const code = String(msg.code || '').trim().toUpperCase();
      room = rooms.get(code);
      if (!room) {
        sendWsJson(client, { type: 'error_msg', message: `Room "${code}" not found!` });
        return;
      }
      if (room.players.size >= 6) {
        sendWsJson(client, { type: 'error_msg', message: 'Room is full (max 6 pilots)!' });
        return;
      }
      if (room.status === 'playing') {
        sendWsJson(client, { type: 'error_msg', message: 'Match already in progress! Wait or create a new room.' });
        return;
      }
    }

    const pState = createPlayerState(client, msg.name, msg.upgrades, room.players.size);
    room.players.set(client.id, pState);
    client.roomCode = room.code;
    sendWsJson(client, { type: 'joined', clientId: client.id, code: room.code });
    broadcastRoomLobby(room);
  } else if (msg.type === 'start_match') {
    const room = rooms.get(client.roomCode);
    if (!room || room.hostId !== client.id) return;
    if (room.players.size < 2) {
      sendWsJson(client, { type: 'error_msg', message: 'Need at least 2 players on different devices/tabs to start!' });
      return;
    }
    startRoomMatch(room);
  } else if (msg.type === 'rematch') {
    const room = rooms.get(client.roomCode);
    if (!room) return;
    if (room.hostId === client.id && room.players.size >= 2) {
      startRoomMatch(room);
    } else {
      room.status = 'lobby';
      broadcastRoomLobby(room);
    }
  } else if (msg.type === 'leave_room') {
    leaveCurrentRoom(client);
  } else if (msg.type === 'input') {
    const room = rooms.get(client.roomCode);
    if (!room || room.status !== 'playing') return;
    const p = room.players.get(client.id);
    if (!p) return;
    p.input.ix = clamp(Number(msg.ix) || 0, -1, 1);
    p.input.iy = clamp(Number(msg.iy) || 0, -1, 1);
    if (typeof msg.aimAngle === 'number') p.input.aimAngle = msg.aimAngle;
    if (msg.dash) p.input.dash = true;
    if (msg.emp) p.input.emp = true;
    if (msg.missiles) p.input.missiles = true;
  }
}

// ==================== HTTP SERVER + UPGRADE ====================
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, clients: clients.size }));
    return;
  }

  if (urlPath === '/api/network-info') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ port: PORT, lanUrls: getLanUrls() }));
    return;
  }

  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT_DIR, rel);
  if (!filePath.startsWith(path.resolve(ROOT_DIR))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${accept}`,
      '',
      ''
    ].join('\r\n')
  );

  const client = attachWsClient(
    socket,
    (cl, msg) => handleWsMessage(cl, msg),
    (cl) => {
      leaveCurrentRoom(cl);
      clients.delete(cl.id);
    }
  );
  clients.set(client.id, client);
});

server.listen(PORT, HOST, () => {
  console.log(`NEON DRIFT Multiplayer Server running on http://127.0.0.1:${PORT}`);
  for (const u of getLanUrls()) {
    console.log(`LAN Play URL (open on phone / 2nd device): ${u}`);
  }
});
