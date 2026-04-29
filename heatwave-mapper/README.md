# 🔥 AI-Powered Suburban Heatwave Mapping System

> Research Implementation by Riya Sharma, Kunal Sood, Ali Raza, Vishal Sharma, Sahir Tikoo  
> Department of CSE, Chandigarh University

A fully interactive AI-powered heatwave mapping dashboard implementing the research paper's core components:
- 🛰️ Multi-source geospatial data visualization
- 🤖 AI thermal super-resolution (100m → 10m simulation)
- 📊 Ensemble ML model comparison & validation
- 🌳 Urban greening intervention simulator
- 🗺️ Real-time micro-hotspot detection

---

## 🚀 Run in GitHub Codespaces

1. Open this repo in GitHub Codespaces
2. In the terminal, run:

```bash
cd heatwave-mapper
npm install
npm start
```

3. Codespaces will auto-forward port **3000** — click "Open in Browser"

---

## 🏗️ Architecture Implemented

| Paper Section | Implementation |
|---|---|
| Data Acquisition Layer | Simulated multi-source data (Landsat, NDVI, IoT, Meteo) |
| AI Thermal Downscaling | Transformer SR simulation grid (40×60, 10m cells) |
| Heat Risk Analysis | DBSCAN-style hotspot clustering, vulnerability scores |
| Ensemble ML | RF + GBM + SVM comparison (RMSE=1.32, R²=0.91) |
| Greening Simulation | Interactive slider-based intervention modeling |

---

## 📁 File Structure

```
heatwave-mapper/
├── public/index.html
├── src/
│   ├── index.js
│   └── App.js          ← All components
└── package.json
```

## 📦 Dependencies

- React 18
- Recharts (charts)
- Lucide React (icons)
