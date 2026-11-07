/**
 * NutriRescue: Main Application Coordinator
 * Connects Packaging OCR, Dynamic Decay Curves, VRP Matching, and Telegram Dispatch.
 */

import { OcrScanner, SAMPLE_PACKAGES } from './ocr-scanner.js';
import { DecayEngine } from './decay-engine.js';
import { VrpRouter } from './vrp-router.js';
import { DispatchManager } from './dispatch-manager.js';

class NutriRescueApp {
  constructor() {
    this.inventory = [];
    this.activeView = 'donor'; // 'donor' or 'shelter'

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

    // Controls
    this.btnToggleCamera = document.getElementById('btn-toggle-camera');
    this.btnManualDispatch = document.getElementById('btn-manual-dispatch');
    this.btnExportManifest = document.getElementById('btn-export-manifest');
    this.viewBtnDonor = document.getElementById('view-btn-donor');
    this.viewBtnShelter = document.getElementById('view-btn-shelter');

    // Verification Modal
    this.verificationModal = document.getElementById('ocr-verification-modal');
    this.verifItemName = document.getElementById('verif-item-name');
    this.verifConfidence = document.getElementById('verif-confidence');
    this.verifHoursInput = document.getElementById('verif-hours-input');
    this.btnConfirmHours = document.getElementById('btn-confirm-hours');

    // Audit Modals
    this.aiModal = document.getElementById('ai-transparency-modal');
    this.rubricModal = document.getElementById('rubric-modal');
  }

  initEngines() {
    this.decayEngine = new DecayEngine();
    this.dispatchManager = new DispatchManager(this.toastEl);
    this.vrpRouter = new VrpRouter(this.mapCanvas);

    this.ocrScanner = new OcrScanner(this.scannerCanvas, this.cameraVideo, {
      onItemScanned: (item) => this.addItemToInventory(item),
      onLowConfidence: (item, callback) => this.openVerificationModal(item, callback)
    });
  }

  seedInitialInventory() {
    // Seed with 3 benchmark items: Milk (<12h), Baguette (<12h), Strawberries (18h)
    this.addItemToInventory(SAMPLE_PACKAGES.milk, false);
    this.addItemToInventory(SAMPLE_PACKAGES.baguette, false);
    this.addItemToInventory(SAMPLE_PACKAGES.strawberries, false);
  }

  addItemToInventory(rawItem, triggerDispatchIfUrgent = true) {
    const evaluated = this.decayEngine.evaluate(rawItem);
    this.inventory.unshift(evaluated);
    this.renderInventory();
    this.updateMetrics();

    // If item is <12h remaining, match to optimal shelter
    if (evaluated.status === 'rescue') {
      const matchResult = this.vrpRouter.findOptimalShelter(evaluated);
      this.renderShelterCards(matchResult.allShelters, matchResult.recommended);

      if (triggerDispatchIfUrgent) {
        this.dispatchManager.dispatchShelterAlert(evaluated, matchResult.recommended);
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
        ? `<span style="color:#EF4444; font-weight:800; font-family:'JetBrains Mono';">FREE (DONATION)</span>`
        : `<span class="price-current">$${item.currentPrice.toFixed(2)}</span>
           ${item.discountPct > 0 ? `<span class="price-original">$${item.originalPrice.toFixed(2)} (-${item.discountPct}%)</span>` : ''}`;

      card.innerHTML = `
        <div class="item-main">
          <div class="item-icon">${item.icon}</div>
          <div>
            <div class="item-name">${item.name}</div>
            <div class="item-meta">
              <span class="badge-tag ${item.badgeClass}">${item.statusLabel}</span>
              <span>🕒 ${item.hoursRemaining}h left</span>
              <span>❄️ ${item.coldChain}</span>
            </div>
          </div>
        </div>

        <div class="item-pricing">
          ${priceDisplay}
          <button class="btn" style="padding:0.25rem 0.55rem; font-size:0.72rem; margin-top:4px;" data-id="${item.id}">
            Dispatch Route
          </button>
        </div>
      `;

      card.querySelector('button').addEventListener('click', () => {
        const match = this.vrpRouter.findOptimalShelter(item);
        this.renderShelterCards(match.allShelters, match.recommended);
        this.dispatchManager.dispatchShelterAlert(item, match.recommended);
      });

      this.inventoryListEl.appendChild(card);
    });
  }

  renderShelterCards(shelters, recommended) {
    if (!this.shelterCardsDeckEl) return;
    this.shelterCardsDeckEl.innerHTML = '';

    shelters.forEach(shelter => {
      const isRec = (recommended && recommended.id === shelter.id);
      const card = document.createElement('div');
      card.className = `shelter-card ${isRec ? 'recommended' : ''}`;

      const pct = Math.min(100, Math.round((shelter.currentInventory / shelter.capacityMeals) * 100));

      card.innerHTML = `
        <div class="shelter-name">
          <span>${shelter.name}</span>
          ${isRec ? '<span style="color:#10B981; font-size:0.7rem;">★ MATCH</span>' : ''}
        </div>
        <div class="shelter-capacity">
          📍 ${shelter.distanceKm} km | ❄️ ${shelter.coldChain.join('/')}
        </div>
        <div style="font-size:0.7rem; color:var(--text-muted); margin-top:2px;">
          Capacity: ${shelter.currentInventory}/${shelter.capacityMeals} meals (${pct}%)
        </div>
        <div class="capacity-meter-bg">
          <div class="capacity-meter-fill" style="width:${pct}%; background:${pct > 80 ? '#EF4444' : '#0284C7'};"></div>
        </div>
        <div style="font-size:0.68rem; color:#38BDF8; margin-top:3px;">
          ${shelter.volunteerStatus}
        </div>
      `;
      this.shelterCardsDeckEl.appendChild(card);
    });
  }

