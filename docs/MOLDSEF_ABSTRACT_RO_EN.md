# REZUMATUL PROIECTULUI DE CERCETARE (ȘABLON A — MOLDSEF)
## NutriRescue: Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale bazat pe Cinetica Weibull, Prag Adaptiv OCR și Optimizare 2-Opt / SA CC-VRP

**Categoria**: Științe Aplicate & Tehnologia Informației (Clasa a XII-a R&D)  
**Autor 1 (Tehnic & AI Lead)**: `[Completați: Nume Prenume Elev 1]`  
**Autor 2 (Cercetare, UI/UX & Economie)**: `[Completați: Nume Prenume Elev 2]`  
**Conducător Științific**: `[Completați: Nume Prenume Profesor]`  
**Instituția**: `[Completați: Numele Liceului, Chișinău, Republica Moldova]`

---

### 1. SCOPUL LUCRĂRII
Prezenta lucrare proiectează, implementează și validează experimental un sistem digital integrat de logistică inversă și redistribuire perisabilă pentru supermarketurile și cantinele sociale din Republica Moldova. Sistemul rezolvă blocajul logistic din „ultimele 24 de ore” ale alimentelor perisabile prin combinarea binarizare-OCR locale pe client (`Otsu / Prag Adaptiv Integral + Tesseract.js v5 + BarcodeDetector`), a modelării cinetice neliniare Weibull a prețului și a rutării multi-punct cu restricții frigorifice HACCP (CC-GNN, 2-Opt și Simulated Annealing).

### 2. IPOTEZA ȘTIINȚIFICĂ
$$\mathcal{H}_1: \text{Filtrarea prealabilă a nodurilor incompatibile frigorific asociată cu optimizarea CC-VRP (2-Opt și Simulated Annealing)}$$
$$\text{reduce distanța de tranzit și durata expunerii termice urbane cu } \ge 30\% \text{ față de alocarea secvențială FIFO neoptimizată}$$
$$\text{(și îmbunătățește ruta CC-GNN), menține } 0.0\% \text{ abateri HACCP la o latență } \le 25\text{ ms/rută,}$$
$$\text{iar preprocesarea prin Prag Adaptiv Integral atinge o acuratețe OCR } \ge 95\% \text{ sub reflexii speculare.}$$

### 3. METODOLOGIE & ARHITECTURĂ TEHNICĂ
1. **Intake Optic și Preprocesare pe Client (`js/ocr-scanner.js`)**:
   - Calculul binar al imaginii ROI prin **Prag Otsu (1979)** și **Prag Adaptiv Integral (Summed-Area Table)** pentru eliminarea reflexiilor speculare de pe ambalaje.
   - Recunoaștere efectivă de text și coduri de bare pe client prin **Tesseract.js v5 (WASM)** și API-ul nativ `BarcodeDetector`, urmată de expresii regulate deterministe pentru extragerea datei (`DD.MM.YYYY`).
   - Gardă *Human-in-the-Loop*: orice extracție cu încredere $< 85\%$ sau format ambiguu deschide obligatoriu modalul de validare umană.
2. **Motorul Cinetic Weibull (`js/decay-engine.js`)**:
   - Valoarea reziduală: $V(t) = V_0 \cdot \left(\frac{\max(0, t_{\text{exp}} - t)}{T_{\text{shelf}}}\right)^\alpha$, $\alpha \in [0.8, 1.9]$.
   - Faza $48\text{h}-12\text{h}$: reduceri dinamice plafonate la $85\%$; $\le 12\text{h}$: donație $0\text{ MDL}$; $\le 0\text{h}$: bio-compostare strictă (donație blocată).
3. **Rutare Frigorifică Multi-Algoritm CC-VRP (`js/vrp-router.js`)**:
   - Matrice geodezică Haversine pe **16 noduri din Chișinău**. Cantinele fără refrigerare (`Ambient`-only) sunt eliminate *înainte* de rutare; la capacitate zero, produsul intră în carantină sanitară.
   - Compară **Baseline 0 (FIFO)**, **CC-GNN**, **CC-2-Opt** (cu evaluare $\Delta D$ în $O(1)$) și **CC-Simulated Annealing** ($P = e^{-\Delta D/T}$).

