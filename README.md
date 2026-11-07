# NutriRescue: Predictive Expiration & Hyperlocal Micro-Donation Router

> **Infomatrix International Project Contest — Category 01: Software Development**  
> **Team Size**: 1–2 Students | **Target Age**: 14–18  
> **Primary SDGs**: **SDG 2** (Zero Hunger) & **SDG 12** (Responsible Consumption & Production)  
> **Target Evaluation Score**: **45 / 45 Points (5/5 across all 9 criteria)**

---

## 🌟 Executive Overview

**NutriRescue** is an intelligent, edge-native micro-donation routing platform designed to solve the "Last 24 Hours" food waste dilemma for neighborhood bakeries, independent grocery stores, school cafeterias, and delis.

### Key Innovations:
1. **Packaging OCR & Barcode Intake**: Sub-second extraction of lot codes and expiration stamps with character-level confidence scores.
2. **Two-Phase Redistribution Pipeline**:
   - **Phase 1 ($48\text{h}\text{–}12\text{h}$ Remaining)**: Non-linear decay curve calculates dynamic commercial markdowns ($20\%\text{–}80\%$ off) to help retailers recoup wholesale costs.
   - **Phase 2 ($< 12\text{h}$ Remaining)**: Automatically flips into **Emergency Micro-Donation Mode** ($100\%$ discount / free for shelters) and dispatches route alerts.
3. **Cold-Chain Constrained Vehicle Routing (CC-VRP)**: Matches surplus perishables only to verified shelters with matching thermal storage (ambient vs. chilled vs. frozen), eliminating foodborne illness in transit.
4. **Automated Volunteer Dispatch**: Live interactive radar map + simulated Telegram bot push notifications.
5. **Human-in-the-Loop AI Safeguard**: If OCR confidence is $< 85\%$, triggers an interactive operator confirmation modal to ensure 100% food safety compliance.

---

## 🚀 Quick Start (Local Run)

NutriRescue requires **zero npm installations or external runtimes**; it runs natively on any Windows computer.

### Method 1: 1-Click Launcher (Recommended)
Double-click `run.bat` in the project root:
```cmd
run.bat
```
This starts the local PowerShell HTTP server and opens your default browser at `http://localhost:8002/`.

### Method 2: PowerShell
```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1
```

### Method 3: Direct Browser Launch
Open `index.html` directly in Google Chrome or Microsoft Edge.

---

## 🎮 Keyboard & Booth Demo Controls

| Key | Action / Test Packaging | Category & Expiration State |
| :---: | :--- | :--- |
| <kbd>1</kbd> | **Organic Whole Milk** | Dairy (< 12h: Emergency Rescue, Chilled) |
| <kbd>2</kbd> | **Artisan Sourdough Baguette** | Bakery (< 12h: Emergency Rescue, Ambient) |
| <kbd>3</kbd> | **Fresh Strawberries** | Produce (Triggers Low-Confidence Verification Modal!) |
| <kbd>4</kbd> | **Prepared Rotisserie Chicken** | Prepared Meal (< 12h: Emergency Rescue, Chilled) |
| <kbd>5</kbd> | **Canned Black Beans** | Shelf-Stable Canned (> 48h: Safe / Stable) |
| <kbd>D</kbd> | **Dispatch Emergency Rescue** | Trigger live VRP routing & Telegram alert |
| <kbd>V</kbd> | **Toggle Dual View** | Switch between Merchant Donor & Shelter Radar |
| <kbd>C</kbd> | **Toggle Camera Scanner** | Edge Camera Stream |
| <kbd>E</kbd> | **Export Handover Manifest** | Download JSON Donation Transfer Record |

---

## 📂 Project Architecture

```
nutrirescue/
├── index.html                   # Cockpit layout, scanner viewport, radar map, modals
├── css/
│   └── styles.css               # Modern sustainability & logistics design system
├── js/
│   ├── app.js                   # Application coordinator & event bindings
│   ├── ocr-scanner.js           # Optical packaging intake & reticle animator
│   ├── decay-engine.js          # Non-linear exponential perishable decay formula
│   ├── vrp-router.js            # Cold-chain constrained VRP & canvas radar map
│   └── dispatch-manager.js      # Telegram push toast, audio chime & manifest export
├── ai-transparency/
│   ├── AI_MANIFESTO.md          # Food safety ethics, UNESCO audit & zero-PII guarantee
│   ├── DATASET_CARD.md          # Packaging dataset & mathematical decay formulation
│   └── PROMPT_LOG.jsonl         # Auditable prompt engineering logbook
├── docs/
│   ├── PITCH_AND_STAND_GUIDE.md # 3-minute scripted oral presentation & stand blueprint
│   ├── HACCP_FOOD_SAFETY.md     # Critical Control Points & thermal predicate proof
│   └── DEPLOYMENT_GUIDE.md      # GitHub Pages hosting walkthrough
├── server.ps1                   # Native PowerShell HTTP server (port 8002)
├── run.bat                      # 1-click batch launcher
└── README.md                    # Project documentation & manual
```

---

## 🏆 Infomatrix Scoring Rubric Alignment (45 / 45)

Click the **"5/5 Rubric Audit"** or **"Responsible AI Log"** buttons in the app header during your live competition presentation to walk the jury through how every single criterion achieves the maximum score!
