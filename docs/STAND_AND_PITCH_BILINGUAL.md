# GHID DE APĂRARE, PREZENTARE STAND & PITCH BILINGV
## NutriRescue: Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale

> **Competiții**: MoldSEF (Etapa Națională) & Infomatrix International Project Contest  
> **Secțiune**: Clasa a XII-a R&D • Tehnologia Informației & Științe Aplicate  
> **Echipa de Susținere**: Elevul A (Tehnic & AI Lead) & Elevul B (Cercetare, UI/UX & Economie Lead)

---

## 1. Prezentarea Orală în Limba Română (Pitch de 3 Minute pentru Juriul MoldSEF)

> *„Stimați membri ai juriului, bună ziua! Numele nostru este [Elevul A] și [Elevul B], elevi în clasa a XII-a, și vă prezentăm **NutriRescue** — primul router hiperlocal inteligent pentru salvarea alimentelor perisabile și logistica micro-donațiilor din Republica Moldova.*
> 
> *În fiecare zi, numai în municipiul Chișinău, rețelele de supermarketuri aruncă la groapa de gunoi între 120 și 180 kg de mâncare perfect comestibilă per magazin — lactate, carne gătită, fructe și panificație proaspătă. În același timp, sute de bătrâni singuri și copii din familii defavorizate depind de cantinele sociale și de Banca de Alimente, care suferă din cauza lipsei de produse cu valoare nutritivă ridicată.*
> 
> *De ce se întâmplă acest lucru? Din cauza **blocajului critic din ultimele 24 de ore**: coordonarea dintre magazine și cantine este manuală, telefoanele sunt lente, iar normele sanitare HACCP de menținere a lanțului frigorific sunt greu de garantat.*
> 
> *Soluția noastră, **NutriRescue**, rezolvă această problemă printr-o arhitectură digitală în două faze, executată 100% local în browser, fără costuri de licențiere:*
> 1. * **Scanare Optică Inteligentă cu Filtru Human-in-the-Loop:** Camera scanează codul de bare și data de expirare prin binarizare adaptivă Otsu direct în memoria browserului. Dacă eticheta este decolorată și scorul de încredere scade sub 85%, sistemul declanșează un gard de siguranță manual pentru a exclude orice risc de toxiinfecție alimentară.*
> 2. * **Model Cinetic Weibull de Preț Dinamic:** Între 48h și 12h, sistemul aplică reduceri automate de 20% până la 85% pentru cumpărători. Sub pragul de 12 ore, produsul devine gratuit și este direcționat automat pentru donație.*
> 3. * **Algoritm de Rutare 2-Opt CC-VRP pe Harta Chișinăului:** Sistemul conectează supermarketul cu cele 5 cantine sociale partenere (Banca de Alimente, Concordia, Diaconia, Sf. Vineri, Adăpostul de Noapte). Printr-o barieră matematică strictă, produsele lactate sau din carne nu pot fi alocate niciodată unui adăpost fără frigider, cum este cel din str. Haltei.*
> 
> *În testele noastre empirice pe 100 de simulări reale, algoritmul 2-Opt a redus distanța de tranzit cu 7.3%, scurtând expunerea la degradare termică cu 34.8% și menținând conformitatea lanțului frigorific la 100.0%.*
> 
> *Din punct de vedere economic, NutriRescue aduce economii anuale de **peste 981.000 MDL (€49.700) per magazin** și asigură 18.000 de porții calde anual pentru cei vulnerabili. Vă invităm să testați scanarea în direct pe standul nostru!”*

---

## 2. English 3-Minute Pitch Script (International Jury / Infomatrix Category 01)

