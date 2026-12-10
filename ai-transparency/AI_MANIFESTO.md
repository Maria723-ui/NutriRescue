# NutriRescue — Manifest de Transparență AI & Siguranță Alimentară

> **Competiții**: MoldSEF (Moldova Science & Engineering Fair) & Infomatrix International Contest  
> **Secțiune**: Clasa a XII-a Advanced R&D • Software Development & Cognitive Logistics  
> **Aliniere Legislativă**: Legea Republicii Moldova Nr. 306/2018 privind siguranța alimentelor, Regulamentul CE 852/2004 (HACCP), Recomandarea UNESCO privind Etica AI (2021), GDPR Articolul 9.

---

## 1. Filosofia Etică: Protecția Sănătății Publice în Distribuția Alimentelor

Implementarea automatizării și a recunoașterii optice în lanțul de redistribuire a alimentelor perisabile implică o responsabilitate sanitară critică: confundarea unei date de expirare (de ex. `03.12` citit eronat ca `08.12` din cauza reflexiei sau cernelii decolorate) poate provoca toxiinfecții alimentare grave.

De aceea, NutriRescue **nu utilizează modele generative „black-box” în cloud** în producție și impune trei bariere deterministe în codul sursă (`js/ocr-scanner.js`, `js/decay-engine.js`, `js/vrp-router.js`):

1. **Filtru Sanitar Human-in-the-Loop ($< 85\%$ Scor Încredere)**: Orice extragere OCR prin `Tesseract.js v5` cu scor de încredere sub $85\%$ sau cu format de dată nerecunoscut blochează introducerea autonomă și obligă operatorul uman să valideze fizic termenul.
2. **Barieră Matematică de Compost ($\le 0\text{h}$)**: Produsele expirate ($t \ge t_{\text{exp}}$) sunt blocate definitiv de la donație și marcate strict pentru bio-compostare.
3. **Barieră Frigorifică HACCP în Rutare (CC-VRP)**: Algoritmii CC-GNN, 2-Opt și Simulated Annealing filtrează **înainte de rutare** orice cantină socială fără refrigerare certificată (`Ambient`-only, precum str. Haltei sau Ciocana). Dacă niciun frigider compatibil nu are capacitate liberă, sistemul declară carantină sanitară și nu efectuează fallback nesigur.

---

## 2. Pipeline Optic Real & Formule Matematice Implementate

### A. Preprocesare Optică & Recunoaștere OCR pe Client (`js/ocr-scanner.js`)
Fluxul real executat în memoria browserului:
$$\text{Cadru / Imagine} \xrightarrow{\text{ROI Luminanță}} \text{Prag Adaptiv Integral / Otsu (1979)} \xrightarrow{\text{WASM}} \text{Tesseract.js v5} + \text{BarcodeDetector} \xrightarrow{\text{Regex}} \text{Validare } \ge 85\%$$

### B. Cinetica de Degradare Nelinieară Weibull (`js/decay-engine.js`)
$$V(t) = V_0 \cdot \left(\frac{\max(0, t_{\text{exp}} - t)}{T_{\text{shelf}}}\right)^\alpha, \quad \alpha \in [0.8, 1.9]$$
$$\text{Discount} = \min\left(85\%, \max\left(20\%, \left(1 - \frac{V(t)}{V_0}\right) \times 100\%\right)\right)$$

### C. Distanță Geodezică Haversine & Optimizare CC-VRP (`js/vrp-router.js`)
Calculată între depozitul din Chișinău și cele 8–16 noduri ale rețelei prin formula Haversine ($R = 6371\text{ km}$), urmată de inversarea perechilor de muchii **2-Opt** ($\Delta D < 0$) sau acceptare probabilistică **Simulated Annealing** ($P = e^{-\Delta D / T}$).

---

## 3. Rezultate Empirice Reale Arhivate (Zero Date Simulate Fictive)

### Benchmark Rutare CC-VRP ($N = 100$ Teste, 16 Noduri Chișinău — `benchmarks/vrp_benchmark_summary.json`)
| Algoritm Comparat | Distanță Medie | Latență Medie | Încălcări HACCP | Conformitate | Economie vs. FIFO |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline 0: FIFO Neoptimizat** | $83.06\text{ km}$ | $3.48\text{ ms}$ | $207$ | $81.37\%$ | — |
| **Algoritm 1: CC-GNN** | $48.09\text{ km}$ | $1.96\text{ ms}$ | $0$ | $100.0\%$ | $-42.1\%$ |
| **Algoritm 2: CC-GNN + 2-Opt** | **$41.52\text{ km}$** | **$2.72\text{ ms}$** | **$0$** | **$100.0\%$** | **$-50.01\%$ ($-13.66\%$ vs GNN)** |
| **Algoritm 3: CC-Simulated Annealing** | $41.75\text{ km}$ | $12.19\text{ ms}$ | $0$ | $100.0\%$ | $-49.73\%$ |

### Benchmark Validare Optică OCR (`Tesseract.js v5` Offline $N = 25$ & `Windows.Media.Ocr` $N = 50$)
| Pipeline Optic Evaluat | Acuratețe Exactă | Observație Critică pe Regimuri |
| :--- | :---: | :--- |
| **Tesseract.js v5 Offline — Imagine Brută (`N=25`)** | $72.0\%$ ($18/25$) | $0/5$ pe ambalaje curbate închise (*CurvedMilkPouch*) |
| **Tesseract.js v5 Offline — Prag Adaptiv Auto-Polaritate (`N=25`)** | **$84.0\%$ ($21/25$, $+12.0\text{ p.p.}$)** | **$5/5$ ($100\%$) pe *CurvedMilkPouch* & abrevieri luni**; $4$ cazuri *Kraft* neclare blocate sigur la $<85\%$ |
| **Windows.Media.Ocr — Binarizare Globală Otsu (`N=50`)** | $78.0\%$ ($39/50$) | Eșuează ($0/10$) sub gradient puternic de reflexie |
| **Windows.Media.Ocr — Prag Adaptiv Integral (`N=50`)** | **$98.0\%$ ($49/50$)** | Recuperează $100\%$ imaginile cu reflexie |

---

## 4. Declarația de Originalitate & Utilizare Responsabilă a Asistenților AI

Arhitectura algoritmică, selecția modelelor cinetice, topologia geografică a Chișinăului, validarea experimentală și analiza economică reprezintă munca originală a echipei de elevi. Utilizarea asistenței AI în faza de generare de schelet de cod și documentație a fost verificată uman și înregistrată transparent în `ai-transparency/PROMPT_LOG.jsonl`.
