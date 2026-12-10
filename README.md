# NutriRescue: Predictive Expiration & Hyperlocal Micro-Donation Router
### Router Inteligent de Salvare a Alimentelor & Logistică Reversă Frigorifică (Chișinău, Moldova)

> **Competiții**: Infomatrix International Project Contest (Cat. 01) & MoldSEF (Etapa Republicană — Clasa a XII-a R&D)  
> **Obiective de Dezvoltare Durabilă ONU**: **SDG 2** (Zero Foamete) & **SDG 12** (Consum și Producție Responsabile)  
> **Echipa de Cercetare**: `[Completați: Nume Prenume Elev 1]` (Tehnic & AI Lead) & `[Completați: Nume Prenume Elev 2]` (Cercetare, UI/UX & Economie)

---

## 🌟 Rezumat Executiv

**NutriRescue** este un sistem web client-side fără dependențe de backend, proiectat pentru a rezolva blocajul logistic din „ultimele 24 de ore” ale alimentelor perisabile din supermarketurile Republicii Moldova.

Sistemul integrează trei module ingineresti validate experimental:
1. **Scanare Optică Reală pe Client (`js/ocr-scanner.js`)**: Preprocesare prin **Otsu (1979)** și **Prag Adaptiv Integral** (eliminarea reflexiilor speculare), recunoaștere efectivă prin **Tesseract.js v5 (WASM)** și `BarcodeDetector` API, plus gardă sanitară *Human-in-the-Loop* la încredere $<85\%$.
2. **Model Cinetic Neliniear Weibull (`js/decay-engine.js`)**: Reduceri dinamice comerciale ($48\text{h}-12\text{h}$, plafonate la $85\%$), comutare automată la donație gratuită ($0\text{ MDL}$) sub $12\text{h}$ și blocare absolută pentru bio-compostare la $\le 0\text{h}$.
3. **Rutare Multi-Algoritm CC-VRP (`js/vrp-router.js`)**: Rețea georeferențiată Haversine pe coordonate reale din Chișinău, filtrare pre-rutare a cantinelor fără frigider (`Ambient`-only) și comparare interactivă între **CC-GNN**, **CC-2-Opt** și **Simulated Annealing**.

---

## 🚀 Lansare Rapidă pe Calculatorul Local

NutriRescue nu necesită `node_modules`, servere externe sau baze de date.
- **Windows (1-Click)**: Dublu-click pe `run.bat` (pornește `server.ps1` pe `http://localhost:8002/`).
- **PowerShell**: `powershell -ExecutionPolicy Bypass -File .\server.ps1`
- **Publicare Web**: Încărcați toate folderele pe GitHub și activați **GitHub Pages** conform [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md).

---

## 📊 Rezultate Experimentale Reproductibile

### 1. Benchmark Rutare Multi-Punct CC-VRP ($N = 100$ Teste, 16 Noduri Chișinău)
Reproductibil prin `powershell -ExecutionPolicy Bypass -File benchmarks/run_benchmarks.ps1` (date complete în [`benchmarks/vrp_benchmark_summary.json`](benchmarks/vrp_benchmark_summary.json)):

| Algoritm Evaluat | Distanță Medie | Economie vs. FIFO | Timp Tranzit ($24\text{ km/h}$) | Latență Medie | Abateri HACCP | Conformitate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline 0: FIFO Neoptimizat** | $83.06\text{ km}$ | — | $207.6\text{ min}$ | $3.48\text{ ms}$ | $207$ | $81.37\%$ |
| **Algoritm 1: CC-GNN** | $48.09\text{ km}$ | $-42.1\%$ | $120.2\text{ min}$ | $1.96\text{ ms}$ | **$0$** | **$100.0\%$** |
| **Algoritm 2: CC-GNN + 2-Opt** | **$41.52\text{ km}$** | **$-50.01\%$** ($-13.66\%$ vs GNN) | **$103.8\text{ min}$** | **$2.72\text{ ms}$** | **$0$** | **$100.0\%$** |
| **Algoritm 3: CC-Simulated Annealing** | $41.75\text{ km}$ | $-49.73\%$ | $104.4\text{ min}$ | $12.19\text{ ms}$ | **$0$** | **$100.0\%$** |

*Test Student pereche*: 2-Opt vs. FIFO ($t = 30.44, p < 10^{-8}$); 2-Opt vs. GNN ($t = 15.85, p < 10^{-8}$). Latență P95 pentru 2-Opt: $6.08\text{ ms} \le 25\text{ ms}$.

### 2. Validare Optică OCR (Tesseract.js v5 Offline $N = 25$ & Windows OCR $N = 50$)
- **Suite Reală `Tesseract.js v5` Offline (`benchmarks/ocr_tesseract_runner.html`, $N = 25$ etichete degradate — [`benchmarks/ocr_tesseract_summary.json`](benchmarks/ocr_tesseract_summary.json))**:
  - Imagine Brută (`Raw`) + Tesseract.js: **`72.0%` (`18/25`)** (`0/5` pe ambalaje curbate închise la culoare *CurvedMilkPouch*).
  - **Prag Adaptiv cu Auto-Polaritate + Tesseract.js**: **`84.0%` (`21/25`, `+12.0 p.p.`)** — recuperează **`100%` (`5/5`)** din *CurvedMilkPouch* și **`100%` (`5/5`)** din lunile abreviate (`JAN`–`DEC`); toate cele 4 cazuri dificile pe pungi *Kraft* au avut scor `<85%`, fiind blocate sigur de filtrul *Human-in-the-Loop*.
