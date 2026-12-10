# NutriRescue: Ghid de Publicare pe GitHub & Verificare Post-Upload

> **Destinație**: **GitHub Pages** (HTTPS gratuit, funcțional pe telefon, tabletă sau laptop la standul competițional)

---

## ⚠️ Regula Critică de Upload pe GitHub (Fără Git instalat)

Când încărcați prin interfața web GitHub (*Add file → Upload files*), **NU trageți tot folderul proiectului deodată**, deoarece browserul poate omite subfolderele (`js/`, `ai-transparency/`). Urmați încărcarea ordonată de mai jos și **verificați la final** că `js/` și `ai-transparency/` conțin fișierele noi!

### Pasul 1: Creați sau deschideți repository-ul `nutrirescue` pe GitHub
- Asigurați-vă că repository-ul este **Public**.

### Pasul 2: Încărcați fișierele pe grupe exacte
1. **Rădăcina (`/`):** `index.html`, `README.md`, `run.bat`, `server.ps1`
2. **Subfolder `css/`:** deschideți `/css` pe GitHub (sau redenumiți calea `css/styles.css` la upload)
3. **Subfolder `js/` (ESENȚIAL!):** încărcați toate cele 5 fișiere:
   - `js/app.js`
   - `js/decay-engine.js`
   - `js/dispatch-manager.js`
   - `js/ocr-scanner.js` *(trebuie să includă `Tesseract` și `applyBinarizationToImageData`)*
   - `js/vrp-router.js` *(trebuie să includă `CHIȘINĂU_SHELTERS` și `optimizeMultiStopBatch`)*
4. **Subfolder `ai-transparency/`:** `AI_MANIFESTO.md`, `DATASET_CARD.md`, `PROMPT_LOG.jsonl`
5. **Subfolder `vendor/tesseract/`:** `tesseract.min.js`, `worker.min.js`, `core/` (`tesseract-core-simd-lstm.wasm.js`, `tesseract-core-lstm.wasm.js`, etc.), `lang/` (`eng.traineddata.gz`) — asigură OCR **100% offline** fără Wi-Fi!
6. **Subfolder `benchmarks/`:** `run_benchmarks.ps1`, `vrp_benchmark_results.csv`, `vrp_benchmark_summary.json`, `run_ocr_benchmarks.ps1`, `ocr_benchmark_results.csv`, `ocr_benchmark_summary.json`, `ocr_tesseract_runner.html`, `ocr_tesseract_results.csv`, `ocr_tesseract_summary.json` (plus `ocr_samples/` și `real_photos/`)
7. **Subfolder `docs/`:** toate documentele MoldSEF + `POSTER_A0_PRINT.html`

> **Alternativă Recomandată (Zero Greșeli):** Instalați gratuit **GitHub Desktop** ([desktop.github.com](https://desktop.github.com/)). Copiați folderul `nutrirescue` în repository-ul local, iar GitHub Desktop detectează și sincronizează automat **100% din toate subfolderele** cu un singur click pe **Commit** → **Push origin**!

---

## Verificare Rapidă După Upload (Test obligatoriu de 30 secunde)

1. Deschideți linkul live **GitHub Pages**: `https://<nume-utilizator>.github.io/nutrirescue/`
2. Verificați că interfața afișează produse în **Română** și **MDL** (*Lapte „Căsuța Mea”*, *Cantina Sfânta Vineri*, *Banca de Alimente Moldova*) — dacă vedeți `$4.80` sau *St. Jude Kitchen*, înseamnă că subfolderul `js/` nu s-a actualizat!
3. Apăsați butonul **„📍 Radar Cantine Sociale”** și verificați că apare bara interactivă cu algoritmii **CC-GNN / CC-2-Opt / Simulated Annealing** și ruta desenată pe hartă.
4. Apăsați butonul **„🖼 Încarcă Etichetă (PNG/JPG)”** și testați cu o imagine din `benchmarks/ocr_samples/` pentru a confirma extragerea reală OCR prin **Tesseract.js**.