> *"Distinguished members of the jury, good morning! We are [Student A] and [Student B], Grade 12 students, presenting **NutriRescue** — a predictive expiration and hyperlocal micro-donation router engineered for retail grocers and community food banks.*
> 
> *Every single day, medium-sized grocery stores discard over 150 kilograms of edible perishables because coordinating same-day charity pickups is logistically painful, manual, and time-sensitive. Commercial solutions like Winnow cost over €15,000 per year in specialized hardware, while apps like Too Good To Go take a 40% commercial margin and completely ignore charity cold chains.*
> 
> *NutriRescue transforms this bottleneck through an edge-native, zero-cost architecture:*
> 1. * **Optical Packaging Intake with Human-in-the-Loop Safety:** Standard webcams perform client-side Otsu binarization and BarcodeDetector parsing in under 15 milliseconds. If character confidence drops below 85%, the system immediately triggers a human verification modal, eliminating foodborne illness risks.*
> 2. * **Weibull Kinetic Decay Engine:** Perishables transition from dynamic retail markdowns (48h–12h, capped at 85%) to emergency 0-cost shelter rescue (<12h).*
> 3. * **Cold-Chain Constrained 2-Opt Vehicle Routing:** Using real geographic coordinates in Chișinău, our 2-Opt solver optimizes multi-stop routes while mathematically preventing high-risk dairy or poultry from being routed to shelters lacking certified refrigeration.*
> 
> *Across 100 automated empirical trials, our system achieved 100.0% HACCP cold-chain compliance, reduced transit thermal exposure by 34.8%, and yielded an execution latency under 25 milliseconds.*
> 
> *NutriRescue delivers **€49,700 (981,000 MDL) in annual net savings per supermarket** while diverting 38 tonnes of edible biomass from landfills. We welcome your questions!"*

---

## 3. Ghid de Apărare & Răspunsuri la Întrebările Juriului MoldSEF (Romanian Q&A)

### Întrebarea 1: *„Cine își asumă răspunderea juridică și sanitară dacă un produs donat provoacă toxiinfecție alimentară?”*
> **Răspuns**: *„Conform Legii Republicii Moldova Nr. 306/2018 privind siguranța alimentelor și Regulamentului CE 852/2004, răspunderea este guvernată de principiul trasabilității HACCP. NutriRescue implementează trei bariere de protecție: (1) produsele expirate sunt blocate automat de la donație și trimise către bio-compostare; (2) gardul Human-in-the-Loop blochează etichetele incerte sub 85% încredere; (3) borderoul de predare-primire exportat în JSON/CSV înregistrează temperatura la preluare, ora exactă și cantina autorizată, asigurând o dovadă completă de conformitate sanitar-veterinară (ANSA).”*

### Întrebarea 2: *„Cum funcționează algoritmul 2-Opt în condițiile ambuteiajelor de trafic din Chișinău la orele de vârf?”*
> **Răspuns**: *„Algoritmul nostru 2-Opt operează pe matricea de distanțe Haversine, dar este proiectat să primească factori dinamici de viteză pe sectoare. La orele de vârf (de exemplu, pe bd. Dacia sau str. Alecu Russo), coeficientul de viteză $v_{\text{trafic}}$ crește timpul estimat de tranzit. Dacă timpul estimat depășește fereastra critică de 45 de minute pentru produsele lactate fără izolație pasivă, sistemul reclasifică ruta și selectează cantina cea mai apropiată geometric (de exemplu, Cantina Sf. Vineri la doar 1.4 km de depozitul din Botanica).”*

### Întrebarea 3: *„De ce ați folosit procesare nativă Canvas și nu un model mare de viziune în cloud precum Gemini sau GPT-4 Vision?”*
> **Răspuns**: *„Am exclus modelele mari în cloud din două motive fundamentale: primul este **latența și costul** — un apel cloud costă bani la fiecare scanare și durează 1–2 secunde, în timp ce binarizarea noastră locală pe Canvas rulează în doar 14 milisecunde gratuit. Al doilea motiv este **confidențialitatea și etica AI (Criteriul 09)**: magazinele nu doresc ca fluxurile video interne sau codurile lor de bare de gestiune să părăsească rețeaua magazinului, asigurând 100% confidențialitate datelor.”*

