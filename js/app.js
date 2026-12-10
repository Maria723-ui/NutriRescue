/**
 * NutriRescue: Main Application Coordinator (Grade 12 Advanced R&D Spec)
 * Connects Packaging OCR (Adaptive Binarization + Tesseract.js + BarcodeDetector),
 * Weibull Dynamic Decay Curves, HACCP Cold-Chain VRP (GNN, 2-Opt, Simulated Annealing),
 * Dual-View Shelter Workflow, and Audit Manifest Dispatch.
 */

import { OcrScanner, SAMPLE_PACKAGES } from './ocr-scanner.js';
import { DecayEngine } from './decay-engine.js';
import { VrpRouter } from './vrp-router.js';
import { DispatchManager } from './dispatch-manager.js';

class NutriRescueApp {
  constructor() {
    this.inventory = [];
    this.activeView = 'donor'; // 'donor' | 'shelter'
    this.activeAlgo = '2opt';   // 'gnn' | '2opt' | 'sa'
    this.totalDivertedKg = 0;

    this.initDOM();
    this.initEngines();
    this.initEventListeners();
    this.seedInitialInventory();
  }

  initDOM() {
    this.cameraVideo = document.getElementById('camera-video');
    this.scannerCanvas = document.getElementById('scanner-canvas');
    this.mapCanvas = document.getElementById('map-canvas');
    this.toastEl = document.getElementById('mobile-toast');

    this.inventoryListEl = document.getElementById('inventory-list');
    this.totalDivertedKgEl = document.getElementById('total-diverted-kg');
    this.activeRescueCountEl = document.getElementById('active-rescue-count');
    this.shelterCardsDeckEl = document.getElementById('shelter-cards-deck');

    // Scanner & OCR Controls
    this.btnToggleCamera = document.getElementById('btn-toggle-camera');
    this.btnCaptureOcr = document.getElementById('btn-capture-ocr');
    this.inputUploadOcr = document.getElementById('input-upload-ocr');
    this.hudOcrSpeed = document.getElementById('hud-ocr-speed');
    this.ocrStatusBanner = document.getElementById('ocr-status-banner');

    // Dispatch & Dual View Controls
    this.btnManualDispatch = document.getElementById('btn-manual-dispatch');
    this.btnExportManifest = document.getElementById('btn-export-manifest');
    this.viewBtnDonor = document.getElementById('view-btn-donor');
    this.viewBtnShelter = document.getElementById('view-btn-shelter');
    this.shelterLogisticsBar = document.getElementById('shelter-logistics-bar');
    this.chkHaccpCold = document.getElementById('chk-haccp-cold');
    this.batchRouteStats = document.getElementById('batch-route-stats');
    this.btnOptimizeBatch = document.getElementById('btn-optimize-batch');

    // Verification Modal
    this.verificationModal = document.getElementById('ocr-verification-modal');
    this.verifItemName = document.getElementById('verif-item-name');
    this.verifConfidence = document.getElementById('verif-confidence');
    this.verifHoursInput = document.getElementById('verif-hours-input');
    this.btnConfirmHours = document.getElementById('btn-confirm-hours');

    // Methodology & AI Modals
    this.aiModal = document.getElementById('ai-transparency-modal');
    this.methodologyModal = document.getElementById('methodology-modal');
  }

  initEngines() {
    this.decayEngine = new DecayEngine();
    this.dispatchManager = new DispatchManager(this.toastEl);
    this.vrpRouter = new VrpRouter(this.mapCanvas);

    this.ocrScanner = new OcrScanner(this.scannerCanvas, this.cameraVideo, {
      onItemScanned: (item) => this.addItemToInventory(item),
      onLowConfidence: (item, callback) => this.openVerificationModal(item, callback),
      onTelemetryUpdate: (telemetry) => {
        if (this.hudOcrSpeed) {
          this.hudOcrSpeed.textContent = `⚡ PREPROC: ${telemetry.preprocessMs || 2} ms | ${telemetry.ocrAvailable ? 'OCR READY' : 'CANVAS/BARCODE'}`;
        }
      },
      onOcrResult: (res) => {
        if (this.ocrStatusBanner) {
          const textInfo = res.parsedDate ? `Dată extrasă: ${res.parsedDate}` : `Text: "${res.recognizedText || 'Neclar'}"`;
          this.ocrStatusBanner.textContent = `🔬 ${res.engineUsed} • ${textInfo} • Încredere: ${res.ocrConfidence}% (${res.ocrLatencyMs} ms)`;
          this.ocrStatusBanner.style.display = 'block';
        }
      }
    });
  }

