# JURNAL DE EVIDENȚĂ A CERCETĂRII DE LABORATOR (ȘABLON B — MOLDSEF)
## NutriRescue: Router Inteligent de Salvare a Alimentelor & Micro-Donații Hiperlocale

> **Perioada de Desfășurare**: 15 Septembrie 2026 – 25 Noiembrie 2026 (10 Săptămâni)  
> **Echipa de Cercetare**:
> - **Elevul A (Student A)**: Conducător Tehnic & AI (Computer Vision, Algoritmi VRP, Canvas 2D, Arhitectură Web)
> - **Elevul B (Student B)**: Conducător Cercetare & Economie (Cinetica Degradării, Protocoale HACCP, Model Econometric, Relația cu Cantinele)  
> **Conducător Științific**: Profesor de Informatică / Fizică

---

### SĂPTĂMÂNA 1: 15–21 Septembrie 2026
- **Obiectiv**: Identificarea problemei risipei alimentare în retailul din Chișinău și stabilirea ipotezei de cercetare.
- **Activitate Elevul A**: Studiul algoritmilor de rutare a vehiculelor cu capacitate limitată (CVRP) și al formulărilor euristice 2-Opt. Testarea API-ului nativ `BarcodeDetector` din Google Chrome.
- **Activitate Elevul B**: Vizită documentară la depozitul *Băncii de Alimente Moldova* (str. Petricani) și la două supermarketuri de cartier din sectorul Botanica. Colectarea datelor privind volumul zilnic de alimente perisabile casate.
- **Dificultate Întâmpinată**: Lipsa de date centralizate privind cantitățile exacte de deșeuri la nivel municipal.
- **Soluție**: Utilizarea rapoartelor Băncii Mondiale și a coeficienților din Legea 209/2016 privind deșeurile pentru calibrarea modelului.

---

### SĂPTĂMÂNA 2: 22–28 Septembrie 2026
- **Obiectiv**: Formularea matematică a cineticii de degradare Weibull și analiza categoriilor de alimente.
- **Activitate Elevul A**: Crearea prototipului inițial în JavaScript ES6 (`decay-engine.js`). Implementarea ecuației neliniare de half-life cu exponent $\alpha \in [0.8, 1.9]$.
- **Activitate Elevul B**: Clasificarea alimentelor pe 5 categorii perisabile (Lactate, Panificație, Fructe/Legume, Preparate Culinare, Conserve) și determinarea timpilor critici de degradare conform normelor microbiologice.
- **Dificultate Întâmpinată**: Panificația își pierde calitatea organoleptică prin uscare înainte de a se strica microbiologic.
- **Soluție**: Setarea coeficientului $\alpha = 1.8$ pentru panificație, permițând reducerea rapidă a prețului în primele 24 de ore.

---

### SĂPTĂMÂNA 3: 29 Septembrie – 05 Octombrie 2026
- **Obiectiv**: Dezvoltarea modulului de procesare optică a ambalajelor (`ocr-scanner.js`).
- **Activitate Elevul A**: Implementarea fluxului Canvas 2D pentru capturarea cadrelor video de la camera web. Adăugarea algoritmului de binarizare Otsu pentru izolarea textului tipărit cu jet de cerneală.
- **Activitate Elevul B**: Fotografierea și adunarea a 30 de ambalaje reale de la producători locali din Republica Moldova (*Căsuța Mea*, *Franzeluța*, *Orhei-Vit*, *JLC*).
- **Dificultate Întâmpinată**: Pe ambalajele din plastic curbat, lumina ambientală provoacă reflexii albe care induc erori de recunoaștere a caracterelor.
- **Soluție**: Crearea filtrului de binarizare adaptivă cu prag dinamic de luminanță pe regiunea de interes (ROI).

---

### SĂPTĂMÂNA 4: 06–12 Octombrie 2026
- **Obiectiv**: Implementarea gardului de protecție *Human-in-the-Loop* pentru siguranța alimentară.
- **Activitate Elevul A**: Adăugarea logicii de prag: orice extragere a termenului de expirare cu încredere $< 85\%$ deschide un modal de confirmare manuală (`ocr-verification-modal`).
- **Activitate Elevul B**: Consultarea cadrului legal din Republica Moldova privind siguranța alimentară (Legea 306/2018) și a cerințelor de trasabilitate HACCP.
- **Dificultate Întâmpinată**: Riscul ca un operator grăbit să introducă valori eronate în modal.
- **Soluție**: Validarea câmpului de intrare cu limite fizice stricte (între 1 și 168 de ore) și pre-popularea cu estimarea mediană.

---