- **Suite `Windows.Media.Ocr` ([`benchmarks/ocr_benchmark_summary.json`](benchmarks/ocr_benchmark_summary.json), $N = 50$)**: Global Otsu = `78.0%` (`0/10` pe reflexii), **Prag Adaptiv Integral = `98.0%` (`49/50`)**.
- **Fotografii Reale de Telefon**: Folderul `benchmarks/real_photos/` este pregătit pentru testarea locală 100% offline a etichetelor reale (*Căsuța Mea*, *Franzeluța*, *Orhei-Vit*).

---

## 💰 Model Econometric Separat: ROI Magazin vs. Valoare Socială (MoldSEF)

Detaliat în [`docs/MOLDSEF_ECONOMIC_BENEFIT.md`](docs/MOLDSEF_ECONOMIC_BENEFIT.md) pentru un supermarket mediu din Chișinău ($135\text{ kg/zi}$ surplus):

| Componentă Financiară / Socială | Sumă Anuală (MDL) | Sumă Anuală (EUR) | Clasificare |
| :--- | :---: | :---: | :--- |
| Recuperare Vânzări Reduse Weibull | $+320.000\text{ MDL}$ | $+€16.220$ | Flux Direct Magazin |
| Economie Taxe Deșeuri (Legea 209/2016) | $+42.000\text{ MDL}$ | $+€2.130$ | Flux Direct Magazin |
| Deducere Fiscală Sponsorizări (Legea 306/2018) | $+84.000\text{ MDL}$ | $+€4.260$ | Flux Direct Magazin |
| Cost Operare / Găzduire SaaS | $-4.200\text{ MDL}$ | $-€213$ | Cheltuială |
| **BENEFICIU NET DIRECT MAGAZIN (Cash ROI)** | **441.800 MDL / an** | **€22.397 / an** | **Amortizare ~3.5 zile lucrătoare** |
| **VALOARE SOCIALĂ LIVRATĂ (18.000 porții)** | **540.000 MDL / an** | **€27.380 / an** | **Beneficiu Comunitar Separat** |
| **IMPACT SOCIO-ECONOMIC COMBINAT** | **981.800 MDL / an** | **€49.777 / an** | **Total Valoare Păstrată** |

---

## 📁 Structura Completă a Proiectului

```
nutrirescue/
├── index.html                               # Interfața dual-view & upload/OCR real Tesseract.js
├── README.md                                # Documentație tehnică și științifică
├── run.bat / server.ps1                     # Server local PowerShell (http://localhost:8002/)
├── css/styles.css                           # Stiluri cockpit WCAG AAA
├── js/
│   ├── app.js                               # Coordonator aplicație, mod Radar Cantine & comenzi rapide
│   ├── ocr-scanner.js                       # Otsu, Prag Adaptiv Integral, Tesseract.js v5 & BarcodeDetector
│   ├── vrp-router.js                        # 8 noduri live Chișinău, Haversine, CC-GNN, 2-Opt & SA
│   ├── decay-engine.js                      # Cinetica Weibull & plafon 85%
│   └── dispatch-manager.js                  # Alerte audio Web Audio & export borderou HACCP JSON
├── ai-transparency/
│   ├── AI_MANIFESTO.md                      # Etică AI, bariere sanitare & transparență empirică
│   ├── DATASET_CARD.md                      # Specificații CHPFB-50 & CHVRP-16
│   └── PROMPT_LOG.jsonl                     # Jurnal auditat al asistenței AI
├── benchmarks/
│   ├── run_benchmarks.ps1                   # Benchmark CC-VRP (N=100, FIFO/GNN/2-Opt/SA)
│   ├── vrp_benchmark_results.csv / .json    # Date brute și statistici t-test
│   ├── run_ocr_benchmarks.ps1               # Validare OCR (N=50 etichete pe 5 regimuri)
│   ├── ocr_benchmark_results.csv / .json    # Matrice confuzie și latențe OCR
│   └── ocr_samples/                         # Eșantioane PNG reprezentative generate pentru verificare
└── docs/
    ├── MOLDSEF_ABSTRACT_RO_EN.md            # Rezumat Șablon A (RO/EN) + 6 surse bibliografice
    ├── MOLDSEF_ECONOMIC_BENEFIT.md          # Studiu financiar cu separare Cash ROI vs. Valoare Socială
    ├── MOLDSEF_VISUAL_ANNEX.md              # Anexă vizuală cu diagramă OCR->Tesseract & tabele
    ├── JURNAL_DE_EVIDENTA_LOGBOOK.md        # Jurnal de laborator pe 11 săptămâni (Șablon B)
    ├── STAND_AND_PITCH_BILINGUAL.md         # Scripturi pitch 3 min (RO/EN), Q&A & checklist Anexa 3
    ├── POSTER_A0_PRINT.html                 # Machetă Poster A0 imprimabilă (841×1189mm, fără sigle)
    ├── HACCP_FOOD_SAFETY.md                 # Norme sanitare HACCP
    └── DEPLOYMENT_GUIDE.md                  # Ghid publicare & verificare GitHub Pages
```