  seedInitialInventory() {
    this.addItemToInventory(SAMPLE_PACKAGES.milk, false);
    this.addItemToInventory(SAMPLE_PACKAGES.baguette, false);
    this.addItemToInventory(SAMPLE_PACKAGES.canned_beans, false);
  }

  addItemToInventory(rawItem, triggerDispatchIfUrgent = true) {
    const evaluated = this.decayEngine.evaluate(rawItem);
    this.inventory.unshift(evaluated);
    this.renderInventory();
    this.updateMetrics();

    if (evaluated.status === 'rescue') {
      const matchResult = this.vrpRouter.findOptimalShelter(evaluated);
      this.renderShelterCards(matchResult.allShelters, matchResult.recommended);

      if (triggerDispatchIfUrgent) {
        if (matchResult.recommended) {
          this.dispatchManager.dispatchShelterAlert(evaluated, matchResult.recommended);
          this.vrpRouter.occupyShelterCapacity(matchResult.recommended.id, evaluated.weightKg || 1.0);
          this.totalDivertedKg += (evaluated.weightKg || 1.0);
          this.renderShelterCards(this.vrpRouter.shelters, matchResult.recommended);
          this.updateMetrics();
        } else if (matchResult.coldChainViolationPrevented) {
          this.dispatchManager.dispatchQuarantineAlert(evaluated, matchResult.quarantineReason);
        }
      }
    }
  }