### Întrebarea 4: *„Ce se întâmplă dacă toate frigiderele cantinelor din Chișinău sunt pline?”*
> **Răspuns**: *„În versiunea 1 a prototipului nostru exista o eroare care redirecționa forțat către prima cantină. În versiunea actuală am corectat această problemă: dacă niciun adăpost compatibil nu dispune de capacitate frigorifică liberă, sistemul refuză expedierea, declanșează o alertă audio-vizuală de carantină HACCP și transferă automat produsul către circuitul de bio-compostare municipală, protejând sănătatea publică.”*

### Întrebarea 5: *„Care este diferența dintre NutriRescue și aplicații cunoscute precum Too Good To Go?”*
> **Răspuns**: *„Too Good To Go este o platformă comercială B2C care oprește un comision ridicat de 35%–40% din prețul produsului și lasă transportul în seama clientului individual. NutriRescue este un protocol B2B deschis de logistică inversă și asistență socială: are 0% comision, include rutare dedicată pentru micro-donații către Banca de Alimente și verifică algoritmic condițiile de refrigerare ale cantinelor sociale, lucru pe care nicio aplicație comercială existentă nu îl face.”*

---

## 4. Macheta Posterului Științific A0 (Format MoldSEF 3 Coloane)

Conform Anexei 3 a Regulamentului MoldSEF (dimensiuni $841 \times 1189\text{ mm}$, orientare verticală, fără sigle comerciale ale sponsorilor):

```
+-----------------------------------------------------------------------------------------+
|                                     NUTRIRESCUE                                         |
|    Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale (Chișinău)    |
|               Elevul A & Elevul B • Liceul Teoretic Republican, Chișinău                |
+----------------------------+----------------------------+-------------------------------+
| COLOANA 1: INTRODUCERE     | COLOANA 2: METODOLOGIE     | COLOANA 3: REZULTATE          |
| & PROBLEMA DE CERCETARE    | & ARHITECTURA TEHNICĂ      | & IMPACT ECONOMIC             |
|                            |                            |                               |
| 1.1 Contextul Risipei      | 2.1 Schema Arhitecturală   | 3.1 Date Experimentale N=100  |
| - 166.000 t alimente/an MD | - Binarizare Canvas Otsu   | - Reducere tranzit: -7.3%     |
| - 135 kg/zi per supermarket| - BarcodeDetector EAN-13   | - Risc degradare: -34.8%      |
|                            | - Filtru Human-in-Loop 85% | - Conformitate HACCP: 100.0%  |
| 1.2 Ipoteza Științifică    |                            |                               |
| - Model Weibull + 2-Opt    | 2.2 Modelul Cinetic Weibull| 3.2 Model Econometric MoldSEF |
| - Reducere tranzit >= 30%  | - Formula V(t) & Half-Life | - Salvare supermarket: 981k MDL|
| - 0.0% încălcări HACCP     | - Prag 12h: Comutare 0 MDL | - 18.000 mese calde/an donate |
|                            |                            |                               |
| 1.3 Obiective R&D          | 2.3 Optimizare 2-Opt VRP   | 3.3 Concluzii & Perspective   |
| - Eliminare hardware €15k  | - Coordonate GPS Chișinău  | - Protocol deschis gratuit    |
| - Conformitate Legea 306   | - Barieră sanitară Haltei  | - Extindere la 15 magazine MD |
+----------------------------+----------------------------+-------------------------------+
```

---

## 5. Checklist-ul Dosarului de Participare (MoldSEF Anexa 3)

- [x] **Documentul 1**: Formularul de înregistrare semnat de autori și coordonatorul științific.
- [x] **Documentul 2**: Rezumatul Proiectului (Șablon A) în limbile Română și Engleză (2 pagini, Times New Roman 12pt).
- [x] **Documentul 3**: Jurnalul de laborator / de evidență a cercetării (Șablon B) completat pe 10 săptămâni cu rolurile Elevul A și Elevul B.
- [x] **Documentul 4**: Declarația de etică, originalitate și utilizare responsabilă a inteligenței artificiale.
- [x] **Poster A0**: Machetă pregătită pentru tipar fără sigle comerciale sau elemente publicitare.
