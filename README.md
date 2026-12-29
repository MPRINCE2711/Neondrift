# NEON DRIFT: OVERDRIVE

A fast-paced, zero-dependency HTML5 Canvas arcade action game built specifically to be **portal-ready** (CrazyGames, Poki, GameDistribution, GamePix, itch.io, and Google AdSense H5 Games).

## Features Built for Portal Approval & Retention
- **Zero External Assets**: 100% procedural Canvas graphics + Web Audio API synthesized sound effects (`js/audio.js`). Tiny bundle size, instant loading, and no copyright or CORS issues.
- **Desktop + Mobile Ready**: Supports Mouse + Click, `WASD`/Arrow Keys + `Space`, and an automatic Mobile Virtual Joystick + Dash button.
- **High Retention Loop**: Wave progression, 5 enemy types (including Boss Cores every 5 waves), Combo multipliers up to `x15`, 4 Power-ups (`Shield`, `Magnet`, `Overdrive`, `EMP`), and a persistent **Tech Lab Upgrade Shop** saved in `localStorage`.
- **Built-in Monetization Hooks (`js/monetization.js`)**:
  - **Rewarded Ad #1**: *Revive & Keep Score* (1x per run)
  - **Rewarded Ad #2**: *2x Credits* on Game Over
  - **Interstitial / Midgame Ad**: Triggers cleanly between runs on restart
  - Auto-pause on tab switch (`visibilitychange`) and Mute toggle (`M`).

---

## How to Test Locally
1. Open `index.html` directly in Chrome/Edge/Firefox, **or** run a local static server:
   ```bash
   npx serve .
   ```
2. Try clicking **Revive** or **2x Credits** on Game Over — `js/monetization.js` runs a built-in 2.5-second **Rewarded Ad Preview** locally so you can test the exact user flow.

---

## How to Submit Online & Earn Money

### 1. CrazyGames (Developer Portal)
- Go to `developer.crazygames.com` and create a free developer account.
- Add the CrazyGames SDK v3 `<script>` tag inside `<head>` in `index.html`:
  ```html
  <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
  ```
- In `js/monetization.js`, change:
  ```js
  const PORTAL_PROVIDER = 'crazygames';
  ```
- Zip the project folder (`index.html`, `style.css`, `js/`), upload it, and submit for QA review. CrazyGames pays revenue share from video & banner ads.

### 2. Poki
- Apply at `developers.poki.com`.
- Add Poki SDK `<script>` to `index.html` and set `PORTAL_PROVIDER = 'poki'` in `js/monetization.js`.
- Zip and upload.

### 3. GameDistribution / GamePix / Y8 / Famobi
- These portals distribute your HTML5 game across hundreds of gaming websites and share ad revenue.
- Wrap `PortalSDK` in `js/monetization.js` with their respective SDK snippet when approved.

### 4. itch.io (Instant Hosting + Donations / Paid / Web)
- Zip all files (`index.html` at the root of the `.zip`).
- Create a new project on `itch.io`, set **Kind of project** to **HTML**, upload the `.zip`, and check **"This file will be played in the browser"**.
- You can also host it on your own domain with **Google AdSense H5 Games Ads** by setting `PORTAL_PROVIDER = 'adsense'`.
