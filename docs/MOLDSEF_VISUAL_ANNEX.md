# ANEXĂ VIZUALĂ A PROIECTULUI DE CERCETARE (MOLDSEF — 1 PAGINĂ)
## NutriRescue: Flux Optic Real, Topologie Chișinău & Matrice Empirică de Benchmarking

> **Competiție**: MoldSEF (Moldova Science and Engineering Fair)  
> **Secțiune**: Clasa a XII-a R&D • Tehnologia Informației & Științe Aplicate  
> **Autori**: `[Completați: Nume Prenume Elev 1]` & `[Completați: Nume Prenume Elev 2]`

---

## 1. Schema Arhitecturii Tehnice & Fluxul Decizional OCR + HACCP

```mermaid
flowchart TD
    Packaging[Ambalaj Alimentar Chișinău] --> Capture[Cameră Web / Upload Etichetă PNG]
    Capture --> Preproc[Preprocesare Canvas 2D: Otsu & Prag Adaptiv Integral]
    Preproc --> Barcode[BarcodeDetector API EAN-13]
    Preproc --> TessOCR[Motor Recunoaștere OCR: Tesseract.js v5 WASM]
    TessOCR --> DateRegex[Parser Regex Termen Expirare DD.MM.YYYY]
    Barcode --> DecayEngine
    
    DateRegex --> ConfCheck{Încredere OCR >= 85% & Dată Validă?}
    ConfCheck -->|NU| Modal[Modal Siguranță Human-in-the-Loop]
    Modal --> Confirm[Operatorul Confirmă Termenul]
    Confirm --> DecayEngine
    ConfCheck -->|DA| DecayEngine[Motor Cinetic Weibull]
    
    DecayEngine --> TimeCheck{Ore Rămase?}
    TimeCheck -->|> 48h| Stable[Produs Stabil: Preț Normal]
    TimeCheck -->|12h - 48h| Markdown[Reducere Dinamică 20% - 85%]
    TimeCheck -->|0h - 12h| Rescue[Salvare Urgență: 0 MDL Donație]
    TimeCheck -->|<= 0h| Compost[Bio-Compostare Strictă: Donație Interzisă]
    
    Rescue --> FilterCold[Filtrare Pre-Rutare: Eliminare Noduri Fără Frigider]
    FilterCold --> VRPSolver[Optimizare CC-VRP: GNN / 2-Opt / Simulated Annealing]
    VRPSolver --> CapCheck{Există Adăpost Compatibil?}
    CapCheck -->|NU| Quarantine[Carantină Sanitară: Alertă HACCP]
    CapCheck -->|DA| Dispatch[Alertă Telegram & Borderou Predare JSON]
    
    style Modal fill:#fef3c7,stroke:#d97706
    style Quarantine fill:#fee2e2,stroke:#dc2626
    style Dispatch fill:#dcfce7,stroke:#16a34a
    style TessOCR fill:#e0f2fe,stroke:#0284c7
```

---

## 2. Benchmark Rutare CC-VRP ($N = 100$ Teste, 16 Noduri Chișinău — `benchmarks/vrp_benchmark_summary.json`)

| Algoritm Evaluat | Distanță Medie (km) | Economie vs. FIFO | Timp Tranzit (24 km/h) | Latență Medie | Abateri HACCP |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline 0: FIFO Neoptimizat** | $83.06\text{ km}$ | — | $207.6\text{ min}$ | $3.48\text{ ms}$ | $207$ ($81.37\%$) |
| **Algoritm 1: CC-GNN** | $48.09\text{ km}$ | $-42.1\%$ | $120.2\text{ min}$ | $1.96\text{ ms}$ | **$0$ ($100.0\%$)** |
| **Algoritm 2: CC-GNN + 2-Opt** | **$41.52\text{ km}$** | **$-50.01\%$ ($-13.66\%$ vs GNN)** | **$103.8\text{ min}$** | **$2.72\text{ ms}$** | **$0$ ($100.0\%$)** |
| **Algoritm 3: CC-Simulated Annealing** | $41.75\text{ km}$ | $-49.73\%$ | $104.4\text{ min}$ | $12.19\text{ ms}$ | **$0$ ($100.0\%$)** |

*(Validare statistică pereche: $t = 30.44, p < 10^{-8}$ pentru 2-Opt vs. FIFO; $t = 15.85, p < 10^{-8}$ pentru 2-Opt vs. GNN).*

---

## 3. Validare Optică OCR pe 5 Regimuri de Degradare ($N = 50$ Etichete — `benchmarks/ocr_benchmark_summary.json`)

| Regim Optică Packaging ($10$ per regim) | Imagine Brută (Raw) | Binarizare Globală Otsu (1979) | Prag Adaptiv Integral Local + OCR |
| :--- | :---: | :---: | :---: |
| **Print Curat (CleanPrint)** | $100\%$ | $100\%$ | **$100\%$** |
| **Contrast Scăzut (LowContrast)** | $100\%$ | $100\%$ | **$100\%$** |
| **Zgomot Granular (SpeckledNoise)** | $90\%$ | $90\%$ | **$90\%$** *(1 captat de guardrail)* |
| **Înclinare Perspectivă ($\pm 3.5^\circ$)** | $100\%$ | $100\%$ | **$100\%$** |
| **Gradient Specular Reflexie (GlareGradient)** | $100\%$ | $0\%$ *(eșec binarizare globală)* | **$100\%$** *(recuperat complet)* |
| **TOTAL ($N = 50$ Etichete)** | **$98.0\%$** | **$78.0\%$** | **$98.0\%$ ($49/50$, $0$ erori autonome)** |

---

## 4. Separarea Impactului Financiar Direct vs. Valoare Socială (Chișinău, 1 Supermarket / An)

```
PIOLON A — BENEFICIU FINANCIAR DIRECT MAGAZIN (NET CASH ROI):
  Vânzări Reduse Weibull (Faza 48h-12h):   [====================] +320,000 MDL
  Deducere Fiscală Sponsorizări (L.306):   [=====]                + 84,000 MDL
  Economie Taxe Deșeuri (L.209, 38t):      [===]                  + 42,000 MDL
  Cost Operare Server / Mentenanță:        [-]                    -  4,200 MDL
  ----------------------------------------------------------------------------
  NET CASH ROI MAGAZIN:                    441,800 MDL/an (€22,397) • Payback ~3.5 zile

PILON B — VALOARE SOCIALĂ LIVRATĂ COMUNITĂȚII (SEPARATĂ):
  18.000 Porții Calde Donate Cantinelor:   [=================================] 540,000 MDL/an (€27,380)

IMPACT SOCIO-ECONOMIC COMBINAT TOTAL:      981,800 MDL/an (€49,777 per supermarket)
```
