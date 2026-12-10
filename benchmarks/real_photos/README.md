# Real Smartphone Moldovan Packaging Photos (`benchmarks/real_photos/`)

1. Place **15–30 real smartphone photos** of Moldovan retail packages (*Căsuța Mea*, *Franzeluța*, *Orhei-Vit*) showing printed expiration dates (`DD.MM.YYYY` / `EXP:` / `BB:`) into this folder.
2. Open NutriRescue (`index.html`) and click **"🖼 Încarcă Etichetă (PNG/JPG)"** to run each photo through the offline **Polarity-Aware Adaptive Thresholding + `Tesseract.js v5` WASM** pipeline (`0 bytes` uploaded to cloud).
3. You can also run `benchmarks/ocr_tesseract_runner.html` to verify the automated 25-label offline `Tesseract.js v5` suite (`72.0%` Raw → `84.0%` Adaptive, `+12.0 pp` gain).
