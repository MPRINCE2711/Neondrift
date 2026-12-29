/**
 * Portal & Monetization Adapter for HTML5 Game Portals.
 *
 * Supported providers:
 *   - 'local'      : Built-in simulated rewarded ad modal (for local testing & itch.io)
 *   - 'crazygames' : CrazyGames SDK v3 (add CrazyGames script to index.html)
 *   - 'poki'       : Poki SDK v2 (add Poki script to index.html)
 *   - 'adsense'    : Google H5 Games Ads (AdSense adBreak / adConfig)
 */
(function (global) {
  'use strict';

  // Change this to 'crazygames', 'poki', or 'adsense' when submitting to that portal.
  const PORTAL_PROVIDER = 'local';

  class PortalSDK {
    constructor() {
      this.provider = PORTAL_PROVIDER;
      this.initialized = false;
      this.adTimer = null;
    }

    async init() {
      if (this.initialized) return;
      this.initialized = true;

      if (this.provider === 'crazygames' && global.CrazyGames && global.CrazyGames.SDK) {
        try {
          await global.CrazyGames.SDK.init();
        } catch (err) {
          console.warn('CrazyGames SDK init fallback:', err);
        }
      } else if (this.provider === 'poki' && global.PokiSDK) {
        try {
          await global.PokiSDK.init();
        } catch (err) {
          console.warn('Poki SDK init fallback:', err);
        }
      } else if (this.provider === 'adsense' && typeof global.adConfig === 'function') {
        global.adConfig({ preloadAdBreaks: 'on' });
      }
    }

    gameplayStart() {
      try {
        if (this.provider === 'crazygames' && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.gameplayStart();
        } else if (this.provider === 'poki' && global.PokiSDK) {
          global.PokiSDK.gameplayStart();
        }
      } catch (_) {}
    }

    gameplayStop() {
      try {
        if (this.provider === 'crazygames' && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.gameplayStop();
        } else if (this.provider === 'poki' && global.PokiSDK) {
          global.PokiSDK.gameplayStop();
        }
      } catch (_) {}
    }

    happyTime() {
      try {
        if (this.provider === 'crazygames' && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.happytime();
        }
      } catch (_) {}
    }

    showMidgameAd(onComplete) {
      const done = typeof onComplete === 'function' ? onComplete : () => {};

      if (this.provider === 'crazygames' && global.CrazyGames?.SDK?.ad) {
        global.CrazyGames.SDK.ad.requestAd('midgame', {
          adFinished: done,
          adError: done
        });
        return;
      }

      if (this.provider === 'poki' && global.PokiSDK) {
        global.PokiSDK.commercialBreak().then(done).catch(done);
        return;
      }

      if (this.provider === 'adsense' && typeof global.adBreak === 'function') {
        global.adBreak({
          type: 'next',
          name: 'restart_game',
          adBreakDone: done
        });
        return;
      }

      done();
    }

    showRewardedAd({ onReward, onCancel }) {
      const rewardFn = typeof onReward === 'function' ? onReward : () => {};
      const cancelFn = typeof onCancel === 'function' ? onCancel : () => {};

      if (this.provider === 'crazygames' && global.CrazyGames?.SDK?.ad) {
        global.CrazyGames.SDK.ad.requestAd('rewarded', {
          adFinished: rewardFn,
          adError: cancelFn
        });
        return;
      }

      if (this.provider === 'poki' && global.PokiSDK) {
        global.PokiSDK.rewardedBreak()
          .then((granted) => (granted ? rewardFn() : cancelFn()))
          .catch(cancelFn);
        return;
      }

      if (this.provider === 'adsense' && typeof global.adBreak === 'function') {
        global.adBreak({
          type: 'reward',
          name: 'player_reward',
          beforeReward: (showAdFn) => showAdFn(),
          adViewed: rewardFn,
          adDismissed: cancelFn
        });
        return;
      }

      this._runLocalRewardSimulator(rewardFn, cancelFn);
    }

    _runLocalRewardSimulator(onReward, onCancel) {
      const modal = document.getElementById('ad-modal');
      const countdownEl = document.getElementById('ad-countdown');
      const barEl = document.getElementById('ad-progress-bar');
      const cancelBtn = document.getElementById('btn-ad-cancel');

      if (!modal || !countdownEl || !barEl || !cancelBtn) {
        onReward();
        return;
      }

      clearInterval(this.adTimer);
      modal.classList.add('active');

      const totalMs = 2500;
      const start = performance.now();
      barEl.style.width = '0%';
      countdownEl.textContent = '3';

      const cleanup = () => {
        clearInterval(this.adTimer);
        this.adTimer = null;
        modal.classList.remove('active');
        cancelBtn.onclick = null;
      };

      cancelBtn.onclick = () => {
        cleanup();
        onCancel();
      };

      this.adTimer = setInterval(() => {
        const elapsed = performance.now() - start;
        const pct = Math.min(100, (elapsed / totalMs) * 100);
        barEl.style.width = pct.toFixed(1) + '%';
        const rem = Math.max(1, Math.ceil((totalMs - elapsed) / 1000));
        countdownEl.textContent = String(rem);

        if (elapsed >= totalMs) {
          cleanup();
          onReward();
        }
      }, 50);
    }
  }

  global.PortalSDK = new PortalSDK();
})(window);
