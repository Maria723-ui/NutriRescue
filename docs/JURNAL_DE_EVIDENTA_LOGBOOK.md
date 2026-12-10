# JURNAL DE EVIDENȚĂ A CERCETĂRII DE LABORATOR (ȘABLON B — MOLDSEF)
## NutriRescue: Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale

> **Perioada de Desfășurare**: 15 Septembrie 2026 – 03 Decembrie 2026 (11 Săptămâni)  
> **Echipa de Cercetare**:
> - **Autor 1 (`[Completați: Nume Prenume Elev 1]`)**: Conducător Tehnic & AI (Computer Vision, Tesseract.js, Algoritmi VRP, Benchmarking)
> - **Autor 2 (`[Completați: Nume Prenume Elev 2]`)**: Conducător Cercetare & Economie (Cinetica Degradării, Protocoale HACCP, Model Econometric, UX & Cantine)  
> **Conducător Științific**: `[Completați: Nume Prenume Profesor]` • `[Completați: Liceul, Chișinău]`

---

### SĂPTĂMÂNA 1: 15–21 Septembrie 2026
- **Obiectiv**: Identificarea blocajului logistic al risipei alimentare în Chișinău și definirea ipotezei.
- **Autor 1**: Studiu comparativ asupra algoritmilor de rutare cu capacitate limitată (CVRP), euristicii 2-Opt (Croes 1958) și Simulated Annealing (Kirkpatrick 1983).
- **Autor 2**: Documentarea activității cantinelor sociale din Chișinău (*Banca de Alimente*, *Sfânta Vineri*, *Concordia*) și analiza pierderilor zilnice din supermarketuri ($120-180\text{ kg/zi}$).
- **Decizie**: Utilizarea normelor din Legea 306/2018 și Legea 209/2016 pentru dimensionarea sistemului.

### SĂPTĂMÂNA 2: 22–28 Septembrie 2026
- **Obiectiv**: Formularea modelului cinetic Weibull în `js/decay-engine.js`.
- **Autor 1**: Implementarea funcției neliniare $V(t)$ cu exponenți $\alpha \in [0.8, 1.9]$ și praguri de comutare ($48\text{h} \rightarrow 12\text{h} \rightarrow 0\text{h}$).
- **Autor 2**: Parametrizarea celor 5 categorii alimentare perisabile și stabilirea plafonului unic de reducere la $85\%$.

### SĂPTĂMÂNA 3: 29 Septembrie – 05 Octombrie 2026
- **Obiectiv**: Proiectarea modulului optic pe client (`js/ocr-scanner.js`).
- **Autor 1**: Implementarea algoritmului exact Otsu (1979) de maximizare a varianței inter-clase pe histogramă și integrarea API-ului `BarcodeDetector`.
- **Autor 2**: Achiziția și fotografierea ambalajelor locale (*Căsuța Mea*, *Franzeluța*, *Orhei-Vit*) în condiții de iluminare variate.

### SĂPTĂMÂNA 4: 06–12 Octombrie 2026
- **Obiectiv**: Implementarea mecanismului *Human-in-the-Loop* ($< 85\%$ încredere).
- **Autor 1**: Crearea modalului interactiv `ocr-verification-modal` cu blocare autonomă la scor scăzut sau format de dată nerecunoscut.
- **Autor 2**: Validarea fluxului conform Regulamentului CE 852/2004 (HACCP) și legislației naționale.

### SĂPTĂMÂNA 5: 13–19 Octombrie 2026
- **Obiectiv**: Cartografierea rețelei de cantine sociale din Chișinău prin coordonate GPS și formulă Haversine.
- **Autor 1**: Codificarea rețelei georeferențiate în `js/vrp-router.js` și desenarea radarului Canvas 2D.
- **Autor 2**: Identificarea cantinelor cu și fără lanț frigorific (*Adăpostul de Noapte Haltei* și *Cantina Ciocana* — `Ambient`-only).

### SĂPTĂMÂNA 6: 20–26 Octombrie 2026
- **Obiectiv**: Implementarea algoritmilor CC-GNN, 2-Opt și Simulated Annealing.
- **Autor 1**: Construirea matricii precalculate de distanțe Haversine pentru evaluarea $\Delta D$ în $O(1)$ și adăugarea căutării stochastice Simulated Annealing.
- **Autor 2**: Testarea scenarilor cu mai multe opriri simultan și validarea barierii frigorifice pre-rutare.

### SĂPTĂMÂNA 7: 27 Octombrie – 02 Noiembrie 2026
- **Obiectiv**: Notificări mobile și borderouri contabile (`js/dispatch-manager.js`).
- **Autor 1**: Implementarea alertelor audio prin Web Audio API (fără fișiere externe) și exportul JSON local.
- **Autor 2**: Structurarea borderoului de predare conform cerințelor fiscale ale Legii 306/2018.