  renderInventory() {
    if (!this.inventoryListEl) return;
    this.inventoryListEl.innerHTML = '';

    this.inventory.forEach(item => {
      const card = document.createElement('div');
      card.className = 'inventory-item-card';

      const priceDisplay = item.status === 'rescue'
        ? `<span style="color:#EF4444; font-weight:800; font-family:'JetBrains Mono';">GRATUIT (DONAȚIE)</span>`
        : item.status === 'compost'
          ? `<span style="color:#94A3B8; font-weight:700; font-family:'JetBrains Mono';">BIO-COMPOST</span>`
          : `<span class="price-current">${item.currentPrice.toFixed(2)} MDL</span>
             ${item.discountPct > 0 ? `<span class="price-original">${item.originalPrice.toFixed(2)} MDL (-${item.discountPct}%)</span>` : ''}`;

      const dispatchBtnText = item.status === 'rescue'
        ? 'Rutează Adăpost'
        : (item.status === 'compost' ? 'Blocat (Expirat)' : (item.status === 'stable' ? 'Produs Stabil' : 'Reducere Activă'));
      const isDispatchable = item.status === 'rescue';

      card.innerHTML = `
        <div class="item-main">
          <div class="item-icon">${item.icon}</div>
          <div>
            <div class="item-name">${item.name}</div>
            <div class="item-meta">
              <span class="badge-tag ${item.badgeClass}">${item.statusLabel}</span>
              <span>🕒 ${item.hoursRemaining}h rămase</span>
              <span>❄️ ${item.coldChain}</span>
              <span>⚖️ ${item.weightKg} kg</span>
            </div>
          </div>
        </div>

        <div class="item-pricing">
          ${priceDisplay}
          <button class="btn ${isDispatchable ? 'btn-primary' : ''}" style="padding:0.25rem 0.55rem; font-size:0.72rem; margin-top:4px;" data-id="${item.id}">
            ${dispatchBtnText}
          </button>
        </div>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (item.status === 'compost') {
          this.dispatchManager.dispatchQuarantineAlert(item, 'Termen de valabilitate expirat (<=0h). Donația este strict interzisă conform Legii 306/2018.');
          return;
        }
        if (item.status === 'stable') {
          alert(`ℹ️ Produsul "${item.name}" are termen stabil (>48h). Nu necesită salvare de urgență.`);
          return;
        }

        const match = this.vrpRouter.findOptimalShelter(item);
        this.vrpRouter.clearMultiStopRoute();
        this.renderShelterCards(match.allShelters, match.recommended);

        if (match.recommended) {
          this.dispatchManager.dispatchShelterAlert(item, match.recommended);
          this.vrpRouter.occupyShelterCapacity(match.recommended.id, item.weightKg || 1.0);
          this.totalDivertedKg += (item.weightKg || 1.0);
          this.renderShelterCards(this.vrpRouter.shelters, match.recommended);
          this.updateMetrics();
        } else if (match.coldChainViolationPrevented) {
          this.dispatchManager.dispatchQuarantineAlert(item, match.quarantineReason);
        }
      });

      this.inventoryListEl.appendChild(card);
    });
  }

  renderShelterCards(shelters, recommended) {
    if (!this.shelterCardsDeckEl) return;
    this.shelterCardsDeckEl.innerHTML = '';

    const routeOrderMap = new Map();
    if (this.vrpRouter.activeRouteStops) {
      this.vrpRouter.activeRouteStops.forEach((s, idx) => routeOrderMap.set(s.id, idx + 1));
    }

    shelters.forEach(shelter => {
      const isRec = (recommended && recommended.id === shelter.id);
      const isFull = shelter.currentInventoryKg >= shelter.capacityKg;
      const stopSeq = routeOrderMap.get(shelter.id);

      const card = document.createElement('div');
      card.className = `shelter-card ${isRec || stopSeq ? 'recommended' : ''} ${isFull ? 'full' : ''}`;

      const pct = Math.min(100, Math.round((shelter.currentInventoryKg / shelter.capacityKg) * 100));

      card.innerHTML = `
        <div class="shelter-name">
          <span>${stopSeq ? `<strong style="color:#38BDF8;">#${stopSeq}</strong> ` : ''}${shelter.name}</span>
          ${isRec && !stopSeq ? '<span style="color:#10B981; font-size:0.68rem; font-weight:800;">★ OPTIM</span>' : ''}
          ${isFull ? '<span style="color:#EF4444; font-size:0.68rem; font-weight:800;">[PLIN]</span>' : ''}
        </div>
        <div class="shelter-capacity">
          📍 ${shelter.distanceKm} km | ❄️ ${shelter.coldChain.join('/')} | 📦 ${shelter.currentInventoryKg}/${shelter.capacityKg} kg (${pct}%)
        </div>
        <div class="capacity-meter-bg">
          <div class="capacity-meter-fill" style="width:${pct}%; background:${pct > 85 ? '#EF4444' : '#10B981'};"></div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; gap:4px;">
          <span style="font-size:0.68rem; color:var(--text-muted);">
            ${shelter.ineligibilityReason ? `<span style="color:#EF4444;">⚠️ ${shelter.ineligibilityReason}</span>` : `🚗 ${shelter.volunteerStatus}`}
          </span>
          ${this.activeView === 'shelter' && shelter.currentInventoryKg > 0 ? `<button class="btn btn-release-cap" data-sid="${shelter.id}" style="font-size:0.65rem; padding:0.15rem 0.4rem;">Distribuit -10kg</button>` : ''}
        </div>
      `;

      const relBtn = card.querySelector('.btn-release-cap');
      if (relBtn) {
        relBtn.addEventListener('click', () => {
          this.vrpRouter.releaseShelterCapacity(shelter.id, 10);
          this.renderShelterCards(this.vrpRouter.shelters, this.vrpRouter.selectedShelter);
        });
      }

      this.shelterCardsDeckEl.appendChild(card);
    });
  }

  runBatchOptimization() {
    const requiresCold = this.chkHaccpCold ? this.chkHaccpCold.checked : true;
    const result = this.vrpRouter.optimizeMultiStopBatch(this.activeAlgo, requiresCold, this.inventory);
    this.renderShelterCards(this.vrpRouter.shelters, null);

    if (this.batchRouteStats) {
      const seqNames = result.stops.map((s, idx) => `${idx + 1}.${s.name.split('(')[0].replace(/Cantina Socială |Centrul Social |Centrul Comunitar |Misiunea Socială |Banca de Alimente /g, '').trim()}`).join(' ➔ ');
      this.batchRouteStats.innerHTML = `
        <div><strong>Algoritm:</strong> ${result.algorithm.toUpperCase()} • <strong>Lot Activ:</strong> ${result.batchDemandKg} kg &rarr; ${result.stops.length} opriri (${result.allocatedCapacityKg} kg cap.) • <strong>Distanță:</strong> ${result.totalDistanceKm} km <span style="color:#10B981;">(-${result.savedVsFifoPct}% vs FIFO ${result.fifoDistanceKm} km)</span> • <strong>Latență:</strong> ${result.runtimeMs} ms • <strong>Abateri HACCP:</strong> ${result.coldChainViolations}</div>
        <div style="font-size:0.72rem; color:var(--text-secondary); margin-top:3px;"><strong>Ordine Opriri:</strong> Depozit ➔ ${seqNames} ➔ Depozit</div>
      `;
    }
  }

  updateMetrics() {
    const rescueItems = this.inventory.filter(i => i.status === 'rescue');
    if (this.activeRescueCountEl) {
      this.activeRescueCountEl.textContent = `${rescueItems.length} Produse Salvate`;
    }
    if (this.totalDivertedKgEl) {
      const totalCO2 = (this.totalDivertedKg * 2.5).toFixed(1);
      this.totalDivertedKgEl.textContent = `${this.totalDivertedKg.toFixed(1)} kg (${totalCO2} kg CO2e salvat)`;
    }
  }

  openVerificationModal(item, callback) {
    if (!this.verificationModal) return;
    this.verifItemName.textContent = item.name;
    this.verifConfidence.textContent = `${item.ocrConfidence}% (Sub pragul de 85% — Necesită Confirmare Umană)`;
    this.verifHoursInput.value = item.hoursRemaining;
    this.verificationModal.classList.add('open');

    const newBtn = this.btnConfirmHours.cloneNode(true);
    this.btnConfirmHours.parentNode.replaceChild(newBtn, this.btnConfirmHours);
    this.btnConfirmHours = newBtn;

    this.btnConfirmHours.addEventListener('click', () => {
      const hours = parseInt(this.verifHoursInput.value, 10) || 12;
      this.verificationModal.classList.remove('open');
      callback(hours);
    });
  }

  initEventListeners() {
    // Preset Packaging Buttons
    document.querySelectorAll('.shelf-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sampleItem = SAMPLE_PACKAGES[btn.dataset.sample];
        if (sampleItem) this.ocrScanner.triggerIntake(sampleItem);
      });
    });

    // Camera Toggle
    if (this.btnToggleCamera) {
      this.btnToggleCamera.addEventListener('click', async () => {
        if (this.ocrScanner.isStreaming) {
          this.ocrScanner.stopCamera();
          this.btnToggleCamera.innerHTML = '<span>📹</span> Pornește Camera';
        } else {
          const ok = await this.ocrScanner.startCamera();
          this.btnToggleCamera.innerHTML = ok ? '<span>⏹</span> Oprește Camera' : '<span>📹</span> Mod Binarizare Canvas';
        }
      });
    }

    // Live Frame Capture + Tesseract OCR
    if (this.btnCaptureOcr) {
      this.btnCaptureOcr.addEventListener('click', async () => {
        this.btnCaptureOcr.textContent = '⏳ Se procesează OCR...';
        await this.ocrScanner.captureAndRunRealOcr();
        this.btnCaptureOcr.innerHTML = '<span>📸</span> OCR Cadru Live';
      });
    }

    // Real Packaging Image Upload + Tesseract OCR
    if (this.inputUploadOcr) {
      this.inputUploadOcr.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (this.ocrStatusBanner) {
          this.ocrStatusBanner.style.display = 'block';
          this.ocrStatusBanner.textContent = `⏳ Binarizare adaptivă & rulare Tesseract OCR pe "${file.name}"...`;
        }
        await this.ocrScanner.scanImageFile(file);
        e.target.value = '';
      });
    }

    // Manual Dispatch Button
    if (this.btnManualDispatch) {
      this.btnManualDispatch.addEventListener('click', () => {
        const urgent = this.inventory.find(i => i.status === 'rescue');
        if (urgent) {
          const match = this.vrpRouter.findOptimalShelter(urgent);
          this.vrpRouter.clearMultiStopRoute();
          if (match.recommended) {
            this.dispatchManager.dispatchShelterAlert(urgent, match.recommended);
            this.vrpRouter.occupyShelterCapacity(match.recommended.id, urgent.weightKg || 1.0);
            this.totalDivertedKg += (urgent.weightKg || 1.0);
            this.renderShelterCards(this.vrpRouter.shelters, match.recommended);
            this.updateMetrics();
          } else if (match.coldChainViolationPrevented) {
            this.dispatchManager.dispatchQuarantineAlert(urgent, match.quarantineReason);
          }
        } else {
          alert('Niciun produs critic (<12h) în stocul actual.');
        }
      });
    }

    // Export Manifest
    if (this.btnExportManifest) {
      this.btnExportManifest.addEventListener('click', () => this.dispatchManager.exportManifest());
    }

    // Functional Dual-View Switcher (Donor Intake vs Shelter Multi-Stop Logistics)
    if (this.viewBtnDonor && this.viewBtnShelter) {
      this.viewBtnDonor.addEventListener('click', () => {
        this.activeView = 'donor';
        this.viewBtnDonor.classList.add('active');
        this.viewBtnShelter.classList.remove('active');
        document.querySelector('.cockpit-grid').style.gridTemplateColumns = '1.1fr 1fr';
        if (this.shelterLogisticsBar) this.shelterLogisticsBar.style.display = 'none';
        this.vrpRouter.clearMultiStopRoute();
        this.renderShelterCards(this.vrpRouter.shelters, this.vrpRouter.selectedShelter);
      });

      this.viewBtnShelter.addEventListener('click', () => {
        this.activeView = 'shelter';
        this.viewBtnShelter.classList.add('active');
        this.viewBtnDonor.classList.remove('active');
        document.querySelector('.cockpit-grid').style.gridTemplateColumns = '0.78fr 1.22fr';
        if (this.shelterLogisticsBar) this.shelterLogisticsBar.style.display = 'flex';
        this.runBatchOptimization();
      });
    }

    // Algorithm selector buttons in Shelter Radar view
    document.querySelectorAll('.algo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        this.activeAlgo = btn.dataset.algo;
        this.runBatchOptimization();
      });
    });

    if (this.chkHaccpCold) {
      this.chkHaccpCold.addEventListener('change', () => this.runBatchOptimization());
    }
    if (this.btnOptimizeBatch) {
      this.btnOptimizeBatch.addEventListener('click', () => this.runBatchOptimization());
    }

    // Modals
    const btnOpenAI = document.getElementById('btn-open-ai-modal');
    if (btnOpenAI && this.aiModal) btnOpenAI.addEventListener('click', () => this.aiModal.classList.add('open'));

    const btnOpenMethod = document.getElementById('btn-open-methodology-modal');
    if (btnOpenMethod && this.methodologyModal) btnOpenMethod.addEventListener('click', () => this.methodologyModal.classList.add('open'));

    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open')));
    });

    // Hotkeys: 1-5, C (Camera), E (Export), D (Dispatch), Escape
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === '1') this.ocrScanner.triggerIntake(SAMPLE_PACKAGES.milk);
      else if (e.key === '2') this.ocrScanner.triggerIntake(SAMPLE_PACKAGES.baguette);
      else if (e.key === '3') this.ocrScanner.triggerIntake(SAMPLE_PACKAGES.strawberries);
      else if (e.key === '4') this.ocrScanner.triggerIntake(SAMPLE_PACKAGES.chicken);
      else if (e.key === '5') this.ocrScanner.triggerIntake(SAMPLE_PACKAGES.canned_beans);
      else if (e.key === 'c' || e.key === 'C') { if (this.btnToggleCamera) this.btnToggleCamera.click(); }
      else if (e.key === 'e' || e.key === 'E') { if (this.btnExportManifest) this.btnExportManifest.click(); }
      else if (e.key === 'd' || e.key === 'D') { if (this.btnManualDispatch) this.btnManualDispatch.click(); }
      else if (e.key === 'Escape') { document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open')); }
    });
  }
}

function startApp() {
  if (!window.app) window.app = new NutriRescueApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
