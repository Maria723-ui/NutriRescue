/**
 * NutriRescue: Optical Packaging Intake & Expiration Date Engine
 * Integrates exact Otsu (1979) / Local Adaptive Canvas 2D thresholding,
 * real Tesseract.js v5 client-side OCR recognition, native BarcodeDetector API,
 * deterministic regular expression date parsing, and Human-in-the-Loop (<85%) validation.
 * Localized for the Republic of Moldova (MDL currency & metric weights).
 */

export const SAMPLE_PACKAGES = {
  milk: {
    id: 'ITEM-001',
    name: 'Lapte Integral 2.5% „Căsuța Mea” (1.0 L)',
    category: 'dairy',
    barcode: '4840003001245',
    originalPrice: 19.50,
    weightKg: 1.03,
    hoursRemaining: 7,
    coldChain: 'Chilled',
    shelfLifeHours: 168,
    icon: '🥛',
    ocrConfidence: 96,
    dateStamp: 'EXP: 04.12.2026'
  },

  baguette: {
    id: 'ITEM-002',
    name: 'Pâine Artizanală de Grâu „Franzeluța” (0.5 kg)',
    category: 'bakery',
    barcode: '4840012004512',
    originalPrice: 9.00,
    weightKg: 0.50,
    hoursRemaining: 5,
    coldChain: 'Ambient',
    shelfLifeHours: 48,
    icon: '🥖',
    ocrConfidence: 98,
    dateStamp: 'EXP: 03.12.2026'
  },

  strawberries: {
    id: 'ITEM-003',
    name: 'Căpșuni Proaspete Locale (0.5 kg)',
    category: 'produce',
    barcode: '4840034008910',
    originalPrice: 45.00,
    weightKg: 0.50,
    hoursRemaining: 16,
    coldChain: 'Chilled',
    shelfLifeHours: 96,
    icon: '🍓',
    ocrConfidence: 78, // Triggers <85% Human-in-the-Loop verification modal
    dateStamp: 'BEST: 04.12.2026'
  },

  chicken: {
    id: 'ITEM-004',
    name: 'Pui Rumenit la Cuptor cu Mirodenii (1.2 kg)',
    category: 'prepared',
    barcode: '4840056002134',
    originalPrice: 88.00,
    weightKg: 1.20,
    hoursRemaining: 3,
    coldChain: 'Chilled',
    shelfLifeHours: 48,
    icon: '🍗',
    ocrConfidence: 97,
    dateStamp: 'EXP: 03.12.2026'
  },

  canned_beans: {
    id: 'ITEM-005',
    name: 'Mazăre Verde Conservată „Orhei-Vit” (400g)',
    category: 'canned',
    barcode: '4840078009123',
    originalPrice: 18.50,
    weightKg: 0.40,
    hoursRemaining: 720,
    coldChain: 'Ambient',
    shelfLifeHours: 8760,
    icon: '🥫',
    ocrConfidence: 99,
    dateStamp: 'BB: 15.12.2027'
  }
};

export class OcrScanner {
  constructor(canvasElement, videoElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', { willReadFrequently: true });
    this.video = videoElement;
    this.isStreaming = false;
    this.onItemScanned = options.onItemScanned || (() => {});
    this.onLowConfidence = options.onLowConfidence || (() => {});
    this.onTelemetryUpdate = options.onTelemetryUpdate || (() => {});
    this.onOcrResult = options.onOcrResult || (() => {});

    this.animFrameId = null;
    this.barcodeDetector = null;
    this.lastUploadedImage = null;
    this.useAdaptiveThreshold = true;
    this.tesseractWorker = null;
    this.initBarcodeDetector();
  }

