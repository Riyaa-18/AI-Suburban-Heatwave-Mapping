import React, { useState, useEffect, useRef } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import {
  Thermometer, Satellite, Wind, Droplets, TreePine, Building2,
  AlertTriangle, Activity, MapPin, Zap, Eye, BarChart3, Settings,
  ChevronRight, RefreshCw, Download, Play, Pause, Layers, Target,
  TrendingUp, Shield, Cpu, Radio, Globe
} from 'lucide-react';

// ────────────────────────────────────────────────
// SIMULATED DATA GENERATORS
// ────────────────────────────────────────────────
const generateHeatGrid = (rows, cols, seed = 1) => {
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const x = c / cols, y = r / rows;
      const hotspot1 = Math.exp(-((x - 0.3) ** 2 + (y - 0.3) ** 2) / 0.02) * 18;
      const hotspot2 = Math.exp(-((x - 0.7) ** 2 + (y - 0.6) ** 2) / 0.015) * 14;
      const hotspot3 = Math.exp(-((x - 0.55) ** 2 + (y - 0.2) ** 2) / 0.025) * 10;
      const noise = (Math.sin(x * 37 + seed) * Math.cos(y * 43 + seed) + 1) * 2;
      row.push(Math.min(48, 28 + hotspot1 + hotspot2 + hotspot3 + noise));
    }
    grid.push(row);
  }
  return grid;
};

const generateInterventionGrid = (baseGrid, treeIncrease, greenRoof, reflective) => {
  return baseGrid.map(row =>
    row.map(val => {
      let reduction = 0;
      if (val > 38) {
        reduction += treeIncrease * 0.018 + greenRoof * 0.012 + reflective * 0.009;
      } else if (val > 33) {
        reduction += treeIncrease * 0.012 + greenRoof * 0.008 + reflective * 0.006;
      } else {
        reduction += treeIncrease * 0.005 + greenRoof * 0.003;
      }
      return Math.max(24, val - reduction);
    })
  );
};

const tempToColor = (temp, min = 24, max = 48) => {
  const t = (temp - min) / (max - min);
  if (t < 0.2) return `rgba(0,120,220,${0.7 + t})`;
  if (t < 0.4) return `rgba(0,${Math.round(200 - t * 300)},180,0.85)`;
  if (t < 0.6) return `rgba(${Math.round(t * 400)},220,0,0.85)`;
  if (t < 0.8) return `rgba(255,${Math.round(200 - (t - 0.6) * 600)},0,0.9)`;
  return `rgba(${Math.round(200 + t * 55)},${Math.round(30 - t * 30)},0,0.95)`;
};

const getRiskLevel = (temp) => {
  if (temp >= 42) return { label: 'CRITICAL', color: '#ff1744', bg: 'rgba(255,23,68,0.15)' };
  if (temp >= 38) return { label: 'HIGH', color: '#ff6d00', bg: 'rgba(255,109,0,0.15)' };
  if (temp >= 34) return { label: 'MODERATE', color: '#ffd600', bg: 'rgba(255,214,0,0.15)' };
  return { label: 'LOW', color: '#00e676', bg: 'rgba(0,230,118,0.15)' };
};

const HOTSPOTS = [
  { id: 1, name: 'Industrial Zone A', x: 30, y: 28, temp: 46.2, pop: 12400 },
  { id: 2, name: 'Dense Residential B', x: 68, y: 58, temp: 43.8, pop: 28700 },
  { id: 3, name: 'Commercial Strip C', x: 54, y: 19, temp: 41.5, pop: 8900 },
  { id: 4, name: 'Transport Corridor D', x: 20, y: 65, temp: 39.2, pop: 5200 },
];

