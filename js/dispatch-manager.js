/**
 * NutriRescue: Automated Push & Telegram Dispatcher
 * Dispatches simulated mobile push notifications, plays audio dispatch alerts,
 * and compiles auditable food donation transfer manifests compliant with
 * Moldovan Law 306/2018 on food safety and HACCP traceability.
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

  playWarningChime() {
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
      osc.frequency.setValueAtTime(440.00, now); // A4
      osc.frequency.setValueAtTime(311.13, now + 0.15); // Eb4
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

      osc.start(now);
      osc.stop(now + 0.45);
    } catch (e) {
      console.warn('Chime error:', e);
    }
  }

  dispatchShelterAlert(item, shelter) {
    this.playDispatchChime();

    // Log manifest record for official tax deduction & food safety audit
    const record = {
      timestamp: new Date().toISOString(),
      item: item.name,
      category: item.category,
      barcode: item.barcode,
      weightKg: item.weightKg || 1.0,
      shelterId: shelter.id,
      shelterName: shelter.name,
      address: shelter.address,
      distanceKm: shelter.distanceKm,
      coldChainVerified: item.coldChain,
      co2SavedKg: item.co2SavedKg || 2.5
    };
    this.manifestHistory.unshift(record);

    // Show simulated Mobile Telegram Toast
    if (this.toastEl) {
      this.toastEl.innerHTML = `
        <div class="toast-header">
          <span>📲 TELEGRAM BOT DISPATCH (BANCA DE ALIMENTE)</span>
          <span style="font-family:'JetBrains Mono'; font-size:0.68rem;">ACUM / JUST NOW</span>
        </div>
        <div class="toast-body">
          <strong>🚨 ALERTĂ SURPLUS CRITIC (&lt;12h)</strong><br>
          📦 <strong>${item.name}</strong> (${item.weightKg} kg)<br>
          🏪 Donator: <em>Supermarket Linella Botanica</em><br>
          🏥 Rutat către: <strong>${shelter.name}</strong> (${shelter.distanceKm} km)<br>
          ❄️ Lanț Frigorific: <span style="color:#34D399; font-weight:700;">${item.coldChain} Verificat HACCP</span>
        </div>
      `;
      this.toastEl.classList.add('visible');

      if (this.toastTimeout) clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        this.toastEl.classList.remove('visible');
      }, 6000);
    }
  }

  dispatchQuarantineAlert(item, reason) {
    this.playWarningChime();

    if (this.toastEl) {
      this.toastEl.innerHTML = `
        <div class="toast-header" style="background:#7F1D1D;">
          <span>⚠️ ALERTA CARANTINA HACCP</span>
          <span style="font-family:'JetBrains Mono'; font-size:0.68rem;">BLOCAT</span>
        </div>
        <div class="toast-body">
          <strong>⛔ EXPEDIERE RESPINSĂ: RISC ALIMENTAR</strong><br>
          📦 <strong>${item.name}</strong><br>
          ❄️ Cerință: <em>${item.coldChain}</em><br>
          ⚠️ Motiv: <strong>${reason}</strong><br>
          <em>Produsul a fost transferat automat către bio-compostare pentru protecția sănătății publice.</em>
        </div>
      `;
      this.toastEl.classList.add('visible');

      if (this.toastTimeout) clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        this.toastEl.classList.remove('visible');
      }, 7000);
    }
  }

  exportManifest() {
    if (this.manifestHistory.length === 0) {
      alert('Nicio înregistrare de salvare în borderoul de astăzi.\nNo food rescue records in today manifest.');
      return;
    }

    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.manifestHistory, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', jsonStr);
    dl.setAttribute('download', `Borderou_Donatii_Alimente_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  }
}
