# NutriRescue — Expiration OCR & Food Waste Dataset Card

> **Dataset Name**: Hyperlocal Retail Food Packaging Benchmark (HRFPB-300)  
> **Categories**: Bakery, Dairy, Produce, Prepared Meals, Shelf-Stable Canned Goods  
> **Target Standards**: ISO 22000 (Food Safety Management) & UN SDG 12.3

---

## 1. Dataset Composition

The benchmark dataset consists of 300 packaging samples from European and North American retail chains:

| Category | Typical Packaging Formats | Date Printing Technologies | Shelf-Life Window ($T_{\text{shelf}}$) |
| :--- | :--- | :--- | :--- |
| **Bakery** | Plastic bread bags, paper pastry boxes, twist-tie tags | Inkjet dot-matrix, embossed clip tags | 48 – 72 Hours |
| **Dairy** | HDPE plastic milk jugs, aluminum-capped yogurt cups | Continuous Inkjet (CIJ), laser marking | 120 – 168 Hours |
| **Produce** | Punnet clamshells, plastic shrink-wrap, mesh bags | Adhesive thermal labels | 96 – 144 Hours |
| **Prepared Meals** | CPET dual-ovenable trays, salad bowls | Pressure-sensitive thermal printed labels | 48 – 72 Hours |
| **Canned / Dry** | Corrugated boxes, aluminum cans | Dot-matrix bottom embossing | 720 – 8760 Hours |

---

## 2. Mathematical Decay Formulation

NutriRescue computes dynamic residual value $V(t)$ and markdown percentage using:

$$V(t) = V_0 \cdot \left(\frac{\max(0, t_{\text{exp}} - t)}{T_{\text{shelf}}}\right)^\alpha$$

$$\text{Markdown Percentage} = \max\left(0, \min\left(85\%, \left(1 - \frac{V(t)}{V_0}\right) \times 100\%\right)\right)$$

* When $t_{\text{exp}} - t \le 12\text{ hours}$ (or $V(t) \le 0.20 \cdot V_0$):
  $$\text{Item State} \rightarrow \textbf{RESCUE\_DISPATCH\_IMMEDIATE}$$
* When $t \ge t_{\text{exp}}$:
  $$\text{Item State} \rightarrow \textbf{COMPOST\_BIORECYCLING\_ONLY}$$