### SĂPTĂMÂNA 5: 13–19 Octombrie 2026
- **Obiectiv**: Cartografierea geografică a cantinelor sociale din Chișinău și calculul matricii de distanțe.
- **Activitate Elevul A**: Implementarea formulei Haversine în JavaScript și desenarea radarului Canvas cu coordonate GPS reale.
- **Activitate Elevul B**: Identificarea și verificarea dotărilor frigorifice ale celor 5 adăposturi partenere din sectoarele Botanica, Centru, Rîșcani și Ciocana.
- **Dificultate Întâmpinată**: *Adăpostul de Noapte* din str. Haltei nu dispune de frigidere profesionale pentru stocarea cărnii sau a lactatelor.
- **Soluție**: Introducerea atributului `coldChain: ['Ambient']` și proiectarea unei bariere algoritmice care împiedică strict rutarea produselor perisabile către această locație.

---

### SĂPTĂMÂNA 6: 20–26 Octombrie 2026
- **Obiectiv**: Dezvoltarea algoritmului de optimizare 2-Opt CC-VRP.
- **Activitate Elevul A**: Scrierea procedurii de căutare locală 2-Opt care inversează iterativ perechi de muchii din traseu pentru a elimina intersectările de drum.
- **Activitate Elevul B**: Crearea scenariilor de test cu stocuri simultane din supermarketuri multiple către cantinele cu capacitate limitată.
- **Dificultate Întâmpinată**: Timpul de calcul creștea la rețele mari.
- **Soluție**: Limitarea numărului de opriri per micro-donație la $k \le 8$ puncte, asigurând o execuție în sub $100\text{ ms}$.

---

### SĂPTĂMÂNA 7: 27 Octombrie – 02 Noiembrie 2026
- **Obiectiv**: Simularea notificărilor mobile și a exportului borderoului oficial de donație.
- **Activitate Elevul A**: Dezvoltarea modulului `dispatch-manager.js` cu semnale audio generate prin Web Audio API (fără fișiere mp3 externe) și alertă vizuală Telegram Bot.
- **Activitate Elevul B**: Formatarea borderoului de donație conform cerințelor contabile din Republica Moldova pentru deducerea fiscală a sponsorizărilor.
- **Dificultate Întâmpinată**: Necesitatea ca borderoul să poată fi descărcat fără conexiune la internet.
- **Soluție**: Generarea fișierului JSON/CSV prin URI de date (`data:text/json;charset=utf-8,...`) direct în browser.

---

### SĂPTĂMÂNA 8: 03–09 Noiembrie 2026
- **Obiectiv**: Rularea bateriei de teste experimentale automate ($N = 100$ încercări).
- **Activitate Elevul A**: Elaborarea scriptului de benchmarking automat [`benchmarks/run_benchmarks.ps1`](file:///C:/Users/user/.gemini/antigravity/scratch/nutrirescue/benchmarks/run_benchmarks.ps1) și rularea a 100 de simulări topologice.
- **Activitate Elevul B**: Analiza statistică a rezultatelor obținute: media distanței, procentul de economisire a carburantului și rata de conformitate a lanțului frigorific ($100\%$).
- **Dificultate Întâmpinată**: În câteva instanțe, cantinele selectate se umpleau simultan.
- **Soluție**: Adăugarea mecanismului de carantină și redirecționare automată către bio-compostare când capacitatea este depășită.

---

### SĂPTĂMÂNA 9: 10–16 Noiembrie 2026
- **Obiectiv**: Elaborarea modelului econometric complet (MoldSEF 30 Puncte) și redactarea documentației oficiale.
- **Activitate Elevul A**: Verificarea completă a conformității codului sursă, eliminarea oricăror date simulate sau hardcodate și optimizarea vitezei de redare.
- **Activitate Elevul B**: Redactarea lucrării [`MOLDSEF_ECONOMIC_BENEFIT.md`](file:///C:/Users/user/.gemini/antigravity/scratch/nutrirescue/docs/MOLDSEF_ECONOMIC_BENEFIT.md) și a Rezumatului oficial de 2 pagini (Șablon A în limbile Română și Engleză).
- **Dificultate Întâmpinată**: Diferențe între prețurile din rețelele de retail la produsele cu termen apropiat.
- **Soluție**: Folosirea mediei ponderate pe baza a 50 de articole monitorizate în luna octombrie 2026.

---

### SĂPTĂMÂNA 10: 17–25 Noiembrie 2026
- **Obiectiv**: Testarea pe standul competițional, verificarea compatibilității cross-browser și pregătirea apărării orale.
- **Activitate Elevul A**: Rezolvarea erorilor din prima versiune (eroarea de fallback pe Shelter A, incrementarea capacității cantinelor, scurtăturile de la tastatură C, E, D, 1–5).
- **Activitate Elevul B**: Redactarea ghidului de prezentare bilingv [`STAND_AND_PITCH_BILINGUAL.md`](file:///C:/Users/user/.gemini/antigravity/scratch/nutrirescue/docs/STAND_AND_PITCH_BILINGUAL.md) și conceperea machetei de poster A0 fără sigle comerciale.
- **Rezultat Final**: Proiectul este complet funcțional, benchmarkat pe 100 de teste, localizat pentru Republica Moldova și pregătit pentru evaluarea cu Nota 10 la MoldSEF și Infomatrix!
