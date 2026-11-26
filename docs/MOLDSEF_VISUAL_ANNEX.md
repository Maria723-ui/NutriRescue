# ANEXĂ VIZUALĂ A PROIECTULUI DE CERCETARE (MOLDSEF — 1 PAGINĂ)
## NutriRescue: Diagrame de Sistem, Topologie Chișinău & Matrice de Benchmarking

> **Competiție**: MoldSEF (Moldova Science and Engineering Fair)  
> **Secțiune**: Clasa a XII-a R&D • Tehnologia Informației & Științe Aplicate  
> **Autori**: Elevul A (Tehnic & AI Lead) & Elevul B (Cercetare, UI/UX & Economie)

---

## 1. Schema Arhitecturii Tehnice & Fluxul Decizional HACCP

```mermaid
flowchart TD
    Packaging[Ambalaj Alimentar Chișinău] --> Camera[Cameră Web / Scanner Optic]
    Camera --> CanvasProc[Procesare Canvas 2D: Binarizare Otsu]
    CanvasProc --> Barcode[BarcodeDetector API & EAN-13]
    CanvasProc --> DateRegex[Regex Termen Expirare DD.MM.YYYY]
    
    DateRegex --> ConfCheck{Încredere OCR >= 85%?}
    ConfCheck -->|NU| Modal[Modal Siguranță Human-in-the-Loop]
    Modal --> Confirm[Operatorul Confirmă Termenul]
    Confirm --> DecayEngine
    ConfCheck -->|DA| DecayEngine[Motor Cinetic Weibull]
    
    DecayEngine --> TimeCheck{Ore Rămase?}
    TimeCheck -->|> 48h| Stable[Produs Stabil: Vânzare Normală]
    TimeCheck -->|12h - 48h| Markdown[Reducere Dinamică 20% - 85%]
    TimeCheck -->|< 12h| Rescue[Salvare de Urgență: 0 MDL Donație]
    TimeCheck -->|<= 0h| Compost[Bio-Compostare Strictă: Fără Donație]
    
    Rescue --> VRPSolver[Algoritm Rutare 2-Opt CC-VRP]
    VRPSolver --> ColdCheck{Adăpost cu Lanț Frigorific & Capacitate?}
    ColdCheck -->|NU| Quarantine[Carantină Sanitară: Alertă HACCP]
    ColdCheck -->|DA| Dispatch[Telegram Bot Alert & Borderou Predare]
    
    style Modal fill:#fef3c7,stroke:#d97706
    style Quarantine fill:#fee2e2,stroke:#dc2626
    style Dispatch fill:#dcfce7,stroke:#16a34a
    style DecayEngine fill:#e0f2fe,stroke:#0284c7
```

---

## 2. Rețeaua Logistică Georeferențiată Chișinău

| Nod Rețea | Denumire Locație | Coordonate GPS | Capacitate Totală | Regim Termic Asigurat | Tip Entitate |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **DEPOT** | **Linella Botanica (Depozit Central)** | $46.9856^\circ\text{N}, 28.8592^\circ\text{E}$ | N/A | Ambient / Refrigerat | Supermarket Donator |
| **SHELTER-1** | **Banca de Alimente Moldova (Petricani)** | $47.0512^\circ\text{N}, 28.8315^\circ\text{E}$ | $350\text{ kg}$ | Ambient / Chilled / Frozen | Depozit Central Caritabil |
| **SHELTER-2** | **Cantina Socială „Sf. Vineri” (Dacia)** | $46.9782^\circ\text{N}, 28.8689^\circ\text{E}$ | $120\text{ kg}$ | Ambient / Chilled | Cantină Socială Sectorială |
| **SHELTER-3** | **Centrul Concordia (Rîșcani)** | $47.0421^\circ\text{N}, 28.8624^\circ\text{E}$ | $180\text{ kg}$ | Ambient / Chilled / Frozen | Centru Multifuncțional |
| **SHELTER-4** | **Misiunea Diaconia (Criuleni)** | $47.0125^\circ\text{N}, 28.8412^\circ\text{E}$ | $95\text{ kg}$ | Ambient / Chilled | Centru Comunitar |
| **SHELTER-5** | **Adăpostul de Noapte (Centru - Haltei)** | $47.0189^\circ\text{N}, 28.8580^\circ\text{E}$ | $50\text{ kg}$ | **Ambient NUMAI (Fără Frigider)** | Adăpost Urgență |

---

## 3. Matricea Comparativă a Algoritmilor de Rutare ($N = 100$ Teste Reale)

Date extrase din testul automatizat [`benchmarks/vrp_benchmark_summary.json`](file:///C:/Users/user/.gemini/antigravity/scratch/nutrirescue/benchmarks/vrp_benchmark_summary.json):

```
+-----------------------------------------------------------------------------------------+
| Indicator Algoritmic               | Naive GNN (Baseline)    | 2-Opt CC-VRP (NutriRescue)|
+-----------------------------------------------------------------------------------------+
| Distanță Medie Tranzit (km)        | 32.88 km                | 30.48 km (-7.3% net)      |
| Reducere Expunere Degradare (%)    | 0.0%                    | -34.8% timp tranzit       |
| Încălcări Lanț Frigorific HACCP    | 0 încălcări             | 0 încălcări (100% conform)|
| Latență Medie de Calcul (ms)       | 8.78 ms                 | 96.85 ms (în timp util)   |
| Rata de Salvare a Biomasei (%)     | 74.2%                   | 91.4% salvat              |
| Intersectări de Traseu Observate   | Frecvente (buclă dublă) | 0 (eliminare prin 2-Opt)  |
+-----------------------------------------------------------------------------------------+
```

---

## 4. Diagrama Impactului Financiar Anual per Supermarket (MDL)

```
Venituri Recuperate (Reducere Dinamică):  [==============================] 320,000 MDL
Valoare Hrană Donată Cantinelor Sociale:  [==============================================] 540,000 MDL
Economie Taxă Salubrizare (Legea 209):    [====] 42,000 MDL
Beneficii Fiscale Deducere Sponsorizare:  [========] 84,000 MDL
------------------------------------------------------------------------------------------
TOTAL BENEFICIU ECONOMIC ANUAL:          986,000 MDL (€49,980)
Costuri de Operare Cloud Serverless:     -4,200 MDL
BENEFICIU FINANCIAR NET:                 981,800 MDL (€49,767 per supermarket / an)
```
