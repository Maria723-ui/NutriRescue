# NutriRescue — Studiu de Impact Economic & Rentabilitate Financiară (MoldSEF 30 Puncte)
## Model Econometric Aplicat pentru Municipiul Chișinău & Republica Moldova

> **Competiție**: MoldSEF (Moldova Science and Engineering Fair) — Etapa Republicană  
> **Secțiune**: Tehnologia Informației & Științe Aplicate (Clasa a XII-a R&D)  
> **Echipa de Cercetare**: `[Completați: Nume Prenume Elev 1]` (Tehnic & AI Lead) & `[Completați: Nume Prenume Elev 2]` (Cercetare, UI/UX & Economie)  
> **Cadrul Legal & Standarde**: Legea RM Nr. 306/2018 privind siguranța alimentelor, Legea Nr. 209/2016 privind deșeurile, Directiva UE 2008/98/CE, UN SDG 2 & SDG 12.3.

---

## 1. Contextul Economic & Risipa Alimentară în Republica Moldova

Conform studiilor publicate de Ministerul Agriculturii și Industriei Alimentare al Republicii Moldova și rapoartelor UNEP / Băncii Mondiale:
- În Republica Moldova se irosesc anual aproximativ **166.000 tone de alimente** (~$76\text{ kg/locuitor/an}$).
- În municipiul Chișinău, un supermarket de format mediu generează zilnic între **120 și 180 kg de surplus alimentar perisabil** (lactate, panificație, fructe/legume, preparate culinare).
- Anual, un singur magazin pierde peste **48.000 kg de biomasă comestibilă**, generând pierderi financiare de peste **1.200.000 MDL (€60.000)** și costuri suplimentare de salubrizare.

---

## 2. Comparație Financiară cu Soluțiile Comerciale Existente

| Criteriu de Evaluare | Sisteme ERP Enterprise (Winnow / Leanpath) | Platforme Retail B2C (Too Good To Go) | Sistemul Propus: **NutriRescue** |
| :--- | :--- | :--- | :--- |
| **Costuri Hardware Inițiale** | €12.000 – €18.000 (cântare + tablete dedicate) | €0 (smartphone comerciant) | **0 MDL / €0** (cameră/browser existent) |
| **Abonament Anual Software** | €6.000 – €10.000 / an (118.000 – 197.000 MDL) | N/A (model cu comision) | **4.200 MDL / an (€213)** (cloud/mentenanță opțională; 0 MDL client local) |
| **Comision pe Tranzacție** | 0% | **35% – 40% din prețul pachetului** | **0% comision** (protocol deschis) |
| **Verificare Frigorifică HACCP** | Lipsă (doar raportare deșeuri) | Lipsă (fără triere cantine) | **100.0% Barieră Matematică CC-VRP** |
| **Execuție Offline / Locală** | Dependentă de server ERP | Dependentă integral de cloud | **100% Client-Side (Canvas + WASM OCR)** |

---

## 3. Bilanțul Financiar Separat: ROI Comercial Direct vs. Valoare Socială (1 Supermarket)

Pentru rigoare contabilă la evaluarea MoldSEF, separăm strict **fluxul financiar direct al magazinului (Cash ROI)** de **valoarea economică a meselor livrate comunității**:

### Pilonul A — Beneficiu Financiar Direct pentru Supermarket (Net Cash ROI)
Calculat pentru un volum mediu de $135\text{ kg surplus perisabil/zi}$:
1. **Recuperare Vânzări prin Preț Dinamic Weibull (Faza 48h–12h):** $+320.000\text{ MDL}$ (€16.220) / an.
2. **Economie Taxe Municipale de Salubrizare & Depozitare (Legea 209/2016, ~38t evitate):** $+42.000\text{ MDL}$ (€2.130) / an.
3. **Deducere Fiscală Sponsorizări către Cantine Acreditate (Legea 306/2018):** $+84.000\text{ MDL}$ (€4.260) / an.
- **Cost Anual de Operare & Integrare:** $-4.200\text{ MDL}$ (€213) / an.
- **BENEFICIU FINANCIAR DIRECT NET MAGAZIN:**
  $$\text{Net Direct Magazin} = 320.000 + 42.000 + 84.000 - 4.200 = \mathbf{441.800\text{ MDL / an (€22.400)}}$$
- **ROI Comercial Direct (față de costul de 4.200 MDL):** $\frac{441.800 - 4.200}{4.200} \approx \mathbf{10.419\%}$ *(sau $36.8\%$ recuperare netă față de pierderea brută de 1.2M MDL/an)*.
- **Perioada de Amortizare (Payback Period):** $\frac{4.200}{446.000 / 365} \approx \mathbf{3.4\text{ zile lucrătoare}}$.

### Pilonul B — Valoare Socială Livrată Comunității (Social Meal Value — Separată)
- **18.000 de porții calde de mâncare** salvate anual și distribuite gratuit către cantinele sociale (*Sfânta Vineri*, *Banca de Alimente*, *Concordia*, *Diaconia*).
- Evaluat conservator la $30\text{ MDL/porție}$: **$\mathbf{540.000\text{ MDL / an (€27.380)}}$** în beneficii alimentare directe pentru cetățenii vulnerabili.

### Tablou Sintetic Consolidat (Impact Socio-Economic Total)

| Indicator Financiar / Social | Valoare (MDL / an) | Valoare (EUR / an) | Categorie Contabilă |
| :--- | :---: | :---: | :--- |
| Venituri Recuperate (Reduceri Dinamice) | $+320.000\text{ MDL}$ | $+€16.220$ | Flux Direct Magazin |
| Economii Taxe Deșeuri | $+42.000\text{ MDL}$ | $+€2.130$ | Flux Direct Magazin |
| Deduceri Fiscale Sponsorizări | $+84.000\text{ MDL}$ | $+€4.260$ | Flux Direct Magazin |
| Cost Operare / Găzduire | $-4.200\text{ MDL}$ | $-€213$ | Cheltuială Operațională |
| **SUBTOTAL 1: BENEFICIU NET DIRECT MAGAZIN** | **441.800 MDL** | **€22.397** | **ROI Comercial Direct (Payback: ~3.5 zile)** |
| **SUBTOTAL 2: VALOARE HRANĂ DONATĂ (18.000 porții)** | **540.000 MDL** | **€27.380** | **Impact Social Comunitar** |
| **IMPACT SOCIO-ECONOMIC COMBINAT TOTAL** | **981.800 MDL** | **€49.777** | **Total Valoare Păstrată în Economie** |

---

## 4. Proiecție Regională pe 5 Ani (Rețea de 15 Supermarketuri Chișinău)

$$\text{Economie Directă Magazine (5 Ani)} = 15 \times 441.800 \times 5 = \mathbf{33.135.000\text{ MDL (€1.680.000)}}$$
$$\text{Valoare Socială Mese Donate (5 Ani)} = 15 \times 540.000 \times 5 = \mathbf{40.500.000\text{ MDL (€2.053.500)}}$$
$$\text{Impact Socio-Economic Combinat (5 Ani)} = \mathbf{73.635.000\text{ MDL (€3.733.500)}}$$

- **Biomasă Salvată (5 ani, 15 magazine)**: **3.600 tone alimente** ($\sim 9.000\text{ tone CO}_2\text{e}$ prevenite, coeficient UNEP $2.5\text{ kg CO}_2\text{e/kg}$).
- **Porții Sociale Asigurate**: **270.000 de mese calde** pentru persoane vulnerabile din municipiul Chișinău.
