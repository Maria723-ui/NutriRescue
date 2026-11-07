/**
 * NutriRescue: Automated Push & Telegram Dispatcher
 * Dispatches simulated mobile push notifications, plays audio dispatch alerts,
 * and compiles auditable food donation transfer manifests.
 */

export class DispatchManager {
  constructor(toastElement) {
    this.toastEl = toastElement;
    this.toastTimeout = null;
    this.audioCtx = null;
    this.manifestHistory = [];

    this.initAudio();
  }

  initAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    } catch (e) {
      console.warn('Web Audio not available.');
    }
  }

  playDispatchChime() {
    if (!this.audioCtx) return;
    try {
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(880.00, now + 0.12); // A5
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn('Chime error:', e);
    }
  }

  dispatchShelterAlert(item, shelter) {
    this.playDispatchChime();

    // Log manifest record
    const record = {
      timestamp: new Date().toISOString(),
      item: item.name,
      category: item.category,
      barcode: item.barcode,
      shelterId: shelter.id,
      shelterName: shelter.name,
      distanceKm: shelter.distanceKm,
      coldChainVerified: item.coldChain,
      co2SavedKg: item.co2SavedKg || 2.5
    };
    this.manifestHistory.unshift(record);

    // Show simulated Mobile Telegram Toast
    if (this.toastEl) {
      this.toastEl.innerHTML = `
        <div class="toast-header">
          <span>📲 TELEGRAM BOT DISPATCH</span>
          <span style="font-family:'JetBrains Mono'; font-size:0.68rem;">JUST NOW</span>
        </div>
        <div class="toast-body">
          <strong>🚨 URGENT SURPLUS AVAILABLE</strong><br>
          📦 <strong>${item.name}</strong><br>
          📍 Pickup from: <em>Metro Fresh Grocer</em><br>
          🏥 Routed to: <strong>${shelter.name}</strong> (${shelter.distanceKm} km)<br>
          ❄️ Cold-Chain: <span style="color:#34D399; font-weight:700;">${item.coldChain} Verified</span>
        </div>
      `;
      this.toastEl.classList.add('visible');

      if (this.toastTimeout) clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        this.toastEl.classList.remove('visible');
      }, 6000);
    }
  }

  exportManifest() {
    if (this.manifestHistory.length === 0) {
      alert('No food rescue records in today manifest.');
      return;
    }

    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.manifestHistory, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute("href", jsonStr);
    dl.setAttribute("download", `NutriRescue_Manifest_${Date.now()}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  }
}