const timeSeriesData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i.toString().padStart(2, '0')}:00`,
  traditional: 26 + 12 * Math.sin((i - 6) * Math.PI / 12) + Math.random() * 1.5,
  aiEnhanced: 26.5 + 13 * Math.sin((i - 6) * Math.PI / 12) + Math.random() * 0.6,
  ground: 27 + 12.5 * Math.sin((i - 6) * Math.PI / 12) + Math.random() * 0.3,
})).map(d => ({ ...d, traditional: +d.traditional.toFixed(1), aiEnhanced: +d.aiEnhanced.toFixed(1), ground: +d.ground.toFixed(1) }));

const modelComparisonData = [
  { method: 'Traditional LST', rmse: 2.85, r2: 0.71, resolution: 100, time: 4.2 },
  { method: 'Single ML Model', rmse: 2.10, r2: 0.82, resolution: 30, time: 1.8 },
  { method: 'AI Framework', rmse: 1.32, r2: 0.91, resolution: 10, time: 0.9 },
];

const mitigationData = [
  { name: 'Baseline', temp: 43.2, risk: 100 },
  { name: '+Tree Cover 20%', temp: 41.4, risk: 72 },
  { name: '+Tree Cover 40%', temp: 39.6, risk: 51 },
  { name: '+Green Roofs', temp: 42.0, risk: 80 },
  { name: '+Reflective', temp: 42.3, risk: 83 },
  { name: 'All Combined', temp: 38.1, risk: 38 },
];

const radarData = [
  { factor: 'Vegetation', before: 20, after: 75 },
  { factor: 'Albedo', before: 35, after: 65 },
  { factor: 'Permeability', before: 25, after: 58 },
  { factor: 'Shade', before: 30, after: 70 },
  { factor: 'Wind', before: 45, after: 55 },
  { factor: 'Water', before: 15, after: 50 },
];

// ────────────────────────────────────────────────
// STYLES
// ────────────────────────────────────────────────
const styles = {
  app: {
    minHeight: '100vh',
    background: '#050a0f',
    color: '#e8f4f8',
    fontFamily: "'Space Mono', monospace",
    overflowX: 'hidden',
  },
  header: {
    background: 'linear-gradient(135deg, #050a0f 0%, #0a1628 50%, #050a0f 100%)',
    borderBottom: '1px solid rgba(255,107,53,0.3)',
    padding: '0 2rem',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backdropFilter: 'blur(20px)',
  },
  headerInner: {
    maxWidth: 1400,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 0',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  logoIcon: {
    width: 40,
    height: 40,
    background: 'linear-gradient(135deg, #ff6b35, #ff1744)',
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.2rem',
    fontWeight: 800,
    background: 'linear-gradient(90deg, #ff6b35, #ff9800)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.02em',
  },
  nav: {
    display: 'flex',
    gap: '0.25rem',
  },
  navBtn: (active) => ({
    padding: '0.5rem 1rem',
    background: active ? 'rgba(255,107,53,0.15)' : 'transparent',
    border: active ? '1px solid rgba(255,107,53,0.4)' : '1px solid transparent',
    color: active ? '#ff6b35' : '#8fa3b0',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontFamily: "'Space Mono', monospace",
    letterSpacing: '0.05em',
    transition: 'all 0.2s',
  }),
  statusBar: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  statusDot: (color) => ({
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: color,
    boxShadow: `0 0 8px ${color}`,
    animation: 'pulse 2s infinite',
  }),
  main: {
    maxWidth: 1400,
    margin: '0 auto',
    padding: '2rem',
  },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.6rem',
    fontWeight: 800,
    marginBottom: '0.25rem',
    letterSpacing: '-0.02em',
  },
  sectionSub: {
    color: '#8fa3b0',
    fontSize: '0.8rem',
    marginBottom: '1.5rem',
    letterSpacing: '0.05em',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '1.5rem',
  },
  grid4: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
  },
  card: {
    background: 'linear-gradient(135deg, rgba(10,22,40,0.9) 0%, rgba(5,10,15,0.95) 100%)',
    border: '1px solid rgba(255,107,53,0.15)',
    borderRadius: 12,
    padding: '1.5rem',
    backdropFilter: 'blur(10px)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#ff6b35',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  metricCard: (color) => ({
    background: `linear-gradient(135deg, rgba(10,22,40,0.95) 0%, ${color}10 100%)`,
    border: `1px solid ${color}30`,
    borderRadius: 12,
    padding: '1.25rem',
    position: 'relative',
    overflow: 'hidden',
  }),
  metricValue: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '2.2rem',
    fontWeight: 800,
    lineHeight: 1,
    marginBottom: '0.25rem',
  },
  metricLabel: {
    fontSize: '0.7rem',
    color: '#8fa3b0',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  badge: (color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.25rem 0.6rem',
    background: `${color}20`,
    border: `1px solid ${color}50`,
    borderRadius: 4,
    fontSize: '0.65rem',
    color: color,
    letterSpacing: '0.06em',
    fontWeight: 700,
  }),
  heatMapContainer: {
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    background: '#020508',
  },
  hotspotPin: {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    cursor: 'pointer',
    zIndex: 10,
  },
  slider: {
    width: '100%',
    appearance: 'none',
    height: 4,
    borderRadius: 2,
    background: 'linear-gradient(90deg, #ff6b35, #ff1744)',
    outline: 'none',
    cursor: 'pointer',
  },
  interventionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
    padding: '0.75rem',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.05)',
  },
  compareRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.75rem 0',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  progressBar: (val, max, color) => ({
    height: 6,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.08)',
    position: 'relative',
    flex: 1,
    overflow: 'hidden',
  }),
  progressFill: (val, max, color) => ({
    height: '100%',
    width: `${(val / max) * 100}%`,
    background: `linear-gradient(90deg, ${color}, ${color}aa)`,
    borderRadius: 3,
    transition: 'width 0.8s ease',
  }),
  tab: (active) => ({
    padding: '0.5rem 1.25rem',
    background: active ? 'rgba(255,107,53,0.2)' : 'rgba(255,255,255,0.03)',
    border: active ? '1px solid rgba(255,107,53,0.5)' : '1px solid rgba(255,255,255,0.06)',
    color: active ? '#ff6b35' : '#8fa3b0',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: '0.72rem',
    fontFamily: "'Space Mono', monospace",
    letterSpacing: '0.04em',
    transition: 'all 0.2s',
    marginRight: '0.5rem',
    marginBottom: '1rem',
  }),
  runBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    background: 'linear-gradient(135deg, #ff6b35, #ff1744)',
    border: 'none',
    borderRadius: 8,
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontFamily: "'Space Mono', monospace",
    fontWeight: 700,
    letterSpacing: '0.05em',
    transition: 'all 0.2s',
    boxShadow: '0 4px 20px rgba(255,107,53,0.3)',
  },
};

// ────────────────────────────────────────────────
// HEAT MAP CANVAS COMPONENT
// ────────────────────────────────────────────────
const HeatMapCanvas = ({ grid, width = 500, height = 340, showHotspots = true, showIntervention = false }) => {
  const canvasRef = useRef(null);
  const rows = grid.length, cols = grid[0].length;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = width;
    canvas.height = height;

    const cellW = width / cols, cellH = height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = tempToColor(grid[r][c]);
        ctx.fillRect(c * cellW, r * cellH, cellW + 1, cellH + 1);
      }
    }

    // Draw contour lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.5;
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (Math.abs(grid[r][c] - grid[r - 1][c]) > 2) {
          ctx.beginPath();
          ctx.moveTo(c * cellW, r * cellH);
          ctx.lineTo((c + 1) * cellW, r * cellH);
          ctx.stroke();
        }
      }
    }
  }, [grid, width, height]);

  return (
    <div style={styles.heatMapContainer}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto' }} />
      {showHotspots && HOTSPOTS.map(h => {
        const risk = getRiskLevel(h.temp);
        return (
          <div key={h.id} style={{ ...styles.hotspotPin, left: `${h.x}%`, top: `${h.y}%` }}>
            <div style={{
              width: 14, height: 14, borderRadius: '50%',
              background: risk.color,
              border: `2px solid white`,
              boxShadow: `0 0 12px ${risk.color}, 0 0 24px ${risk.color}50`,
              animation: 'pulse 1.5s infinite',
            }} />
          </div>
        );
      })}
      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 8, right: 8,
        background: 'rgba(5,10,15,0.85)',
        borderRadius: 6, padding: '6px 10px',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{ fontSize: '0.6rem', color: '#8fa3b0', marginBottom: 4, letterSpacing: '0.06em' }}>TEMP (°C)</div>
        <div style={{
          height: 8, width: 120, borderRadius: 4,
          background: 'linear-gradient(90deg, #0078dc, #00c8b4, #dcdc00, #ff6d00, #ff0000)',
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: '#8fa3b0', marginTop: 2 }}>
          <span>24°</span><span>36°</span><span>48°</span>
        </div>
      </div>
      {showIntervention && (
        <div style={{
          position: 'absolute', top: 8, left: 8,
          background: 'rgba(0,230,118,0.15)',
          border: '1px solid rgba(0,230,118,0.4)',
          borderRadius: 6, padding: '4px 10px',
          fontSize: '0.65rem', color: '#00e676',
          letterSpacing: '0.05em', fontWeight: 700,
        }}>
          ▼ AFTER INTERVENTION
        </div>
      )}
    </div>
  );
};

// ────────────────────────────────────────────────
// PAGES
// ────────────────────────────────────────────────
const OverviewPage = ({ baseGrid }) => {
  const [animating, setAnimating] = useState(false);
  const [liveTemp, setLiveTemp] = useState(43.2);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTemp(prev => +(prev + (Math.random() - 0.48) * 0.4).toFixed(1));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  const maxTemp = Math.max(...baseGrid.flat());
  const hotCells = baseGrid.flat().filter(v => v > 40).length;
  const coverage = ((hotCells / (baseGrid.flat().length)) * 100).toFixed(0);

  return (
    <div>
      {/* Hero metrics */}
      <div style={styles.grid4}>
        {[
          { label: 'Peak LST', value: `${maxTemp.toFixed(1)}°C`, sub: 'Max surface temp', color: '#ff1744', icon: <Thermometer size={18} /> },
          { label: 'High-Risk Coverage', value: `${coverage}%`, sub: 'Area above 40°C', color: '#ff6d00', icon: <AlertTriangle size={18} /> },
          { label: 'AI Resolution', value: '10m', sub: 'Downscaled from 100m', color: '#00e5ff', icon: <Cpu size={18} /> },
          { label: 'Model Accuracy', value: 'R²=0.91', sub: 'Ensemble ML score', color: '#00e676', icon: <Activity size={18} /> },
        ].map((m, i) => (
          <div key={i} style={styles.metricCard(m.color)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <div style={{ color: m.color }}>{m.icon}</div>
              <div style={styles.badge(m.color)}>LIVE</div>
            </div>
            <div style={{ ...styles.metricValue, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: '0.7rem', color: '#8fa3b0', marginTop: 4 }}>{m.label}</div>
            <div style={{ ...styles.metricLabel, marginTop: 2 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ height: '1.5rem' }} />

      {/* Heat map + hotspots */}
      <div style={{ ...styles.grid2, gridTemplateColumns: '3fr 2fr' }}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}><Layers size={14} style={{ display: 'inline', marginRight: 6 }} />AI-ENHANCED THERMAL MAP · 10m RESOLUTION</span>
            <div style={styles.badge('#00e5ff')}>LIVE STREAM</div>
          </div>
          <HeatMapCanvas grid={baseGrid} width={600} height={380} showHotspots />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>DETECTED MICRO-HOTSPOTS</div>
            {HOTSPOTS.map(h => {
              const r = getRiskLevel(h.temp);
              return (
                <div key={h.id} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.6rem',
                  background: r.bg,
                  borderRadius: 6,
                  border: `1px solid ${r.color}30`,
                  marginBottom: '0.5rem',
                }}>
                  <div style={{ color: r.color }}><MapPin size={14} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: r.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                    <div style={{ fontSize: '0.65rem', color: '#8fa3b0', marginTop: 2 }}>{h.pop.toLocaleString()} residents at risk</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: r.color, fontFamily: "'Syne', sans-serif" }}>{h.temp}°</div>
                    <div style={{ ...styles.badge(r.color), fontSize: '0.55rem' }}>{r.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '0.75rem' }}>DATA SOURCES ACTIVE</div>
            {[
              { label: 'Landsat-8 / Sentinel-3', icon: <Satellite size={12} />, status: 'LIVE', color: '#00e676' },
              { label: 'NDVI Vegetation Index', icon: <TreePine size={12} />, status: 'SYNCED', color: '#00e676' },
              { label: 'IoT Ground Sensors (14)', icon: <Radio size={12} />, status: 'LIVE', color: '#00e676' },
              { label: 'Meteorological Data', icon: <Wind size={12} />, status: 'LIVE', color: '#00e676' },
              { label: 'Land-use / GIS Maps', icon: <Globe size={12} />, status: 'CACHED', color: '#ffd600' },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.7rem' }}>
                <div style={{ color: s.color }}>{s.icon}</div>
                <span style={{ flex: 1, color: '#c8d8e0' }}>{s.label}</span>
                <div style={styles.badge(s.color)}>{s.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
const AnalysisPage = ({ baseGrid }) => {
  const [activeTab, setActiveTab] = useState('temporal');

  return (
    <div>
      <div>
        {['temporal', 'model_comparison', 'vulnerability'].map(t => (
          <button key={t} style={styles.tab(activeTab === t)} onClick={() => setActiveTab(t)}>
            {t.replace('_', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {activeTab === 'temporal' && (
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>24-HOUR TEMPERATURE PROFILE · COMPARISON</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={styles.badge('#8fa3b0')}>TRADITIONAL LST</div>
              <div style={styles.badge('#ff6b35')}>AI-ENHANCED</div>
              <div style={styles.badge('#00e676')}>GROUND TRUTH</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gAI" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ff6b35" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gTrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8fa3b0" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#8fa3b0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="hour" stroke="#8fa3b0" tick={{ fontSize: 10, fontFamily: 'Space Mono' }} interval={3} />
              <YAxis stroke="#8fa3b0" tick={{ fontSize: 10, fontFamily: 'Space Mono' }} tickFormatter={v => `${v}°`} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: '#0a1628', border: '1px solid rgba(255,107,53,0.3)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }}
                formatter={(v, n) => [`${v}°C`, n]}
              />
              <Area type="monotone" dataKey="traditional" stroke="#8fa3b0" fill="url(#gTrad)" strokeWidth={1.5} name="Traditional LST" />
              <Area type="monotone" dataKey="aiEnhanced" stroke="#ff6b35" fill="url(#gAI)" strokeWidth={2} name="AI Enhanced" />
              <Line type="monotone" dataKey="ground" stroke="#00e676" strokeWidth={1.5} dot={false} name="Ground Truth" strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeTab === 'model_comparison' && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>MODEL PERFORMANCE METRICS</div>
            {modelComparisonData.map((m, i) => {
              const isAI = m.method === 'AI Framework';
              const color = isAI ? '#ff6b35' : i === 1 ? '#ffd600' : '#8fa3b0';
              return (
                <div key={i} style={{
                  padding: '1rem',
                  background: isAI ? 'rgba(255,107,53,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${isAI ? 'rgba(255,107,53,0.3)' : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: 8,
                  marginBottom: '0.75rem',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.78rem', color, fontWeight: 700 }}>{m.method}</span>
                    {isAI && <div style={styles.badge('#ff6b35')}>BEST</div>}
                  </div>
                  {[
                    { label: 'RMSE (°C)', val: m.rmse, max: 3, lowerBetter: true },
                    { label: 'R² Score', val: m.r2, max: 1, lowerBetter: false },
                  ].map((metric, j) => (
                    <div key={j} style={{ marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#8fa3b0', marginBottom: 4 }}>
                        <span>{metric.label}</span><span style={{ color }}>{metric.val}</span>
                      </div>
                      <div style={styles.progressBar(metric.val, metric.max, color)}>
                        <div style={styles.progressFill(metric.lowerBetter ? metric.max - metric.val : metric.val, metric.max, color)} />
                      </div>
                    </div>
                  ))}
                  <div style={{ fontSize: '0.65rem', color: '#8fa3b0', marginTop: '0.5rem' }}>
                    Resolution: <span style={{ color }}>{m.resolution}m</span> · Latency: <span style={{ color }}>{m.time}s</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>PREDICTION ERROR DISTRIBUTION</div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={modelComparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="method" stroke="#8fa3b0" tick={{ fontSize: 9, fontFamily: 'Space Mono' }} />
                <YAxis stroke="#8fa3b0" tick={{ fontSize: 10, fontFamily: 'Space Mono' }} />
                <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(255,107,53,0.3)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }} />
                <Bar dataKey="rmse" fill="#ff6b35" radius={[4, 4, 0, 0]} name="RMSE (°C)" />
                <Bar dataKey="r2" fill="#00e5ff" radius={[4, 4, 0, 0]} name="R² Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'vulnerability' && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>VULNERABILITY INDEX BY ZONE</div>
            {[
              { zone: 'Industrial Zone A', heatIdx: 92, popDensity: 85, infraScore: 70, vulScore: 89 },
              { zone: 'Dense Residential B', heatIdx: 84, popDensity: 97, infraScore: 55, vulScore: 87 },
              { zone: 'Commercial Strip C', heatIdx: 76, popDensity: 60, infraScore: 65, vulScore: 68 },
              { zone: 'Transport Corridor D', heatIdx: 68, popDensity: 45, infraScore: 72, vulScore: 58 },
            ].map((z, i) => {
              const color = z.vulScore > 85 ? '#ff1744' : z.vulScore > 70 ? '#ff6d00' : '#ffd600';
              return (
                <div key={i} style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#e8f4f8' }}>{z.zone}</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color, fontFamily: "'Syne', sans-serif" }}>{z.vulScore}</span>
                  </div>
                  {[
                    { label: 'Heat Intensity', val: z.heatIdx, color: '#ff6b35' },
                    { label: 'Pop. Density', val: z.popDensity, color: '#ff9800' },
                    { label: 'Infrastructure', val: z.infraScore, color: '#00e5ff' },
                  ].map((m, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.62rem', color: '#8fa3b0', width: 90 }}>{m.label}</span>
                      <div style={{ ...styles.progressBar(m.val, 100, m.color), height: 4 }}>
                        <div style={{ ...styles.progressFill(m.val, 100, m.color), height: '100%' }} />
                      </div>
                      <span style={{ fontSize: '0.65rem', color: m.color, width: 28, textAlign: 'right' }}>{m.val}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}>ENVIRONMENTAL FACTOR RADAR</div>
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="factor" tick={{ fontSize: 10, fill: '#8fa3b0', fontFamily: 'Space Mono' }} />
                <Radar name="Before" dataKey="before" stroke="#ff1744" fill="#ff1744" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="After Intervention" dataKey="after" stroke="#00e676" fill="#00e676" fillOpacity={0.15} strokeWidth={2} />
                <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Space Mono', color: '#8fa3b0' }} />
                <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(255,107,53,0.3)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

// ────────────────────────────────────────────────
const InterventionPage = ({ baseGrid }) => {
  const [treeIncrease, setTreeIncrease] = useState(30);
  const [greenRoof, setGreenRoof] = useState(20);
  const [reflective, setReflective] = useState(15);
  const [running, setRunning] = useState(false);
  const [simulated, setSimulated] = useState(false);
  const [progress, setProgress] = useState(0);

  const interventionGrid = simulated ? generateInterventionGrid(baseGrid, treeIncrease, greenRoof, reflective) : baseGrid;
  const baseMax = Math.max(...baseGrid.flat()).toFixed(1);
  const afterMax = simulated ? Math.max(...interventionGrid.flat()).toFixed(1) : baseMax;
  const reduction = (baseMax - afterMax).toFixed(1);

  const runSimulation = () => {
    setRunning(true);
    setProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setRunning(false);
        setSimulated(true);
      }
      setProgress(Math.min(100, p));
    }, 180);
  };

  return (
    <div>
      <div style={{ ...styles.grid2, gridTemplateColumns: '2fr 3fr' }}>
        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, marginBottom: '1rem' }}><Settings size={14} style={{ display: 'inline', marginRight: 6 }} />INTERVENTION PARAMETERS</div>

            {[
              { label: 'Tree Cover Increase', value: treeIncrease, setter: setTreeIncrease, icon: <TreePine size={14} />, color: '#00e676', unit: '%', effect: '−1.8°C max' },
              { label: 'Green Roof Coverage', value: greenRoof, setter: setGreenRoof, icon: <Building2 size={14} />, color: '#00bcd4', unit: '%', effect: '−1.2°C max' },
              { label: 'Reflective Surfaces', value: reflective, setter: setReflective, icon: <Zap size={14} />, color: '#ffd600', unit: '%', effect: '−0.9°C max' },
            ].map((item, i) => (
              <div key={i} style={styles.interventionRow}>
                <div style={{ color: item.color }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.72rem', color: '#e8f4f8' }}>{item.label}</span>
                    <span style={{ fontSize: '0.72rem', color: item.color, fontWeight: 700 }}>{item.value}{item.unit}</span>
                  </div>
                  <input
                    type="range" min={0} max={100} value={item.value}
                    onChange={e => { item.setter(+e.target.value); setSimulated(false); }}
                    style={styles.slider}
                  />
                  <div style={{ fontSize: '0.6rem', color: '#8fa3b0', marginTop: 4 }}>Expected cooling: <span style={{ color: item.color }}>{item.effect}</span></div>
                </div>
              </div>
            ))}

            <button style={styles.runBtn} onClick={runSimulation} disabled={running}>
              {running ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> SIMULATING...</> : <><Play size={14} /> RUN SIMULATION</>}
            </button>

            {running && (
              <div style={{ marginTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#8fa3b0', marginBottom: 6 }}>
                  <span>AI Thermal Modeling</span><span>{Math.round(progress)}%</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #ff6b35, #ff1744)', borderRadius: 2, transition: 'width 0.2s' }} />
                </div>
              </div>
            )}
          </div>

          {simulated && (
            <div style={{ ...styles.card, border: '1px solid rgba(0,230,118,0.3)', background: 'rgba(0,230,118,0.05)' }}>
              <div style={{ ...styles.cardTitle, color: '#00e676', marginBottom: '0.75rem' }}>SIMULATION RESULTS</div>
              {[
                { label: 'Peak Temp Before', val: `${baseMax}°C`, color: '#ff1744' },
                { label: 'Peak Temp After', val: `${afterMax}°C`, color: '#00e676' },
                { label: 'Temperature Reduction', val: `−${reduction}°C`, color: '#00e676' },
                { label: 'Risk Level Change', val: 'HIGH → MODERATE', color: '#ffd600' },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.72rem' }}>
                  <span style={{ color: '#8fa3b0' }}>{r.label}</span>
                  <span style={{ color: r.color, fontWeight: 700 }}>{r.val}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Maps before / after */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>THERMAL MAP COMPARISON</span>
            {simulated && <div style={styles.badge('#00e676')}>SIMULATION COMPLETE</div>}
          </div>
          <div style={styles.grid2}>
            <div>
              <div style={{ fontSize: '0.65rem', color: '#ff6b35', letterSpacing: '0.06em', marginBottom: '0.5rem', fontWeight: 700 }}>◆ BASELINE</div>
              <HeatMapCanvas grid={baseGrid} width={320} height={200} showHotspots={false} />
            </div>
            <div>
              <div style={{ fontSize: '0.65rem', color: '#00e676', letterSpacing: '0.06em', marginBottom: '0.5rem', fontWeight: 700 }}>◆ {simulated ? 'AFTER INTERVENTION' : 'AWAITING SIM...'}</div>
              <HeatMapCanvas grid={interventionGrid} width={320} height={200} showHotspots={false} showIntervention={simulated} />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ ...styles.cardTitle, marginBottom: '0.75rem' }}>SCENARIO COMPARISON</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mitigationData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#8fa3b0" tick={{ fontSize: 8, fontFamily: 'Space Mono' }} />
                <YAxis stroke="#8fa3b0" tick={{ fontSize: 9, fontFamily: 'Space Mono' }} domain={[35, 45]} tickFormatter={v => `${v}°`} />
                <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(255,107,53,0.3)', borderRadius: 8, fontFamily: 'Space Mono', fontSize: 11 }} />
                <Bar dataKey="temp" fill="#ff6b35" radius={[4, 4, 0, 0]} name="Mean Temp (°C)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
const PipelinePage = () => {
  const stages = [
    {
      step: '01', title: 'DATA ACQUISITION', color: '#00e5ff',
      items: ['Landsat-8 / Sentinel-3 thermal bands', 'NDVI vegetation indices', 'Land-use / LULC maps', 'IoT sensor network', 'Meteorological records', 'Demographic datasets'],
      icon: <Satellite size={20} />,
    },
    {
      step: '02', title: 'PREPROCESSING & FUSION', color: '#7c4dff',
      items: ['Radiometric correction', 'Cloud masking & gap-fill', 'Geo-referencing & normalization', 'Spatial alignment to 10m grid', 'Diffusion-model imputation', 'Feature engineering'],
      icon: <Layers size={20} />,
    },
    {
      step: '03', title: 'AI THERMAL DOWNSCALING', color: '#ff6b35',
      items: ['Transformer super-resolution', '100m → 10m upscaling', 'Ensemble ML (RF + GBM + SVM)', 'Land-texture temperature modeling', 'Micro-hotspot detection', 'Cross-validation tuning'],
      icon: <Cpu size={20} />,
    },
    {
      step: '04', title: 'HEAT RISK ANALYSIS', color: '#ff1744',
      items: ['Spatial clustering (DBSCAN)', 'Anomaly detection', 'Vulnerability index scoring', 'Population exposure mapping', 'Priority zone ranking', 'RMSE / R² validation'],
      icon: <Target size={20} />,
    },
    {
      step: '05', title: 'INTERVENTION SIMULATION', color: '#00e676',
      items: ['Vegetation scenario modeling', 'Green roof thermal prediction', 'Reflective surface analysis', 'Temperature delta estimation', 'Resource optimization', 'Policy decision export'],
      icon: <TreePine size={20} />,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {stages.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
              <div style={{
                width: 48, height: 48,
                borderRadius: 12,
                background: `${s.color}15`,
                border: `1px solid ${s.color}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: s.color, flexShrink: 0,
              }}>
                {s.icon}
              </div>
              {i < stages.length - 1 && (
                <div style={{ width: 2, height: 40, background: `linear-gradient(${s.color}, ${stages[i + 1].color})`, opacity: 0.3, marginTop: 4 }} />
              )}
            </div>
            <div style={{ ...styles.card, flex: 1, padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.65rem', color: s.color, fontWeight: 700, letterSpacing: '0.12em' }}>{s.step}</span>
                <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '0.9rem', fontWeight: 700, color: s.color }}>{s.title}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {s.items.map((item, j) => (
                  <span key={j} style={{
                    padding: '0.2rem 0.6rem',
                    background: `${s.color}10`,
                    border: `1px solid ${s.color}25`,
                    borderRadius: 4,
                    fontSize: '0.65rem',
                    color: '#c8d8e0',
                    letterSpacing: '0.03em',
                  }}>{item}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
// MAIN APP
// ────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('overview');
  const [time, setTime] = useState(new Date());
  const baseGrid = generateHeatGrid(40, 60);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const navItems = [
    { id: 'overview', label: 'OVERVIEW', icon: <Eye size={13} /> },
    { id: 'analysis', label: 'ANALYSIS', icon: <BarChart3 size={13} /> },
    { id: 'simulation', label: 'SIMULATION', icon: <Play size={13} /> },
    { id: 'pipeline', label: 'PIPELINE', icon: <Cpu size={13} /> },
  ];

  return (
    <div style={styles.app}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(1.3)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        input[type=range]::-webkit-slider-thumb { appearance:none;width:14px;height:14px;border-radius:50%;background:#ff6b35;cursor:pointer;border:2px solid #050a0f;box-shadow:0 0 8px rgba(255,107,53,0.6) }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,107,53,0.3); border-radius: 3px; }
      `}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}><Thermometer size={20} color="white" /></div>
            <div>
              <div style={styles.logoText}>AI HEATWAVE MAPPER</div>
              <div style={{ fontSize: '0.6rem', color: '#8fa3b0', letterSpacing: '0.08em' }}>SUBURBAN THERMAL INTELLIGENCE SYSTEM</div>
            </div>
          </div>

          <nav style={styles.nav}>
            {navItems.map(n => (
              <button key={n.id} style={styles.navBtn(page === n.id)} onClick={() => setPage(n.id)}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>{n.icon}{n.label}</span>
              </button>
            ))}
          </nav>

          <div style={styles.statusBar}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.65rem', color: '#8fa3b0' }}>
              <div style={styles.statusDot('#00e676')} />
              <span>SYSTEM LIVE</span>
            </div>
            <div style={{ fontSize: '0.65rem', color: '#8fa3b0', fontFamily: "'Space Mono', monospace" }}>
              {time.toLocaleTimeString('en-IN', { hour12: false })} IST
            </div>
          </div>
        </div>
      </header>

      {/* Page Header */}
      <div style={{ background: 'linear-gradient(180deg, rgba(10,22,40,0.6) 0%, transparent 100%)', padding: '1.5rem 2rem 0', maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#8fa3b0', fontSize: '0.65rem', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
          <Globe size={12} />
          <span>CHANDIGARH UNIVERSITY RESEARCH</span>
          <ChevronRight size={10} />
          <span style={{ color: '#ff6b35' }}>{page.toUpperCase()}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
          <div>
            <div style={styles.sectionTitle}>
              {page === 'overview' && 'Thermal Intelligence Dashboard'}
              {page === 'analysis' && 'AI Model Analysis & Validation'}
              {page === 'simulation' && 'Urban Greening Intervention Simulator'}
              {page === 'pipeline' && 'System Architecture & Pipeline'}
            </div>
            <div style={styles.sectionSub}>
              {page === 'overview' && 'REAL-TIME AI-ENHANCED HEATWAVE MAPPING · SUBURBAN HOTSPOT DETECTION'}
              {page === 'analysis' && 'THERMAL DOWNSCALING · ENSEMBLE ML · VULNERABILITY ASSESSMENT'}
              {page === 'simulation' && 'SCENARIO MODELING · COOLING POTENTIAL · POLICY SUPPORT'}
              {page === 'pipeline' && 'END-TO-END GEOSPATIAL AI WORKFLOW · MULTI-SOURCE DATA FUSION'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={styles.badge('#00e5ff')}>TRANSFORMER SR</div>
            <div style={styles.badge('#7c4dff')}>ENSEMBLE ML</div>
            <div style={styles.badge('#00e676')}>GIS FUSION</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main style={styles.main}>
        {page === 'overview' && <OverviewPage baseGrid={baseGrid} />}
        {page === 'analysis' && <AnalysisPage baseGrid={baseGrid} />}
        {page === 'simulation' && <InterventionPage baseGrid={baseGrid} />}
        {page === 'pipeline' && <PipelinePage />}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255,107,53,0.1)', padding: '1rem 2rem', marginTop: '2rem' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: '#8fa3b0' }}>
          <span>AI-Powered Suburban Heatwave Mapping · Riya Sharma, Kunal Sood, Ali Raza, Vishal Sharma, Sahir Tikoo · Chandigarh University</span>
          <span>FRAMEWORK v1.0 · RMSE=1.32°C · R²=0.91</span>
        </div>
      </footer>
    </div>
  );
}
