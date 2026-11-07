/**
 * NutriRescue: Optical Packaging & Date-Stamp OCR Intake Engine
 * Supports live camera stream or instant packaging presets with confidence scoring.
 * Implements strict Human-in-the-Loop verification if confidence < 85%.
 */

export const SAMPLE_PACKAGES = {
  milk: {
    id: 'ITEM-001',
    name: 'Organic Whole Milk (1 Gallon)',
    category: 'dairy',
    barcode: '078742351829',
    originalPrice: 4.80,
    hoursRemaining: 8, // <12h -> Emergency Rescue
    coldChain: 'Chilled',
    shelfLifeHours: 168,
    icon: '🥛',
    ocrConfidence: 94,
    dateStamp: 'BB: 08/NOV/2026'
  },

  baguette: {
    id: 'ITEM-002',
    name: 'Artisan Sourdough Baguette',
    category: 'bakery',
    barcode: '024105882103',
    originalPrice: 3.50,
    hoursRemaining: 6, // <12h -> Emergency Rescue
    coldChain: 'Ambient',
    shelfLifeHours: 48,
    icon: '🥖',
    ocrConfidence: 98,
    dateStamp: 'EXP: 08/NOV 18:00'
  },

  strawberries: {
    id: 'ITEM-003',
    name: 'Fresh Organic Strawberries (1 lb)',
    category: 'produce',
    barcode: '033383001248',
    originalPrice: 4.99,
    hoursRemaining: 18, // 12-48h -> Dynamic Markdown
    coldChain: 'Chilled',
    shelfLifeHours: 96,
    icon: '🍓',
    ocrConfidence: 78, // Low confidence trigger for Human-in-the-loop!
    dateStamp: 'BEST: 09/NOV'
  },

  chicken: {
    id: 'ITEM-004',
    name: 'Prepared Roasted Rotisserie Chicken',
    category: 'prepared',
    barcode: '091204918201',
    originalPrice: 8.99,
    hoursRemaining: 4, // <12h -> Emergency Rescue
    coldChain: 'Chilled',
    shelfLifeHours: 48,
    icon: '🍗',
    ocrConfidence: 96,
    dateStamp: 'USE BY: 08/NOV 14:00'
  },

  canned_beans: {
    id: 'ITEM-005',
    name: 'Organic Black Beans (15 oz Can)',
    category: 'canned',
    barcode: '011110829104',
    originalPrice: 1.69,
    hoursRemaining: 720, // >48h -> Stable
    coldChain: 'Ambient',
    shelfLifeHours: 8760,
    icon: '🥫',
    ocrConfidence: 99,
    dateStamp: 'BB: 15/DEC/2027'
  }
};

export class OcrScanner {
  constructor(canvasElement, videoElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.video = videoElement;
    this.isStreaming = false;
    this.onItemScanned = options.onItemScanned || (() => {});
    this.onLowConfidence = options.onLowConfidence || (() => {});

    this.scanInterval = null;
  }

  async startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'environment' },
        audio: false
      });
      this.video.srcObject = stream;
      await this.video.play();
      this.isStreaming = true;
      this.startReticleAnimation();
      return true;
    } catch (err) {
      console.warn('Camera stream unavailable, defaulting to simulated OCR packaging preset.', err);
      this.startReticleAnimation();
      return false;
    }
  }

  stopCamera() {
    if (this.video && this.video.srcObject) {
      this.video.srcObject.getTracks().forEach(t => t.stop());
      this.video.srcObject = null;
    }
    this.isStreaming = false;
  }

  startReticleAnimation() {
    let offset = 0;
    const animate = () => {
      if (!this.canvas) return;
      const w = this.canvas.width = this.canvas.parentElement.clientWidth;
      const h = this.canvas.height = this.canvas.parentElement.clientHeight;
      const ctx = this.ctx;

      ctx.clearRect(0, 0, w, h);

      // Draw green scanning laser line inside reticle
      const rw = 220;
      const rh = 90;
      const rx = (w - rw) / 2;
      const ry = (h - rh) / 2;

      offset = (offset + 1.5) % rh;

      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#10B981';
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.moveTo(rx, ry + offset);
      ctx.lineTo(rx + rw, ry + offset);
      ctx.stroke();

      ctx.shadowBlur = 0;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  /**
   * Ingests a packaging sample and passes it through OCR confidence analysis
   */
  processSample(sampleKey) {
    const rawItem = SAMPLE_PACKAGES[sampleKey];
    if (!rawItem) return;

    // Check Human-in-the-Loop Threshold (< 85%)
    if (rawItem.ocrConfidence < 85) {
      this.onLowConfidence(rawItem, (verifiedHours) => {
        const itemCopy = { ...rawItem, hoursRemaining: verifiedHours, ocrConfidence: 99 };
        this.onItemScanned(itemCopy);
      });
    } else {
      this.onItemScanned({ ...rawItem });
    }
  }
}