  async initBarcodeDetector() {
    if ('BarcodeDetector' in window) {
      try {
        const supported = await window.BarcodeDetector.getSupportedFormats();
        if (supported && supported.length > 0) {
          this.barcodeDetector = new window.BarcodeDetector({
            formats: ['ean_13', 'upc_a', 'code_128', 'qr_code']
          });
        }
      } catch (e) {
        console.warn('BarcodeDetector API note:', e);
      }
    }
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
      this.lastUploadedImage = null;
      this.startProcessingLoop();
      return true;
    } catch (err) {
      console.warn('Camera stream unavailable; using Canvas binarization preview & file upload.', err);
      this.isStreaming = false;
      this.startProcessingLoop();
      return false;
    }
  }

  stopCamera() {
    if (this.video && this.video.srcObject) {
      this.video.srcObject.getTracks().forEach(t => t.stop());
      this.video.srcObject = null;
    }
    this.isStreaming = false;
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
  }

  /**
   * Exact Otsu (1979) inter-class variance maximization threshold on 256-bin histogram
   */
  computeOtsuThreshold(grayArray) {
    const hist = new Int32Array(256);
    for (let i = 0; i < grayArray.length; i++) hist[grayArray[i]]++;

    const total = grayArray.length;
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];

    let sumB = 0;
    let wB = 0;
    let maxVar = -1;
    let threshold = 128;

    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (wB === 0) continue;
      const wF = total - wB;
      if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      const varBetween = wB * wF * (mB - mF) * (mB - mF);
      if (varBetween > maxVar) {
        maxVar = varBetween;
        threshold = t;
      }
    }
    return threshold;
  }

  /**
   * Integral-image adaptive thresholding (handles uneven glare gradients)
   */
  applyBinarizationToImageData(imgData, w, h, useAdaptive = true) {
    const data = imgData.data;
    const n = w * h;
    const gray = new Uint8Array(n);

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      gray[p] = Math.round(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
    }

    if (!useAdaptive) {
      const thr = this.computeOtsuThreshold(gray);
      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        const val = gray[p] <= thr ? 0 : 255;
        data[i] = data[i + 1] = data[i + 2] = val;
      }
      return;
    }

    // Fast summed-area table (integral image) for local mean-C thresholding
    const integral = new Int32Array((w + 1) * (h + 1));
    const stride = w + 1;
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      for (let x = 0; x < w; x++) {
        rowSum += gray[y * w + x];
        integral[(y + 1) * stride + (x + 1)] = integral[y * stride + (x + 1)] + rowSum;
      }
    }

    const r = 12;
    const overallMean = integral[h * stride + w] / n;
    const isDarkBg = overallMean < 130;
    const cBias = isDarkBg ? 1.12 : 0.88;

    for (let y = 0; y < h; y++) {
      const y1 = Math.max(0, y - r);
      const y2 = Math.min(h - 1, y + r);
      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - r);
        const x2 = Math.min(w - 1, x + r);
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);
        const sum = integral[(y2 + 1) * stride + (x2 + 1)]
                  - integral[y1 * stride + (x2 + 1)]
                  - integral[(y2 + 1) * stride + x1]
                  + integral[y1 * stride + x1];
        const isForeground = isDarkBg
          ? (gray[y * w + x] * count > sum * cBias)
          : (gray[y * w + x] * count < sum * cBias);
        const val = isForeground ? 0 : 255;
        const idx = (y * w + x) * 4;
        data[idx] = data[idx + 1] = data[idx + 2] = val;
      }
    }
  }

  startProcessingLoop() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    let scanLineY = 60;
    let scanDirection = 1;

    const processFrame = async () => {
      if (!this.canvas) return;
      const ctx = this.ctx;
      const w = this.canvas.width = this.canvas.parentElement ? this.canvas.parentElement.clientWidth : 480;
      const h = this.canvas.height = this.canvas.parentElement ? this.canvas.parentElement.clientHeight : 260;

      const startTime = performance.now();

      if (this.isStreaming && this.video.readyState >= 2) {
        ctx.drawImage(this.video, 0, 0, w, h);
        const roiX = Math.round(w * 0.15);
        const roiY = Math.round(h * 0.25);
        const roiW = Math.round(w * 0.70);
        const roiH = Math.round(h * 0.50);

        try {
          const imgData = ctx.getImageData(roiX, roiY, roiW, roiH);
          this.applyBinarizationToImageData(imgData, roiW, roiH, this.useAdaptiveThreshold);
          ctx.putImageData(imgData, roiX, roiY);

          if (this.barcodeDetector) {
            const barcodes = await this.barcodeDetector.detect(this.canvas);
            if (barcodes.length > 0) {
              this.matchBarcodeToInventory(barcodes[0].rawValue);
            }
          }
        } catch (e) {
          // Cross-origin frame protection
        }
      } else if (this.lastUploadedImage) {
        // Render binarized uploaded food packaging image
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(this.lastUploadedImage, 0, 0, w, h);
      } else {
        // Standby optical radar grid
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 30) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += 30) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
      }

      // Laser Reticle Sweep
      scanLineY += 2.0 * scanDirection;
      if (scanLineY > h * 0.75) scanDirection = -1;
      if (scanLineY < h * 0.25) scanDirection = 1;

      ctx.save();
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#10B981';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, scanLineY);
      ctx.lineTo(w * 0.85, scanLineY);
      ctx.stroke();
      ctx.restore();

      const latencyMs = Math.max(1, Math.round(performance.now() - startTime));
      this.onTelemetryUpdate({
        preprocessMs: latencyMs,
        isStreaming: this.isStreaming,
        ocrAvailable: typeof window.Tesseract !== 'undefined'
      });

      this.animFrameId = requestAnimationFrame(processFrame);
    };

    this.animFrameId = requestAnimationFrame(processFrame);
  }

  /**
   * Real Client-Side OCR Recognition on an HTMLImageElement or active Canvas ROI
   * Uses Tesseract.js v5 (WASM) after Otsu/Adaptive binarization + BarcodeDetector API
   */
  async scanImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = async () => {
          const procCanvas = document.createElement('canvas');
          procCanvas.width = Math.min(800, img.width);
          procCanvas.height = Math.round((img.height / img.width) * procCanvas.width);
          const pCtx = procCanvas.getContext('2d', { willReadFrequently: true });
          pCtx.drawImage(img, 0, 0, procCanvas.width, procCanvas.height);

          const imgData = pCtx.getImageData(0, 0, procCanvas.width, procCanvas.height);
          this.applyBinarizationToImageData(imgData, procCanvas.width, procCanvas.height, true);
          pCtx.putImageData(imgData, 0, 0);

          this.lastUploadedImage = procCanvas;
          const result = await this.runOcrOnCanvas(procCanvas, file.name);
          resolve(result);
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /**
   * Captures current live canvas ROI frame and runs real Tesseract.js OCR
   */
  async captureAndRunRealOcr() {
    if (!this.canvas) return null;
    const snap = document.createElement('canvas');
    snap.width = this.canvas.width;
    snap.height = this.canvas.height;
    snap.getContext('2d').drawImage(this.canvas, 0, 0);
    return this.runOcrOnCanvas(snap, 'Cadru Cameră Live');
  }

  async runOcrOnCanvas(targetCanvas, sourceLabel = 'Scanner') {
    const t0 = performance.now();
    let recognizedText = '';
    let ocrConfidence = 0;
    let engineUsed = 'Offline Fallback';

    // 1. Try BarcodeDetector first
    if (this.barcodeDetector) {
      try {
        const codes = await this.barcodeDetector.detect(targetCanvas);
        if (codes.length > 0) {
          this.matchBarcodeToInventory(codes[0].rawValue);
        }
      } catch (e) { /* Ignore */ }
    }

    // 2. Run local offline Tesseract.js v5 WASM OCR when loaded
    if (typeof window.Tesseract !== 'undefined') {
      engineUsed = 'Tesseract.js v5 Offline (WASM) + Prag Adaptiv';
      try {
        if (!this.tesseractWorker) {
          this.tesseractWorker = await window.Tesseract.createWorker('eng', 1, {
            workerPath: './vendor/tesseract/worker.min.js',
            corePath: './vendor/tesseract/core',
            langPath: './vendor/tesseract/lang',
            gzip: true
          });
          await this.tesseractWorker.setParameters({
            tessedit_char_whitelist: '0123456789./-:ABCDEFGHIJKLMNOPQRSTUVWXYZ '
          });
        }
        const res = await this.tesseractWorker.recognize(targetCanvas);
        recognizedText = (res.data.text || '').trim();
        ocrConfidence = Math.round(res.data.confidence || 0);
      } catch (e) {
        console.warn('Tesseract execution note:', e);
      }
    }

    const ocrLatencyMs = Math.round(performance.now() - t0);
    const parsedDate = OcrScanner.parseDateString(recognizedText);

    // Estimate hours remaining from extracted date (or default uncertain intake)
    let estimatedHours = 18;
    if (parsedDate) {
      const targetDt = new Date(parsedDate.year, parsedDate.monthNum - 1, parsedDate.day, 23, 59);
      const diffHours = Math.round((targetDt.getTime() - Date.now()) / (1000 * 60 * 60));
      estimatedHours = Number.isFinite(diffHours) ? Math.max(-24, diffHours) : 18;
    } else {
      // Unparseable date forces Human-in-the-Loop safety guardrail (<85%)
      ocrConfidence = Math.min(ocrConfidence || 62, 74);
    }

    const scannedItem = {
      id: `OCR-${Date.now().toString().slice(-4)}`,
      name: parsedDate
        ? `Lot Scanat (${sourceLabel.slice(0, 22)}) [${parsedDate.rawMatch}]`
        : `Etichetă Neclară (${sourceLabel.slice(0, 22)})`,
      category: 'dairy',
      barcode: 'OCR-EXTRACTED',
      originalPrice: 28.00,
      weightKg: 0.85,
      hoursRemaining: estimatedHours,
      coldChain: 'Chilled',
      shelfLifeHours: 144,
      icon: '📷',
      ocrConfidence,
      dateStamp: parsedDate ? parsedDate.rawMatch : (recognizedText.slice(0, 20) || 'NEIDENTIFICAT')
    };

    this.onOcrResult({
      engineUsed,
      recognizedText,
      parsedDate: parsedDate ? parsedDate.rawMatch : null,
      ocrConfidence,
      ocrLatencyMs
    });

    this.triggerIntake(scannedItem);
    return scannedItem;
  }

  matchBarcodeToInventory(barcode) {
    const matched = Object.values(SAMPLE_PACKAGES).find(p => p.barcode === barcode);
    if (matched) this.triggerIntake(matched);
  }

  /**
   * Enforces the strict Human-in-the-Loop <85% safety threshold before ledger insertion
   */
  triggerIntake(item) {
    if (item.ocrConfidence < 85) {
      this.onLowConfidence(item, (confirmedHours) => {
        const verifiedItem = {
          ...item,
          hoursRemaining: confirmedHours,
          ocrConfidence: 100,
          humanVerified: true
        };
        this.onItemScanned(verifiedItem);
      });
    } else {
      this.onItemScanned({ ...item, humanVerified: false });
    }
  }

  static parseDateString(text) {
    if (!text) return null;
    const clean = text.trim().toUpperCase();
    const match = clean.match(/(?:EXP|BB|BEST|VALABIL|DATA|USE BY)?[:\s]*(\d{1,2})\s*[\/\.\-]\s*(\d{1,2}|[A-Z]{3})\s*[\/\.\-]?\s*(\d{2,4})?/i);
    if (!match) return null;

    const monthsMap = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
    const mRaw = match[2].toUpperCase();
    const monthNum = /^\d+$/.test(mRaw) ? parseInt(mRaw, 10) : (monthsMap[mRaw] || 12);
    let year = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
    if (year < 100) year += 2000;

    return {
      day: parseInt(match[1], 10),
      month: mRaw,
      monthNum,
      year,
      rawMatch: match[0].trim()
    };
  }
}