### 4. REZULTATE EXPERIMENTALE ($N = 100$ VRP & $N = 50$ OCR)
- **Benchmark CC-VRP ($N = 100$ teste pe 16 noduri Chișinău)**:
  - Distanța medie a scăzut de la **$83.06\text{ km}$ (FIFO)** și **$48.09\text{ km}$ (CC-GNN)** la **$41.52\text{ km}$ (CC-2-Opt, $-50.01\%$ vs. FIFO, $-13.66\%$ vs. GNN; $t = 30.44, p < 10^{-8}$)** și **$41.75\text{ km}$ (CC-SA)**.
  - Durata medie a tranzitului urban ($24\text{ km/h}$) a scăzut proporțional cu $-50.01\%$ (de la $207.6\text{ min}$ la $103.8\text{ min}$).
  - **Conformitate HACCP**: $100.0\%$ ($0$ abateri față de $207$ încălcări în FIFO nefiltrat). **Latență 2-Opt**: **$2.72\text{ ms}$** (P95: $6.08\text{ ms} \le 25\text{ ms}$).
- **Validare Optică OCR ($N = 50$ etichete pe 5 regimuri)**: Binarizarea Otsu globală a obținut $78.0\%$ ($0\%$ sub reflexii puternice), iar **Pragul Adaptiv Integral** a atins **$98.0\%$ ($49/50$)**, singurul caz ambiguu fiind captat de filtrul *Human-in-the-Loop*.

### 5. IMPACT ECONOMIC & CONCLUZII
Pentru un supermarket mediu din Chișinău ($135\text{ kg/zi}$ surplus), NutriRescue generează un **beneficiu financiar net direct pentru magazin de 441.800 MDL/an** (amortizare ~3.5 zile la cost cloud 4.200 MDL/an) și livrează separat **18.000 de porții calde (valoare socială 540.000 MDL/an)** către cantinele sociale — un impact socio-economic combinat de **981.800 MDL/an (€49.777/an)**.

### 6. BIBLIOGRAFIE ȘI SURSE DE REFERINȚĂ
1. Croes, G. A. (1958). *A Method for Solving Traveling-Salesman Problems*. Operations Research, 6(6), 791–812. (Algoritmul 2-Opt).
2. Kirkpatrick, S., Gelatt, C. D., & Vecchi, M. P. (1983). *Optimization by Simulated Annealing*. Science, 220(4598), 671–680.
3. Otsu, N. (1979). *A Threshold Selection Method from Gray-Level Histograms*. IEEE Transactions on Systems, Man, and Cybernetics, 9(1), 62–66.
4. Labuza, T. P., & Riboh, D. (1982). *Theory and Application of Arrhenius Kinetics to the Prediction of Nutrient Losses in Foods*. Food Technology, 36(10), 66–74.
5. UNEP (2024). *Food Waste Index Report 2024*. United Nations Environment Programme (SDG 12.3 & coeficient $\text{CO}_2\text{e}$).
6. Parlamentul Republicii Moldova (2018). *Legea Nr. 306/2018 privind siguranța alimentelor* & *Regulamentul (CE) Nr. 852/2004 (HACCP)*.

---
---

# RESEARCH PROJECT ABSTRACT (TEMPLATE A — MOLDSEF ENGLISH VERSION)
## NutriRescue: Predictive Expiration & Hyperlocal Micro-Donation Router Using Weibull Decay, Adaptive OCR & 2-Opt / SA CC-VRP

**Category**: Applied Computer Science & Software Engineering (Grade 12 R&D)  
**Author 1 (Tech & AI Lead)**: `[Fill in: Student A Full Name]`  
**Author 2 (Research, UI/UX & Economics)**: `[Fill in: Student B Full Name]`  
**Scientific Advisor**: `[Fill in: Advisor Full Name]`  
**Institution**: `[Fill in: High School Name, Chișinău, Republic of Moldova]`

---

### 1. RESEARCH OBJECTIVE
This project designs, implements, and empirically validates an integrated reverse-logistics and perishable redistribution platform for supermarkets and social canteens in the Republic of Moldova. It eliminates the "last 24 hours" spoilage bottleneck by unifying client-side adaptive optical binarization (`Otsu / Integral Adaptive Thresholding + Tesseract.js v5 + BarcodeDetector`), Weibull dynamic markdown curves, and cold-chain constrained multi-stop routing (`CC-GNN`, `CC-2-Opt`, and `CC-Simulated Annealing`).

