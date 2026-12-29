/**
 * NEON DRIFT: OVERDRIVE — Real-Time Cross-Device Multiplayer PvP Client
 */
(function (global) {
  'use strict';

  class MultiplayerClient {
    constructor() {
      this.bridge = null;
      this.ws = null;
      this.connected = false;
      this.clientId = null;
      this.roomCode = null;
      this.hostId = null;
      this.arenaRadius = 1120;
      this.winKills = 7;

      this.snapshot = null;
      this.interpPlayers = new Map();
      this.asteroidMeshes = new Map();
      this.particles = [];
      this.shockwaves = [];
      this.popups = [];
      this.pvpKillsThisMatch = 0;

      this.inputSendTimer = 0;
      this.pendingDash = false;
      this.pendingEmp = false;
      this.pendingMissiles = false;
      this.lastTimeLeft = 120;

      this._initDom();
    }

    _initDom() {
      this.mpScreen = document.getElementById('mp-screen');
      this.mpGameOver = document.getElementById('mp-gameover-screen');
      this.connStatus = document.getElementById('mp-conn-status');
      this.nameInput = document.getElementById('mp-name-input');
      this.lanBox = document.getElementById('mp-lan-box');
      this.lanUrl = document.getElementById('mp-lan-url');
      this.errorMsg = document.getElementById('mp-error-msg');
      this.entryView = document.getElementById('mp-entry-view');
      this.roomView = document.getElementById('mp-room-view');
      this.roomCodeEl = document.getElementById('mp-room-code');
      this.playerListEl = document.getElementById('mp-player-list');
      this.waitHint = document.getElementById('mp-wait-hint');
      this.codeInput = document.getElementById('mp-code-input');

      this.btnStart = document.getElementById('btn-mp-start');
      this.pvpBoard = document.getElementById('pvp-board');
      this.respawnBanner = document.getElementById('pvp-respawn-banner');
      this.respawnSub = document.getElementById('pvp-respawn-sub');

      this.winBadge = document.getElementById('mp-win-badge');
      this.winnerTitle = document.getElementById('mp-winner-title');
      this.rewardSub = document.getElementById('mp-reward-sub');
      this.standingsList = document.getElementById('mp-standings-list');

      const savedName = localStorage.getItem('neon_drift_callsign') || `PILOT-${Math.floor(100 + Math.random() * 899)}`;
      this.nameInput.value = savedName;
      this.nameInput.addEventListener('change', () => {
        localStorage.setItem('neon_drift_callsign', this.getCallsign());
      });

      document.getElementById('btn-mp-copy-url').onclick = () => {
        const txt = this.lanUrl.textContent;
        if (navigator.clipboard && txt) {
          navigator.clipboard.writeText(txt).catch(() => {});
          document.getElementById('btn-mp-copy-url').textContent = 'COPIED!';
          setTimeout(() => {
            document.getElementById('btn-mp-copy-url').textContent = 'COPY';
          }, 1500);
        }
      };

      document.getElementById('btn-mp-quick').onclick = () => this._sendRoomAction('quick_match');
      document.getElementById('btn-mp-create').onclick = () => this._sendRoomAction('create_room');
      document.getElementById('btn-mp-join').onclick = () => {
        const code = (this.codeInput.value || '').trim().toUpperCase();
        if (code.length < 3) {
          this._showError('Enter a 4-character Room Code first!');
          return;
        }
        this._sendRoomAction('join_room', code);
      };
      this.btnStart.onclick = () => {
        if (this.ws && this.connected) {
          this._hideError();
          this._wsSend({ type: 'start_match' });
        }
      };
      document.getElementById('btn-mp-leave').onclick = () => {
        this._wsSend({ type: 'leave_room' });
        this.roomCode = null;
        this._showEntryView();
      };
      document.getElementById('btn-mp-back').onclick = () => {
        this.disconnectAndExit();
      };
      document.getElementById('btn-mp-rematch').onclick = () => {
        this.mpGameOver.classList.remove('active');
        this.mpScreen.classList.add('active');
        this._wsSend({ type: 'rematch' });
      };
      document.getElementById('btn-mp-exit-lobby').onclick = () => {
        this.mpGameOver.classList.remove('active');
        this.mpScreen.classList.add('active');
        this._wsSend({ type: 'leave_room' });
        this.roomCode = null;
        this._showEntryView();
      };
    }

    setBridge(bridge) {
      this.bridge = bridge;
    }

    getCallsign() {
      return (this.nameInput.value || 'PILOT').trim().toUpperCase().slice(0, 14) || 'PILOT';
    }

    _showError(msg) {
      this.errorMsg.textContent = msg;
      this.errorMsg.classList.remove('hidden');
    }

    _hideError() {
      this.errorMsg.classList.add('hidden');
    }

    _showEntryView() {
      this.entryView.classList.remove('hidden');
      this.roomView.classList.add('hidden');
    }

    _showRoomView() {
      this.entryView.classList.add('hidden');
      this.roomView.classList.remove('hidden');
    }

    openLobby() {
      this._hideError();
      this._showEntryView();
      this.bridge.showOverlay(this.mpScreen);
      this._fetchNetworkInfo();
      this.connect();
    }

    async _fetchNetworkInfo() {
      if (location.protocol === 'file:') {
        this.lanBox.classList.add('hidden');
        return;
      }
      try {
        const res = await fetch('/api/network-info');
        if (!res.ok) return;
        const data = await res.json();
        const url = (data.lanUrls && data.lanUrls[0]) || location.origin;
        this.lanUrl.textContent = url;
        this.lanBox.classList.remove('hidden');
      } catch (_) {}
    }

    connect() {
      if (location.protocol === 'file:') {
        this.connStatus.textContent = 'SERVER REQUIRED (RUN: node server.js)';
        this._showError('Open the game via http://localhost:4173 (run "node server.js") to play Multiplayer across devices!');
        return;
      }
      if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
        return;
      }

      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${location.host}`;
      this.connStatus.textContent = 'CONNECTING TO ARENA SERVER...';

      try {
        this.ws = new WebSocket(wsUrl);
      } catch (_) {
        this.connStatus.textContent = 'OFFLINE';
        this._showError('Could not connect to multiplayer server. Start "node server.js".');
        return;
      }

      this.ws.onopen = () => {
        this.connected = true;
        this.connStatus.textContent = 'ONLINE • READY FOR PVP';
        this._hideError();
      };

      this.ws.onclose = () => {
        this.connected = false;
        this.connStatus.textContent = 'DISCONNECTED';
        if (this.bridge && this.bridge.getState() === 'pvp') {
          this.disconnectAndExit();
          this._showError('Disconnected from PvP Server.');
        }
      };

      this.ws.onerror = () => {
        this.connected = false;
        this.connStatus.textContent = 'SERVER NOT RUNNING';
        this._showError('Multiplayer server unreachable. Start "node server.js" and refresh.');
      };

      this.ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          this._handleServerMsg(msg);
        } catch (_) {}
      };
    }

    _wsSend(obj) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(obj));
      }
    }

    _sendRoomAction(type, code = '') {
      if (!this.connected) {
        this._showError('Waiting for server connection...');
        this.connect();
        return;
      }
      this._hideError();
      localStorage.setItem('neon_drift_callsign', this.getCallsign());
      this._wsSend({
        type,
        code,
        name: this.getCallsign(),
        upgrades: this.bridge.getUpgrades()
      });
    }

    _handleServerMsg(msg) {
      if (msg.type === 'error_msg') {
        this._showError(msg.message);
      } else if (msg.type === 'joined') {
        this.clientId = msg.clientId;
        this.roomCode = msg.code;
        this.roomCodeEl.textContent = msg.code;
        this._showRoomView();
      } else if (msg.type === 'room_update') {
        this.hostId = msg.hostId;
        this.winKills = msg.winKills || 7;
        this._renderLobbyPlayers(msg.players || []);
        this.bridge.setState('mp_lobby');
        this.bridge.showOverlay(this.mpScreen);
        this.pvpBoard.classList.add('hidden');
        this.respawnBanner.classList.add('hidden');
      } else if (msg.type === 'match_start') {
        this.arenaRadius = msg.arenaRadius || 1120;
        this.winKills = msg.winKills || 7;
        this.snapshot = null;
        this.interpPlayers.clear();
        this.asteroidMeshes.clear();
        this.particles = [];
        this.shockwaves = [];
        this.popups = [];
        this.pvpKillsThisMatch = 0;
        this.bridge.enterPvpMode();
        this.pvpBoard.classList.remove('hidden');
        this.respawnBanner.classList.add('hidden');
      } else if (msg.type === 'state') {
        this.snapshot = msg;
        this.lastTimeLeft = msg.t;
        this._processSnapshotEvents(msg.events || []);
      } else if (msg.type === 'match_over') {
        this._handleMatchOver(msg);
      }
    }

    _renderLobbyPlayers(players) {
      this.playerListEl.innerHTML = '';
      for (const p of players) {
        const row = document.createElement('div');
        row.className = 'mp-player-row';

        const left = document.createElement('div');
        left.className = 'mp-player-left';
        const dot = document.createElement('span');
        dot.className = 'mp-color-dot';
        dot.style.background = p.color;
        dot.style.boxShadow = `0 0 8px ${p.color}`;
        const nm = document.createElement('span');
        nm.textContent = p.name + (p.id === this.clientId ? ' (YOU)' : '');
        left.appendChild(dot);
        left.appendChild(nm);

        const right = document.createElement('span');
        right.style.fontSize = '11px';
        right.style.color = p.isHost ? '#ffd166' : '#9aa7c7';
        right.textContent = `${p.tier}${p.isHost ? ' • HOST' : ''}`;

        row.appendChild(left);
        row.appendChild(right);
        this.playerListEl.appendChild(row);
      }

      const amHost = this.clientId === this.hostId;
      this.btnStart.classList.toggle('hidden', !amHost);
      this.btnStart.disabled = players.length < 2;
      if (players.length < 2) {
        this.waitHint.textContent = `Share code "${this.roomCode}" on another phone/PC. Need 2+ players.`;
      } else if (amHost) {
        this.waitHint.textContent = 'All pilots ready! Click START FIGHT when ready.';
      } else {
        this.waitHint.textContent = 'Waiting for Host to start the match...';
      }
    }

    _spawnLocalParticles(x, y, color, count = 14, speed = 240) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.35 + Math.random() * 0.65);
        this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45, maxLife: 0.45, size: 2 + Math.random() * 3, color });
      }
    }

    _spawnShockwave(x, y, color, maxRadius = 150) {
      this.shockwaves.push({ x, y, radius: 10, maxRadius, color, life: 0.35, maxLife: 0.35 });
    }

    _addPopup(x, y, text, color = '#00f5d4', size = 16) {
      this.popups.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
    }

    _processSnapshotEvents(events) {
      for (const ev of events) {
        if (ev.kind === 'dash') {
          this._spawnLocalParticles(ev.x, ev.y, '#00f5d4', 10, 220);
          if (ev.id === this.clientId) global.SoundFX.playDash();
        } else if (ev.kind === 'emp') {
          this._spawnShockwave(ev.x, ev.y, '#00f5d4', ev.radius || 260);
          global.SoundFX.playExplosion();
        } else if (ev.kind === 'missiles') {
          if (ev.id === this.clientId) global.SoundFX.playMissile();
        } else if (ev.kind === 'shield_break') {
          this._spawnShockwave(ev.x, ev.y, '#00f5d4', 110);
          this._addPopup(ev.x, ev.y - 20, 'SHIELD BROKEN!', '#00f5d4', 15);
          global.SoundFX.playShieldBreak();
        } else if (ev.kind === 'hit') {
          this._spawnLocalParticles(ev.x, ev.y, ev.viaDash ? '#ff2e93' : '#ffd166', 10, 210);
          if (ev.targetId === this.clientId) {
            this.bridge.triggerShake(8, 0.18);
            global.SoundFX.playShieldBreak();
          }
        } else if (ev.kind === 'asteroid_break') {
          this._spawnLocalParticles(ev.x, ev.y, '#7f9cf5', 14, 230);
          global.SoundFX.playSlice(2);
        } else if (ev.kind === 'powerup') {
          this._spawnLocalParticles(ev.x, ev.y, '#ffd166', 14, 220);
          if (ev.id === this.clientId) {
            global.SoundFX.playPowerup();
            this._addPopup(ev.x, ev.y - 22, `${String(ev.ptype).toUpperCase()}!`, '#ffd166', 17);
          }
        } else if (ev.kind === 'kill') {
          this._spawnShockwave(ev.x, ev.y, '#ff2e93', 180);
          this._spawnLocalParticles(ev.x, ev.y, '#ff2e93', 28, 320);
          global.SoundFX.playExplosion();

          if (ev.killerId === this.clientId) {
            this.pvpKillsThisMatch += 1;
            this.bridge.addMoney(15);
            this._addPopup(ev.x, ev.y - 22, `ELIMINATED ${ev.victimName}! +$15`, '#ffd166', 18);
            this.bridge.triggerMemeReaction(
              ev.viaDash
                ? { style: 'aura', sprite: 'moai', kicker: 'PVP AURA KILL', title: '+1000 AURA!', sub: `DASHED ${ev.victimName}`, sfx: 'playMemeAura', cash: 0 }
                : { style: 'shock', sprite: 'shock', kicker: 'PVP TAKEDOWN', title: 'VINE BOOM?!', sub: `BLASTED ${ev.victimName}`, sfx: 'playMemeVineBoom', cash: 0 }
            );
          } else if (ev.victimId === this.clientId) {
            this.bridge.triggerShake(14, 0.3);
            this.bridge.triggerMemeReaction({
              style: 'shock',
              sprite: 'nani',
              kicker: 'SHOT DOWN',
              title: 'EMOTIONAL DAMAGE!',
              sub: `BY ${ev.killerName}`,
              sfx: 'playMemeEmotional',
              cash: 0
            });
          }
        }
      }
    }

    _handleMatchOver(msg) {
      this.pvpBoard.classList.add('hidden');
      this.respawnBanner.classList.add('hidden');
      this.bridge.exitPvpToOverlay(this.mpGameOver);

      const won = msg.winnerId === this.clientId;
      const bonus = won ? 150 : 40;
      this.bridge.addMoney(bonus);

      this.winBadge.textContent = won ? '★ ARENA CHAMPION ★' : '★ MATCH COMPLETE ★';
      this.winnerTitle.textContent = won ? 'YOU WON THE DUEL!' : `${msg.winnerName} WINS!`;
      this.rewardSub.textContent = `+$${bonus} Match Reward added to your Hangar!`;

      if (won) {
        this.bridge.triggerMemeReaction({
          style: 'celebrate',
          sprite: 'celebrate',
          kicker: 'PVP VICTORY',
          title: "LET'S GOOOO!!",
          sub: 'SPACE ARENA CHAMPION',
          sfx: 'playMemeAirhorn',
          cash: 0
        });
      }

      this.standingsList.innerHTML = '';
      (msg.standings || []).forEach((s, idx) => {
        const row = document.createElement('div');
        row.className = 'mp-player-row';
        const left = document.createElement('div');
        left.className = 'mp-player-left';
        const dot = document.createElement('span');
        dot.className = 'mp-color-dot';
        dot.style.background = s.color;
        const label = document.createElement('span');
        label.textContent = `#${idx + 1} ${s.name}${s.id === this.clientId ? ' (YOU)' : ''}`;
        left.appendChild(dot);
        left.appendChild(label);

        const right = document.createElement('span');
        right.style.color = '#ffd166';
        right.textContent = `${s.kills} KILLS • ${s.deaths} DEATHS`;
        row.appendChild(left);
        row.appendChild(right);
        this.standingsList.appendChild(row);
      });
    }

    queueDash() {
      this.pendingDash = true;
    }

    queueEmp() {
      this.pendingEmp = true;
    }

    queueMissiles() {
      this.pendingMissiles = true;
    }

    disconnectAndExit() {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this._wsSend({ type: 'leave_room' });
      }
      this.roomCode = null;
      this.snapshot = null;
      this.pvpBoard.classList.add('hidden');
      this.respawnBanner.classList.add('hidden');
      this.mpScreen.classList.remove('active');
      this.mpGameOver.classList.remove('active');
      this.bridge.goToMainMenu();
    }

    update(dt, inputVec, aimAngle) {
      // Send inputs at 30Hz
      this.inputSendTimer -= dt;
      if (this.inputSendTimer <= 0 || this.pendingDash || this.pendingEmp || this.pendingMissiles) {
        this.inputSendTimer = 1 / 30;
        this._wsSend({
          type: 'input',
          ix: Number((inputVec.ix || 0).toFixed(3)),
          iy: Number((inputVec.iy || 0).toFixed(3)),
          aimAngle: typeof aimAngle === 'number' ? Number(aimAngle.toFixed(3)) : null,
          dash: this.pendingDash,
          emp: this.pendingEmp,
          missiles: this.pendingMissiles
        });
        this.pendingDash = false;
        this.pendingEmp = false;
        this.pendingMissiles = false;
      }

      // Smooth interpolation of snapshot players & asteroids
      if (this.snapshot && this.snapshot.players) {
        const seen = new Set();
        for (const sp of this.snapshot.players) {
          seen.add(sp.id);
          let ip = this.interpPlayers.get(sp.id);
          if (!ip) {
            ip = { ...sp, renderX: sp.x, renderY: sp.y, bank: 0 };
            this.interpPlayers.set(sp.id, ip);
          } else {
            const lerp = Math.min(1, dt * 16);
            ip.renderX += (sp.x - ip.renderX) * lerp;
            ip.renderY += (sp.y - ip.renderY) * lerp;
            Object.assign(ip, sp);
          }
          if (sp.id === this.clientId && sp.respawn <= 0) {
            this.bridge.setCameraTarget(ip.renderX + sp.vx * 0.16, ip.renderY + sp.vy * 0.16, dt);
          }
        }
        for (const id of this.interpPlayers.keys()) {
          if (!seen.has(id)) this.interpPlayers.delete(id);
        }

        // Update asteroid 3D meshes
        for (const a of this.snapshot.asteroids || []) {
          let m = this.asteroidMeshes.get(a.id);
          if (!m) {
            m = {
              mesh: this.bridge.createRockMesh3D(),
              rx: Math.random() * 6,
              ry: Math.random() * 6,
              rz: Math.random() * 6
            };
            this.asteroidMeshes.set(a.id, m);
          }
          m.rx += dt * 1.1;
          m.ry += dt * 1.3;
          m.rz += dt * 0.8;
        }
      }

      // Local particles / shockwaves / popups
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 34 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }

      this._syncHud();
    }

    _syncHud() {
      if (!this.snapshot) return;
      const players = this.snapshot.players || [];
      const me = players.find((p) => p.id === this.clientId);

      // Update Top-Left Scoreboard
      const sorted = [...players].sort((a, b) => b.kills - a.kills || b.score - a.score);
      this.pvpBoard.innerHTML = '';
      for (const s of sorted) {
        const row = document.createElement('div');
        row.className = 'pvp-board-row';
        row.innerHTML = `<span class="pvp-board-name"><span class="mp-color-dot" style="background:${s.color};display:inline-block"></span>${s.name}${s.id === this.clientId ? ' ★' : ''}</span><span style="color:#ffd166">${s.kills}/${this.winKills}</span>`;
        this.pvpBoard.appendChild(row);
      }

      if (me) {
        if (me.respawn > 0) {
          this.respawnBanner.classList.remove('hidden');
          this.respawnSub.textContent = `RESPAWNING IN ${me.respawn.toFixed(1)}s...`;
        } else {
          this.respawnBanner.classList.add('hidden');
        }
        this.bridge.updatePvpHud({
          hp: me.hp,
          maxHp: me.maxHp,
          score: me.score,
          timeLeft: this.snapshot.t,
          empCd: me.empCd,
          missilesCd: me.missilesCd
        });
      }
    }

    renderWorld(ctx, totalTime) {
      // Arena Circular Boundary Ring
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 46, 147, 0.55)';
      ctx.lineWidth = 6;
      ctx.setLineDash([24, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, this.arenaRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (!this.snapshot) return;

      // Shockwaves
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife) * 0.85;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3D Meteoroids
      for (const a of this.snapshot.asteroids || []) {
        const m = this.asteroidMeshes.get(a.id);
        if (!m) continue;
        this.bridge.drawMesh3D(
          ctx,
          a.x,
          a.y,
          a.r,
          m.rx,
          m.ry,
          m.rz,
          m.mesh,
          a.m ? [195, 85, 70] : [120, 145, 195],
          a.m ? '#ff5400' : '#7f9cf5'
        );
      }

      // Power-ups
      const colorMap = { shield: '#00f5d4', overdrive: '#ff2e93', repair: '#4ade80' };
      const labelMap = { shield: 'S', overdrive: '★', repair: '+' };
      for (const pu of this.snapshot.powerups || []) {
        const col = colorMap[pu.t] || '#ffd166';
        ctx.save();
        ctx.translate(pu.x, pu.y);
        ctx.strokeStyle = col;
        ctx.fillStyle = 'rgba(10, 14, 34, 0.88)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelMap[pu.t] || '?', 0, 1);
        ctx.restore();
      }

      // Shots
      for (const s of this.snapshot.shots || []) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(Math.atan2(s.vy, s.vx));
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = s.c || '#00f5d4';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Missiles
      for (const m of this.snapshot.missiles || []) {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.a);
        ctx.fillStyle = '#ff7b00';
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, 4.5);
        ctx.lineTo(-7, -4.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const pt of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // All 3D Pilot Spaceships
      for (const p of this.interpPlayers.values()) {
        if (p.respawn > 0) continue;
        const blink = p.invuln && !p.dashing && Math.floor(totalTime * 16) % 2 === 0;
        if (!blink) {
          this.bridge.drawPlayerShip3D(ctx, p.renderX, p.renderY, p.angle, 16, 0, totalTime, {
            weaponsLv: p.wLv || 0,
            thrustersLv: p.tLv || 0,
            hullLv: p.hLv || 0,
            shield: p.shield,
            overdrive: p.overdrive,
            dashing: p.dashing,
            dashRatio: p.dashCd > 0 ? 0.5 : 1,
            speedRatio: 0.7,
            showRings: p.id === this.clientId,
            customTint: p.id === this.clientId ? null : p.color
          });
        }

        // Callsign & HP bar above ship
        ctx.save();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = p.color;
        ctx.fillText(p.name, p.renderX, p.renderY - 32);

        const barW = 36;
        const barH = 4;
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(p.renderX - barW / 2, p.renderY - 26, barW, barH);
        ctx.fillStyle = p.id === this.clientId ? '#4ade80' : '#ff2e63';
        ctx.fillRect(p.renderX - barW / 2, p.renderY - 26, barW * Math.max(0, p.hp / Math.max(1, p.maxHp)), barH);
        ctx.restore();
      }

      // Popups
      for (const pop of this.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.font = `900 ${pop.size}px 'Segoe UI', sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }

    renderRadarMarkers() {
      if (!this.snapshot) return;
      for (const p of this.interpPlayers.values()) {
        if (p.id === this.clientId || p.respawn > 0) continue;
        this.bridge.drawOffscreenMarker(p.renderX, p.renderY, p.color, p.name);
      }
    }
  }

  global.Multiplayer = new MultiplayerClient();
})(window);
