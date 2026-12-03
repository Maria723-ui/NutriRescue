# Fișa Setului de Date & Topologia Rețelei (Dataset Card)
## NutriRescue: Categorii Perisabile & Rețeaua Logistică Chișinău (16 Noduri + Depozit)

> **Denumiri Referință**: `CHPFB-50` (OCR Validation Set, $N=50$ etichete) & `CHVRP-16` (Chișinău 16-Node Logistics Topology)  
> **Standarde de Calitate**: ISO 22000, Codex Alimentarius, UN SDG 12.3, Legea RM Nr. 306/2018

---

## 1. Structura Categoriilor Alimentare Monitorizate

| Categorie Produs | Format Tipic de Ambalare | Termen ($T_{\text{shelf}}$) | Exponent Weibull ($\alpha$) | Cerință Termică HACCP |
| :--- | :--- | :---: | :---: | :--- |
| **Lactate Proaspete** | Pungi, sticle, bidoane | $120 - 168\text{ ore}$ | $\mathbf{1.4}$ | **Refrigerat ($\le +4^\circ\text{C}$)** |
| **Panificație Artizanală** | Pungi hârtie, folie | $24 - 48\text{ ore}$ | $\mathbf{1.8}$ | **Ambient ($+15^\circ\dots+20^\circ\text{C}$)** |
| **Fructe & Legume Locale** | Caserole, lădițe | $72 - 120\text{ ore}$ | $\mathbf{1.2}$ | **Refrigerat ($\le +6^\circ\text{C}$)** |
| **Preparate Culinare** | Caserole PP/aluminiu | $24 - 48\text{ ore}$ | $\mathbf{1.9}$ | **Refrigerat ($\le +4^\circ\text{C}$)** |
| **Conserve & Borcane** | Cutii metalice, sticlă | $720 - 8760\text{ ore}$ | $\mathbf{0.8}$ | **Ambient ($+10^\circ\dots+25^\circ\text{C}$)** |

---

## 2. Modelul Matematic al Cineticii de Depreciere

$$V(t) = V_0 \cdot \left(\frac{\max(0, t_{\text{exp}} - t)}{T_{\text{shelf}}}\right)^\alpha, \qquad \text{Discount} = \min\left(85\%, \max\left(20\%, \left(1 - \frac{V(t)}{V_0}\right) \times 100\%\right)\right)$$

- **$> 48\text{ ore}$**: Produs stabil ($0\%$ reducere, neeligibil pentru alertă urgentă).
- **$12\text{h} - 48\text{ ore}$**: Fază comercială dinamică ($20\% - 85\%$ reducere).
- **$0\text{h} - 12\text{ ore}$**: Fază critică umanitară ($0\text{ MDL}$, rutare HACCP către cantine).
- **$\le 0\text{ ore}$**: Produs expirat (**donație strict interzisă**, redirecționare bio-compost).

---

## 3. Setul de Validare Optică OCR (`benchmarks/run_ocr_benchmarks.ps1`)

50 de etichete generate reproductibil în 5 regimuri de degradare (câte 10 per regim, salvând eșantioane reprezentative în `benchmarks/ocr_samples/`):
1. `CleanPrint` — contrast ridicat
2. `LowContrast` — cerneală decolorată
3. `SpeckledNoise` — zgomot granular de carton
4. `TiltedSkew` — înclinare $\pm 3.5^\circ$
5. `GlareGradient` — gradient specular neuniform

---

## 4. Topologia Geografică a Nodurilor din Chișinău (`benchmarks/run_benchmarks.ps1`)

Depozit central de plecare: **Linella Botanica** ($46.9856^\circ\text{N}, 28.8592^\circ\text{E}$), conectat la **16 noduri** din Botanica, Centru, Rîșcani, Buiucani, Ciocana, Telecentru, Petricani, Poșta Veche, Sculeanca, Codru, Durlești, Stăuceni, Ghidighici și Bubuieci (11 noduri cu lanț frigorific `Chilled` și 5 noduri exclusiv `Ambient`). Aplicația web live expune primele 8 noduri primare pentru vizualizare interactivă clară pe radarul Canvas 2D.