  updateMetrics() {
    const rescues = this.inventory.filter(i => i.status === 'rescue');
    if (this.activeRescueCountEl) this.activeRescueCountEl.textContent = `${rescues.length} Items`;
    const co2 = this.inventory.reduce((acc, i) => acc + (i.co2SavedKg || 0), 0);
    if (this.totalDivertedKgEl) this.totalDivertedKgEl.textContent = `${co2.toFixed(1)} kg CO2e`;
  }

  openVerificationModal(item, callback) {
    if (!this.verificationModal) return;
    this.verifItemName.textContent = item.name;
    this.verifConfidence.textContent = `${item.ocrConfidence}% (Below 85% Threshold)`;
    this.verifHoursInput.value = item.hoursRemaining;
    this.verificationModal.classList.add('open');

    this.btnConfirmHours.onclick = () => {
      const hours = parseInt(this.verifHoursInput.value, 10) || 12;
      this.verificationModal.classList.remove('open');
      callback(hours);
    };
  }

  initEventListeners() {
    // Packaging Shelf Buttons
    document.querySelectorAll('.shelf-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sampleKey = btn.dataset.sample;
        if (sampleKey) {
          this.ocrScanner.processSample(sampleKey);
        }
      });
    });

    // Camera Toggle
    if (this.btnToggleCamera) {
      this.btnToggleCamera.addEventListener('click', async () => {
        if (this.ocrScanner.isStreaming) {
          this.ocrScanner.stopCamera();
          this.btnToggleCamera.innerHTML = '<span>📹</span> Start Camera';
        } else {
          await this.ocrScanner.startCamera();
          this.btnToggleCamera.innerHTML = '<span>⏹</span> Stop Camera';
        }
      });
    }

    // Manual Dispatch Action
    if (this.btnManualDispatch) {
      this.btnManualDispatch.addEventListener('click', () => {
        const urgent = this.inventory.find(i => i.status === 'rescue') || this.inventory[0];
        if (urgent) {
          const match = this.vrpRouter.findOptimalShelter(urgent);
          this.renderShelterCards(match.allShelters, match.recommended);
          this.dispatchManager.dispatchShelterAlert(urgent, match.recommended);
        }
      });
    }

    // Export Handover Manifest
    if (this.btnExportManifest) {
      this.btnExportManifest.addEventListener('click', () => {
        this.dispatchManager.exportManifest();
      });
    }

    // Dual View Switcher
    if (this.viewBtnDonor && this.viewBtnShelter) {
      this.viewBtnDonor.addEventListener('click', () => {
        this.viewBtnDonor.classList.add('active');
        this.viewBtnShelter.classList.remove('active');
        document.querySelector('.cockpit-grid').style.gridTemplateColumns = '1.15fr 0.85fr';
      });

      this.viewBtnShelter.addEventListener('click', () => {
        this.viewBtnShelter.classList.add('active');
        this.viewBtnDonor.classList.remove('active');
        document.querySelector('.cockpit-grid').style.gridTemplateColumns = '0.85fr 1.15fr';
      });
    }

    // Modals
    const btnOpenAI = document.getElementById('btn-open-ai-modal');
    if (btnOpenAI && this.aiModal) {
      btnOpenAI.addEventListener('click', () => this.aiModal.classList.add('open'));
    }

    const btnOpenRubric = document.getElementById('btn-open-rubric-modal');
    if (btnOpenRubric && this.rubricModal) {
      btnOpenRubric.addEventListener('click', () => this.rubricModal.classList.add('open'));
    }

    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
      });
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;

      const keySamples = {
        '1': 'milk',
        '2': 'baguette',
        '3': 'strawberries',
        '4': 'chicken',
        '5': 'canned_beans'
      };

      if (keySamples[e.key]) {
        this.ocrScanner.processSample(keySamples[e.key]);
      } else if (e.key === 'd' || e.key === 'D') {
        this.btnManualDispatch.click();
      } else if (e.key === 'v' || e.key === 'V') {
        if (this.viewBtnDonor.classList.contains('active')) {
          this.viewBtnShelter.click();
        } else {
          this.viewBtnDonor.click();
        }
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
      }
    });

    // Handle URL Hash for Automated Visual Testing
    if (window.location.hash === '#test-toast') {
      setTimeout(() => {
        if (this.btnManualDispatch) this.btnManualDispatch.click();
      }, 300);
    } else if (window.location.hash === '#test-modal') {
      setTimeout(() => {
        this.openVerificationModal(SAMPLE_PACKAGES.strawberries, () => {});
      }, 300);
    } else if (window.location.hash === '#test-rubric') {
      setTimeout(() => {
        if (this.rubricModal) this.rubricModal.classList.add('open');
      }, 300);
    } else if (window.location.hash === '#test-ai') {
      setTimeout(() => {
        if (this.aiModal) this.aiModal.classList.add('open');
      }, 300);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new NutriRescueApp();
});