### SĂPTĂMÂNA 8: 03–09 Noiembrie 2026
- **Obiectiv**: Corectarea erorilor funcționale din Versiunea 1.
- **Autor 1**: Eliminarea erorii de fallback pe Shelter A, introducerea carantinei sanitare, blocarea expedierii produselor stabile sau expirate și implementarea scurtăturilor C, E, D, 1–5.
- **Autor 2**: Auditarea interfeței bilingve și verificarea sincronizării între valorile monetare în MDL și greutățile în kilograme.

### SĂPTĂMÂNA 9: 10–16 Noiembrie 2026
- **Obiectiv**: Construirea studiului economic MoldSEF și a documentației oficiale.
- **Autor 2**: Redactarea studiului [`docs/MOLDSEF_ECONOMIC_BENEFIT.md`](MOLDSEF_ECONOMIC_BENEFIT.md) și a Rezumatului Șablon A (`MOLDSEF_ABSTRACT_RO_EN.md`).
- **Autor 1**: Scrierea ghidului de publicare pe GitHub Pages și verificarea structurii offline.

### SĂPTĂMÂNA 10: 17–25 Noiembrie 2026
- **Obiectiv**: Auditul intermediar și identificarea discrepanțelor experimentale.
- **Analiză Critică**: La evaluarea #2 s-a constatat necesitatea integrării unui motor OCR efectiv în browser (binarizarea singură nu extrage caractere!), adăugarea celui de-al 3-lea algoritm (Simulated Annealing) în benchmark, filtrarea pre-rutare a adăposturilor `Ambient` în scriptul PowerShell și separarea contabilă a ROI-ului direct al magazinului față de valoarea meselor sociale.

### SĂPTĂMÂNA 11: 26 Noiembrie – 03 Decembrie 2026 (Iterația Finală R&D)
- **Activitate Autor 1**:
  - Integrarea **Tesseract.js v5 (WASM)** și încărcarea reală a fotografiilor de etichete în `js/ocr-scanner.js`, plus implementarea **Pragului Adaptiv Integral** rezistent la reflexii.
  - Refacerea completă a `benchmarks/run_benchmarks.ps1` ($N=100$ pe 16 noduri Chișinău, 4 metode: FIFO, CC-GNN, CC-2-Opt, CC-SA, latență 2.72 ms, $t = 30.44, p < 10^{-8}$) și crearea `benchmarks/run_ocr_benchmarks.ps1` ($N=50$ etichete, $98.0\%$ acuratețe adaptivă vs. $78.0\%$ Otsu global).
  - Transformarea comutatorului *Radar Cantine Sociale* într-un panou interactiv funcțional multi-stop cu selecție de algoritm și descărcare de stoc.
- **Activitate Autor 2**:
  - Separarea clară a beneficiului net al magazinului (**441.800 MDL/an**) de valoarea meselor donate comunității (**540.000 MDL/an**), adăugarea bibliografiei științifice (6 referințe), eliminarea modalelor de auto-notare din interfață și generarea posterului imprimabil A0 (`docs/POSTER_A0_PRINT.html`).

---

### SĂPTĂMÂNA 12: 04–10 Decembrie 2026 (Optimizarea Finală pentru Nota 10)
- **Activitate Autor 1**:
  - Împachetarea completă **100% offline a motorului `Tesseract.js v5` WASM** + `eng.traineddata.gz` în `vendor/tesseract/` (zero dependențe CDN pentru prezentarea la stand fără Wi-Fi) și extinderea `tessedit_char_whitelist` la toate literele `A–Z` pentru lunile `JAN–DEC`.
  - Implementarea **Pragului Adaptiv cu Auto-Polaritate** (`isDarkBg = overallMean < 130`) și rularea suitei reale `Tesseract.js v5` (`benchmarks/ocr_tesseract_runner.html`, $N = 25$): acuratețea a crescut de la **$72.0\%$ (Raw)** la **$84.0\%$ ($+12.0\text{ p.p.}$)**, recuperând **$100\%$ ($5/5$)** din ambalajele curbate întunecate (*CurvedMilkPouch*).
  - Actualizarea `optimizeMultiStopBatch()` în `js/vrp-router.js` pentru **alocare sensibilă la inventarul activ** (selectează strict cantinele necesare pentru greutatea lotului `<12h`) și adăugarea stilurilor CSS `.tag-compost` și `.shelter-card.full`.
- **Activitate Autor 2**:
  - Crearea folderului `benchmarks/real_photos/` pentru testarea fotografiilor făcute cu telefonul și actualizarea ghidului de publicare GitHub cu folderul `vendor/tesseract/`.
