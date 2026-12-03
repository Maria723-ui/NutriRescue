# GHID DE APĂRARE, PREZENTARE STAND & PITCH BILINGV
## NutriRescue: Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale

> **Competiții**: MoldSEF (Etapa Republicană) & Infomatrix International Contest  
> **Secțiune**: Clasa a XII-a R&D • Tehnologia Informației & Științe Aplicate  
> **Poster A0 Imprimabil**: [`docs/POSTER_A0_PRINT.html`](POSTER_A0_PRINT.html) (deschideți în Chrome ➔ Print ➔ Save as PDF la format A0)

---

## 1. Prezentarea Orală în Limba Română (Pitch de 3 Minute — Juriul MoldSEF)

> *„Stimați membri ai juriului, bună ziua! Suntem `[Completați: Numele Dvs.]`, elevi în clasa a XII-a la `[Completați: Liceul]`, și vă prezentăm **NutriRescue** — sistemul de logistică inversă pentru salvarea alimentelor perisabile din Republica Moldova.*
>
> *În Chișinău, un singur supermarket mediu aruncă zilnic 120–180 kg de alimente perisabile din cauza blocajului din ultimele 24 de ore: coordonarea manuală cu cantinele sociale este lentă, iar respectarea lanțului frigorific HACCP este greu de garantat.*
>
> *NutriRescue rezolvă problema prin trei componente matematice și software rulate 100% pe client:*
> 1. * **Intake Optic Real cu Binarizare Adaptivă & Tesseract.js:** Cadrul de la cameră sau fotografia etichetei trece printr-un filtru de **Prag Adaptiv Integral** care elimină reflexiile speculare de pe plastic — demonstrat pe 50 de etichete că îmbunătățește acuratețea de la 78% (Otsu global) la **98.0%**. Extragerea datei rulează prin **Tesseract.js WASM** și `BarcodeDetector`, iar orice scor sub 85% blochează intrarea autonomă și cere validare umană.*
> 2. * **Cinetică Neliniară Weibull:** Între 48h și 12h aplicăm reduceri dinamice până la 85% pentru cumpărători. Sub 12 ore, produsul devine gratuit pentru cantinele sociale, iar la $\le 0$ ore donația este interzisă strict în favoarea bio-compostării.*
> 3. * **Rutare Multi-Algoritm CC-VRP pe Rețeaua Chișinăului:** Înainte de rutare, filtrăm cantinele fără frigider (precum str. Haltei sau Ciocana). Pe 100 de teste stochastice across 16 noduri reale din Chișinău, optimizatorul nostru **CC-2-Opt** (comparat cu FIFO, Greedy Nearest Neighbor și Simulated Annealing) reduce distanța cu **50.01% față de FIFO** (și cu 13.66% față de GNN, $p < 10^{-8}$), într-o latență medie de **2.72 ms** și cu **100.0% conformitate frigorifică**.*
>
> *Economic, un magazin obține un **beneficiu financiar net direct de 441.800 MDL/an** (amortizare în ~3.5 zile), livrând separat **18.000 de porții calde (valoare socială 540.000 MDL/an)** către cantinele sociale. Vă invităm să testați chiar acum scanarea și radarul CC-VRP!”*

---

## 2. English 3-Minute Pitch Script (Infomatrix Category 01)

> *"Distinguished members of the jury, good morning! We are `[Fill in Names]`, Grade 12 students, presenting **NutriRescue** — a client-side perishable expiration and hyperlocal micro-donation router engineered for retail grocers and social canteens.*
>
> *Every day, mid-sized grocery stores discard ~135 kg of edible food due to the 'last 24 hours' coordination bottleneck. Enterprise waste hardware costs €15,000+ per store, while consumer apps charge up to 40% commission without enforcing charity cold chains.*
>
> *NutriRescue solves this via three edge-native engineering modules running inside a zero-backend web app:*
> 1. * **Adaptive Optical Preprocessing + Client-Side Tesseract.js OCR:** Packaging frames undergo Summed-Area Integral Adaptive Thresholding to neutralize specular glare before **Tesseract.js v5 WASM** and `BarcodeDetector` parsing. Across 50 degraded label tests, adaptive thresholding achieved **98.0% exact date accuracy** vs. 78.0% for global Otsu under glare, backed by an `<85%` Human-in-the-Loop verification modal.*
> 2. * **Weibull Kinetic Decay Engine:** Dynamically prices retail markdowns (48h–12h, 85% cap) before switching at 12h to zero-cost shelter rescue, with a hard compost lock at expiration.*
> 3. * **Cold-Chain Constrained Multi-Algorithm VRP:** Shelters lacking certified refrigeration are strictly pre-filtered prior to optimization. Across 100 stochastic trials on a 16-node Chișinău coordinate network, **CC-2-Opt** outperformed Unconstrained FIFO, CC-GNN, and CC-Simulated Annealing — cutting distance from 83.06 km to **41.52 km (-50.01% vs. FIFO, -13.66% vs. GNN, $t=30.44, p<10^{-8}$)** in **2.72 ms** average runtime with **100.0% HACCP compliance**.*
>
> *Financially, NutriRescue generates **441,800 MDL/year (€22,397) in direct store net ROI** (~3.5-day payback) plus **540,000 MDL/year (€27,380) in delivered community meal value** (18,000 meals). We welcome your questions!"*

---

## 3. Apărare Q&A în Fața Juriului (Română)

- **Q1: De ce nu ajunge doar binarizarea Otsu pentru OCR?**  
  *Răspuns*: „Experimentul nostru pe 50 de etichete a demonstrat că Otsu global (1979) scade la 0% sub reflexii speculare neuniforme (obținând 78% global). Pragul Adaptiv Integral calculează media locală pe o fereastră alunecătoare în timp $O(1)$ per pixel și recuperează 100% din imaginile cu reflexii, urcând acuratețea reală OCR la 98%.”
- **Q2: De ce ați comparat 4 algoritmi VRP (FIFO, GNN, 2-Opt, Simulated Annealing)?**  
  *Răspuns*: „FIFO reprezintă ordinea aleatorie neoptimizată de preluare, unde 2-Opt economisește 50.01% din distanță. Față de Greedy Nearest Neighbor, 2-Opt elimină încrucișările geometrice și mai economisește 13.66% ($p < 10^{-8}$), rulând în 2.72 ms — de 4.5 ori mai rapid decât Simulated Annealing (12.19 ms) pentru aceeași calitate a traseului.”
- **Q3: Cum separați profitul magazinului de valoarea caritabilă?**  
  *Răspuns*: „Strict transparent: magazinul încasează 441.800 MDL/an net cash (vânzări dinamice + taxe evitate + deducere fiscală minus 4.200 MDL cost software), iar cantinele sociale primesc separat hrană în echivalent de 540.000 MDL/an.”

---

## 4. Checklist Dosar MoldSEF (Anexa 3)
- [ ] Completați numele reale ale echipei, profesorului coordonator și liceului în fișierele `docs/*.md` și `POSTER_A0_PRINT.html`.
- [ ] Tipăriți Rezumatul (`MOLDSEF_ABSTRACT_RO_EN.md`) în Times New Roman 12pt (max 2 pagini).
- [ ] Exportați `docs/POSTER_A0_PRINT.html` din Chrome ca PDF format A0 (fără sigle comerciale ale sponsorilor).
- [ ] Generați cod QR spre URL-ul GitHub Pages și atașați-l pe masa standului.