### 2. TESTABLE SCIENTIFIC HYPOTHESIS
$$\mathcal{H}_1: \text{Pre-filtering cold-chain ineligible nodes combined with 2-Opt and Simulated Annealing CC-VRP optimization}$$
$$\text{reduces multi-stop transit distance and thermal exposure time by } \ge 30\% \text{ vs. unconstrained FIFO dispatch}$$
$$\text{(and improves beyond Greedy Nearest Neighbor), enforces } 0.0\% \text{ HACCP violations within } \le 25\text{ ms latency,}$$
$$\text{while integral adaptive thresholding achieves } \ge 95\% \text{ exact date-extraction accuracy across glare degradation.}$$

### 3. METHODOLOGY & ARCHITECTURE
1. **Optical Client Intake (`js/ocr-scanner.js`)**: ROI preprocessing via **Otsu (1979)** and **Summed-Area Integral Adaptive Thresholding** feeds directly into **Tesseract.js v5 (WASM)** and `BarcodeDetector` API, followed by deterministic regex date parsing (`DD.MM.YYYY`) and a mandatory $<85\%$ Human-in-the-Loop verification modal.
2. **Weibull Kinetic Decay (`js/decay-engine.js`)**: $V(t) = V_0 \cdot (\max(0, t_{\text{exp}}-t)/T_{\text{shelf}})^\alpha$ governs commercial markdowns (48h–12h, 85% cap), humanitarian dispatch (<12h, 0 MDL), and bio-composting lock ($\le 0\text{h}$).
3. **Cold-Chain Multi-Algorithm VRP (`js/vrp-router.js`)**: Computes Haversine distances across a 16-node Chișinău network, excluding `Ambient`-only shelters *before* routing and comparing **Unconstrained FIFO**, **CC-GNN**, **CC-2-Opt** ($O(1)$ precomputed matrix $\Delta D$), and **CC-Simulated Annealing**.

### 4. EXPERIMENTAL RESULTS ($N = 100$ VRP & $N = 50$ OCR)
- **VRP Suite ($N=100$)**: Mean distance dropped from **83.06 km (FIFO)** and **48.09 km (CC-GNN)** to **41.52 km (CC-2-Opt, -50.01% vs. FIFO, -13.66% vs. GNN; paired $t = 30.44, p < 10^{-8}$)** and **41.75 km (CC-SA)**. Urban transit time at 24 km/h dropped proportionally by -50.01% (207.6 to 103.8 min). Cold-chain violations fell from **207 (FIFO)** to **0 (100.0% HACCP)** at **2.72 ms** mean 2-Opt latency (P95 = 6.08 ms $\le 25\text{ ms}$).
- **OCR Validation ($N=50$)**: Global Otsu achieved 78.0% (0/10 under severe specular glare), whereas **Local Adaptive Thresholding + OCR achieved 98.0% (49/50)**, with the single blurred edge case intercepted safely by the Human-in-the-Loop guardrail.

### 5. ECONOMIC & SOCIAL IMPACT
For a mid-sized Chișinău supermarket (135 kg/day surplus), NutriRescue delivers **441,800 MDL/year (€22,397) in direct store net cash ROI** (~3.5-day payback on 4,200 MDL SaaS hosting) alongside **540,000 MDL/year (€27,380) in community social meal value** (18,000 warm meals) — a combined socio-economic benefit of **981,800 MDL/year (€49,777)**.

### 6. REFERENCES
1. Croes, G. A. (1958). *A Method for Solving Traveling-Salesman Problems*. Operations Research, 6(6), 791–812.
2. Kirkpatrick, S., Gelatt, C. D., & Vecchi, M. P. (1983). *Optimization by Simulated Annealing*. Science, 220(4598), 671–680.
3. Otsu, N. (1979). *A Threshold Selection Method from Gray-Level Histograms*. IEEE Trans. Systems, Man, and Cybernetics, 9(1), 62–66.
4. Labuza, T. P., & Riboh, D. (1982). *Theory and Application of Arrhenius Kinetics to Nutrient Losses in Foods*. Food Technology, 36(10), 66–74.
5. UNEP (2024). *Food Waste Index Report 2024*. United Nations Environment Programme (SDG 12.3).
6. Republic of Moldova Law No. 306/2018 on Food Safety & EU Regulation (EC) No. 852/2004 (HACCP).
