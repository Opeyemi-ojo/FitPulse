/* ═══════════════════════════════════════════════════════════════════
   FITPULSE — APP.JS  (full SPA: Dashboard · Workouts · Nutrition · Progress)
   ═══════════════════════════════════════════════════════════════════ */
'use strict';

/* ──────────────────────────────────────────────────────────────────
   HELPERS
────────────────────────────────────────────────────────────────────*/
const $  = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const fmt = n => Number(n).toLocaleString('en-US');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getThemeColors() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    grid:         dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
    label:        dark ? '#8b949e' : '#94a3b8',
    tooltip:      dark ? '#161b22' : '#ffffff',
    tooltipBorder:dark ? '#30363d' : '#e2e8f0',
    tooltipText:  dark ? '#e6edf3' : '#0f172a',
  };
}

/* ──────────────────────────────────────────────────────────────────
   DATA
────────────────────────────────────────────────────────────────────*/
const DATA = {
  daily: { steps:8420, calories:560, distance:5.2, activeMinutes:48 },
  dailyYesterday: { steps:8002, calories:578, distance:4.8, activeMinutes:42.7 },
  weeklyWorkouts: {
    duration: [30,45,20,60,50,40,70],
    calories:  [210,320,140,430,360,280,510]
  },
  goals: { steps:10000, calories:700, workouts:300, active:60, distance:8 },

  trends: {
    weight: {
      7:  [72.0,71.8,71.5,71.2,71.0,70.8,70.5],
      30: Array.from({length:30},(_,i)=>+(73.5-i*0.1+Math.sin(i/4)*.25).toFixed(1)),
      90: Array.from({length:90},(_,i)=>+(74.5-i*0.044+Math.sin(i/6)*.3).toFixed(1))
    },
    pace: {
      7:  [6.2,6.1,5.9,6.0,5.8,5.7,5.6],
      30: Array.from({length:30},(_,i)=>+(6.5-i*.03+Math.cos(i/4)*.15).toFixed(2)),
      90: Array.from({length:90},(_,i)=>+(6.8-i*.015+Math.sin(i/8)*.2).toFixed(2))
    },
    strength: {
      7:  [85,87,87,90,90,92,95],
      30: Array.from({length:30},(_,i)=>Math.round(80+i*.5+Math.sin(i/3)*2)),
      90: Array.from({length:90},(_,i)=>Math.round(75+i*.2+Math.sin(i/7)*3))
    }
  },

  workouts: [
    { name:'Morning Run',      icon:'🏃', type:'cardio',      duration:35, calories:280, date:'Today',        color:'#22c55e', intensity:3 },
    { name:'Upper Body Blast', icon:'💪', type:'strength',    duration:50, calories:210, date:'Yesterday',    color:'#3b82f6', intensity:4 },
    { name:'Yoga & Stretch',   icon:'🧘', type:'flexibility', duration:40, calories:120, date:'2 days ago',   color:'#a855f7', intensity:2 },
    { name:'Cycling Session',  icon:'🚴', type:'cardio',      duration:60, calories:430, date:'3 days ago',   color:'#f97316', intensity:5 },
    { name:'Core Crusher',     icon:'🔥', type:'hiit',        duration:25, calories:260, date:'4 days ago',   color:'#ef4444', intensity:4 },
    { name:'Evening Walk',     icon:'🚶', type:'cardio',      duration:45, calories:190, date:'5 days ago',   color:'#06b6d4', intensity:1 },
    { name:'Leg Day',          icon:'🦵', type:'strength',    duration:55, calories:330, date:'6 days ago',   color:'#8b5cf6', intensity:5 },
    { name:'HIIT Circuit',     icon:'⚡', type:'hiit',        duration:30, calories:310, date:'7 days ago',   color:'#ec4899', intensity:5 },
    { name:'Swimming',         icon:'🏊', type:'cardio',      duration:45, calories:380, date:'8 days ago',   color:'#0ea5e9', intensity:3 },
    { name:'Pilates',          icon:'🤸', type:'flexibility', duration:50, calories:140, date:'9 days ago',   color:'#10b981', intensity:2 },
    { name:'Deadlifts',        icon:'🏋️', type:'strength',   duration:40, calories:240, date:'10 days ago',  color:'#f59e0b', intensity:4 },
    { name:'5K Run',           icon:'🏃', type:'cardio',      duration:28, calories:310, date:'11 days ago',  color:'#22c55e', intensity:3 },
  ],

  nutrition: {
    macros: {
      protein: { consumed:142, goal:180, unit:'g', color:'#3b82f6' },
      carbs:   { consumed:220, goal:280, unit:'g', color:'#f97316' },
      fat:     { consumed:58,  goal:70,  unit:'g', color:'#eab308' },
      calories:{ consumed:1840,goal:2400,unit:'kcal',color:'#22c55e' }
    },
    meals: [
      { name:'Overnight Oats',         icon:'🥣', time:'7:30 AM',  cal:380, protein:18, carbs:52, fat:8 },
      { name:'Grilled Chicken Bowl',   icon:'🍗', time:'12:15 PM', cal:520, protein:46, carbs:38, fat:14 },
      { name:'Protein Shake',          icon:'🥤', time:'3:00 PM',  cal:210, protein:28, carbs:14, fat:4 },
      { name:'Salmon & Vegetables',    icon:'🐟', time:'7:00 PM',  cal:480, protein:38, carbs:24, fat:22 },
      { name:'Greek Yogurt & Berries', icon:'🫐', time:'9:30 PM',  cal:180, protein:12, carbs:24, fat:3 },
    ],
    calorieHistory: [2100,1950,2200,1800,2350,2000,1840],
    waterGlasses: 6,
    history: [
      { date:'Today',        cal:1840, protein:142, carbs:220, fat:58,  water:6 },
      { date:'Yesterday',    cal:2050, protein:158, carbs:240, fat:62,  water:7 },
      { date:'2 days ago',   cal:1920, protein:145, carbs:210, fat:55,  water:8 },
      { date:'3 days ago',   cal:2180, protein:162, carbs:265, fat:68,  water:5 },
      { date:'4 days ago',   cal:1780, protein:138, carbs:195, fat:52,  water:7 },
      { date:'5 days ago',   cal:2240, protein:170, carbs:280, fat:72,  water:6 },
      { date:'6 days ago',   cal:2010, protein:150, carbs:235, fat:60,  water:8 },
    ]
  },

  progress: {
    bodyStats: [
      { icon:'⚖️',  label:'Weight',    val:'70.5',  unit:'kg',   change:'-3.5 kg', pos:true },
      { icon:'📏',  label:'Height',    val:'178',   unit:'cm',   change:'Stable',  pos:true },
      { icon:'💪',  label:'Muscle',    val:'38.2',  unit:'%',    change:'+1.2%',   pos:true },
      { icon:'🫀',  label:'Body Fat',  val:'14.8',  unit:'%',    change:'-2.1%',   pos:true },
      { icon:'❤️',  label:'Resting HR',val:'58',    unit:'bpm',  change:'-4 bpm',  pos:true },
      { icon:'🩸',  label:'VO2 Max',   val:'48.2',  unit:'ml/kg',change:'+3.1',    pos:true },
    ],
    prs: [
      { icon:'🏋️', exercise:'Bench Press',  val:'102.5', unit:'kg',    date:'3 days ago',  badge:'New PR!' },
      { icon:'🦵',  exercise:'Squat',        val:'120',   unit:'kg',    date:'Last week',   badge:'PR' },
      { icon:'💀',  exercise:'Deadlift',     val:'140',   unit:'kg',    date:'2 weeks ago', badge:'PR' },
      { icon:'🏃',  exercise:'5K Run',       val:'22:14', unit:'min',   date:'5 days ago',  badge:'New PR!' },
      { icon:'🚴',  exercise:'Cycling (1hr)',val:'38.2',  unit:'km/h',  date:'Last month',  badge:'PR' },
      { icon:'🏊',  exercise:'100m Swim',    val:'1:42',  unit:'min',   date:'2 weeks ago', badge:'PR' },
    ],
    milestones: [
      { emoji:'🔥', name:'7-Day Streak',    desc:'Work out 7 days in a row',        earned:true },
      { emoji:'👟', name:'Step Master',     desc:'Hit 10k steps in a single day',   earned:true },
      { emoji:'🏋️', name:'Iron Will',      desc:'Lift 100kg+ in any exercise',     earned:true },
      { emoji:'🏃', name:'5K Champion',    desc:'Run 5K under 25 minutes',         earned:true },
      { emoji:'💧', name:'Hydration Hero',  desc:'Hit water goal 7 days in a row',  earned:false },
      { emoji:'🥗', name:'Nutrition Ninja', desc:'Log all meals for 14 days',       earned:false },
      { emoji:'🌙', name:'Early Bird',      desc:'Work out before 7am ten times',   earned:false },
      { emoji:'🏆', name:'Century Club',    desc:'Complete 100 workouts',           earned:false },
    ],
    monthly: [
      { month:'May 2025',   workouts:18, avgDur:46, totalCal:12400, avgSteps:9200,  wtChange:'-1.2 kg' },
      { month:'Apr 2025',   workouts:22, avgDur:44, totalCal:14800, avgSteps:8900,  wtChange:'-0.8 kg' },
      { month:'Mar 2025',   workouts:19, avgDur:42, totalCal:13100, avgSteps:8400,  wtChange:'-1.5 kg' },
      { month:'Feb 2025',   workouts:15, avgDur:38, totalCal:10200, avgSteps:7800,  wtChange:'+0.3 kg' },
      { month:'Jan 2025',   workouts:20, avgDur:40, totalCal:13500, avgSteps:8100,  wtChange:'-0.5 kg' },
      { month:'Dec 2024',   workouts:12, avgDur:35, totalCal:8400,  avgSteps:6900,  wtChange:'+1.1 kg' },
    ],
    weightHistory: {
      30:  Array.from({length:30}, (_,i)=>+(73.5-i*.1+Math.sin(i/4)*.2).toFixed(1)),
      90:  Array.from({length:90}, (_,i)=>+(74.5-i*.044+Math.sin(i/6)*.3).toFixed(1)),
      180: Array.from({length:180},(_,i)=>+(77-i*.036+Math.sin(i/10)*.4).toFixed(1)),
    }
  }
};

/* ──────────────────────────────────────────────────────────────────
   STATE
────────────────────────────────────────────────────────────────────*/
const state = {
  theme:        localStorage.getItem('fp-theme') || 'light',
  page:         'dashboard',
  dateOffset:   0,
  weeklyMetric: 'duration',
  trendMetric:  'weight',
  trendRange:   7,
  wtFilter:     'all',
  histFilter:   'all',
  histFilter2:  'all',
  waterGlasses: DATA.nutrition.waterGlasses,
  weightRange:  30,
};

/* ──────────────────────────────────────────────────────────────────
   CHART INSTANCES
────────────────────────────────────────────────────────────────────*/
let weeklyChart = null, trendChart = null, volumeChart = null;
let calIntakeChart = null, macroDonutChart = null;
let weightProgressChart = null, fitnessScoreChart = null;
const sparkCharts = {};
let chartsInitialised = {};

/* ──────────────────────────────────────────────────────────────────
   THEME
────────────────────────────────────────────────────────────────────*/
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('fp-theme', theme);
  state.theme = theme;
  const mLabel = $('#mobileThemeLabel');
  if (mLabel) mLabel.textContent = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  setTimeout(redrawAllCharts, 50);
}

function redrawAllCharts() {
  if (weeklyChart)        updateWeeklyChart();
  if (trendChart)         updateTrendChart();
  if (volumeChart)        rebuildVolumeChart();
  if (calIntakeChart)     rebuildCalIntakeChart();
  if (macroDonutChart)    rebuildMacroDonut();
  if (weightProgressChart)rebuildWeightProgress();
  if (fitnessScoreChart)  rebuildFitnessScore();
  Object.values(sparkCharts).forEach(c => c && c.update());
}

$('#themeToggle').addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
$('#mobileThemeBtn').addEventListener('click', () => {
  applyTheme(state.theme === 'light' ? 'dark' : 'light');
  closeMobileMenu();
});

/* ──────────────────────────────────────────────────────────────────
   MOBILE MENU
────────────────────────────────────────────────────────────────────*/
const mobileMenu = $('#mobileMenu');
const hamburger  = $('#hamburger');

function openMobileMenu() {
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}
function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => hamburger.classList.contains('open') ? closeMobileMenu() : openMobileMenu());
$('#menuClose').addEventListener('click', closeMobileMenu);
$('#menuOverlay').addEventListener('click', closeMobileMenu);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMobileMenu();
});

/* ──────────────────────────────────────────────────────────────────
   SPA NAVIGATION
────────────────────────────────────────────────────────────────────*/
function navigateTo(page) {
  // Hide all pages
  $$('.page').forEach(p => p.classList.remove('active'));
  // Show target
  const target = $(`#page-${page}`);
  if (target) target.classList.add('active');

  // Update desktop nav
  $$('.nav-link').forEach(l => {
    const active = l.dataset.page === page;
    l.classList.toggle('active', active);
    l.setAttribute('aria-current', active ? 'page' : 'false');
  });

  // Update mobile nav
  $$('.mobile-nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });

  state.page = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Lazy-init page content
  if (!chartsInitialised[page]) {
    chartsInitialised[page] = true;
    setTimeout(() => initPage(page), 50);
  }
}

function initPage(page) {
  if (page === 'workouts')  initWorkoutsPage();
  if (page === 'nutrition') initNutritionPage();
  if (page === 'progress')  initProgressPage();
}

// Desktop nav clicks
$$('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(link.dataset.page);
  });
});

// Mobile nav clicks
$$('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(link.dataset.page);
    closeMobileMenu();
  });
});

// "See all workouts" shortcut
document.addEventListener('click', e => {
  if (e.target.closest('#seeAllWorkouts')) navigateTo('workouts');
});

/* ──────────────────────────────────────────────────────────────────
   DATE SELECTOR
────────────────────────────────────────────────────────────────────*/
function formatDate(offset) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  if (offset === 0)  return 'Today';
  if (offset === -1) return 'Yesterday';
  if (offset === 1)  return 'Tomorrow';
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
function updateDateDisplay() {
  $('#currentDate').textContent = formatDate(state.dateOffset);
  const d = new Date(); d.setDate(d.getDate() + state.dateOffset);
  const sDate = $( '#sectionDate');
  if (sDate) sDate.textContent = `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
$('#prevDay').addEventListener('click', () => { state.dateOffset--; updateDateDisplay(); });
$('#nextDay').addEventListener('click', () => {
  state.dateOffset++;
  updateDateDisplay();
  if (state.dateOffset > 0) showToast('Future dates show projected data', '📊');
});

/* ──────────────────────────────────────────────────────────────────
   GREETING
────────────────────────────────────────────────────────────────────*/
function setGreeting() {
  const h = new Date().getHours();
  $('#greetingTime').textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/* ──────────────────────────────────────────────────────────────────
   SPARKLINES
────────────────────────────────────────────────────────────────────*/
const sparkData = {
  steps:    [6200,7400,8100,7800,9200,8000,8420],
  calories: [490, 610, 540, 580, 630, 578, 560],
  distance: [3.8, 4.5, 5.0, 4.7, 5.8, 4.8, 5.2],
  active:   [32,  45,  38,  52,  44,  43,  48]
};
const sparkColors = { steps:'#22c55e', calories:'#f97316', distance:'#3b82f6', active:'#a855f7' };

function createSparkline(canvasId, dataKey) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || sparkCharts[dataKey]) return;
  const ctx = canvas.getContext('2d');
  const color = sparkColors[dataKey];
  const grad = ctx.createLinearGradient(0,0,0,44);
  grad.addColorStop(0, color + '40'); grad.addColorStop(1, color + '00');
  sparkCharts[dataKey] = new Chart(ctx, {
    type: 'line',
    data: { labels: DAYS, datasets: [{ data: sparkData[dataKey], borderColor: color, borderWidth: 2, fill: true, backgroundColor: grad, tension: 0.4, pointRadius: 0, pointHoverRadius: 4, pointHoverBackgroundColor: color, pointHoverBorderColor:'#fff', pointHoverBorderWidth:2 }] },
    options: { responsive: false, animation: { duration:800 }, plugins: { legend:{display:false}, tooltip:{enabled:true, callbacks:{label:c=>c.parsed.y.toLocaleString()}} }, scales:{ x:{display:false}, y:{display:false} } }
  });
}

/* ──────────────────────────────────────────────────────────────────
   METRIC CARDS
────────────────────────────────────────────────────────────────────*/
function updateMetricCards() {
  const d = DATA.daily, y = DATA.dailyYesterday;
  function setChange(id, now, prev) {
    const el = document.getElementById(id); if(!el) return;
    const pct = (now - prev) / prev * 100;
    el.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';
    el.className = 'metric-change ' + (pct >= 0 ? 'positive' : 'negative');
  }
  setChange('stepsChange',    d.steps,         y.steps);
  setChange('caloriesChange', d.calories,      y.calories);
  setChange('distanceChange', d.distance,      y.distance);
  setChange('activeChange',   d.activeMinutes, y.activeMinutes);

  const g = DATA.goals;
  const setPct = (id, v, goal) => { const el = document.getElementById(id); if(el) el.textContent = Math.round(v/goal*100)+'%'; };
  setPct('stepsPct',    d.steps,         g.steps);
  setPct('caloriesPct', d.calories,      g.calories);
  setPct('distancePct', d.distance,      g.distance);
  setPct('activePct',   d.activeMinutes, g.active);
}

/* ──────────────────────────────────────────────────────────────────
   WEEKLY CHART (Dashboard)
────────────────────────────────────────────────────────────────────*/
function buildWeeklyChart() {
  const canvas = document.getElementById('weeklyChart'); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const c = getThemeColors();
  const orderedDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const todayName = DAYS[new Date().getDay()];
  const dark = state.theme === 'dark';
  const dataMap = {}; DAYS.forEach((d,i) => dataMap[d] = DATA.weeklyWorkouts.duration[i]);
  const ordered = orderedDays.map(d => dataMap[d] ?? 0);

  weeklyChart = new Chart(ctx, {
    type: 'bar',
    data: { labels: orderedDays, datasets: [{ label:'Minutes', data: ordered,
      backgroundColor: orderedDays.map(d => d === todayName ? 'rgba(34,197,94,1)' : (dark?'rgba(59,130,246,.45)':'rgba(59,130,246,.55)')),
      borderRadius: 8, borderSkipped: false }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration:900, easing:'easeOutQuart', delay:ctx=>ctx.dataIndex*60 },
      plugins: { legend:{display:false}, tooltip:{ backgroundColor:c.tooltip, borderColor:c.tooltipBorder, borderWidth:1, titleColor:c.tooltipText, bodyColor:c.label, padding:12, cornerRadius:10,
        callbacks: { label: item => `  ${item.raw} min` }
      }},
      scales: {
        x: { grid:{display:false}, border:{display:false}, ticks:{color:c.label, font:{family:'DM Sans',size:12}} },
        y: { grid:{color:c.grid}, border:{display:false}, ticks:{color:c.label, font:{size:11}, maxTicksLimit:5, callback:v=>v+'m'} }
      }
    }
  });
  updateWeeklyStats();
}

function updateWeeklyChart() {
  if (!weeklyChart) return;
  const c = getThemeColors();
  const dark = state.theme === 'dark';
  const orderedDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const todayName = DAYS[new Date().getDay()];
  const raw = DATA.weeklyWorkouts[state.weeklyMetric];
  const dataMap = {}; DAYS.forEach((d,i)=>dataMap[d]=raw[i]);
  weeklyChart.data.datasets[0].data = orderedDays.map(d=>dataMap[d]??0);
  weeklyChart.data.datasets[0].label = state.weeklyMetric === 'duration' ? 'Minutes' : 'Calories';
  weeklyChart.data.datasets[0].backgroundColor = orderedDays.map(d => d===todayName?'rgba(34,197,94,1)':(dark?'rgba(59,130,246,.45)':'rgba(59,130,246,.55)'));
  weeklyChart.options.scales.y.ticks.callback = v => state.weeklyMetric==='duration'?v+'m':v;
  weeklyChart.options.scales.x.ticks.color = c.label;
  weeklyChart.options.scales.y.ticks.color = c.label;
  weeklyChart.options.scales.y.grid.color  = c.grid;
  weeklyChart.options.plugins.tooltip.backgroundColor = c.tooltip;
  weeklyChart.options.plugins.tooltip.borderColor     = c.tooltipBorder;
  weeklyChart.options.plugins.tooltip.titleColor      = c.tooltipText;
  weeklyChart.options.plugins.tooltip.bodyColor       = c.label;
  weeklyChart.update('active');
  updateWeeklyStats();
}

function updateWeeklyStats() {
  if (!weeklyChart) return;
  const data = weeklyChart.data.datasets[0].data;
  const total = data.reduce((a,b)=>a+b,0);
  const avg   = Math.round(total / data.filter(v=>v>0).length) || 0;
  const best  = Math.max(...data);
  const setEl = (id,v) => { const el=document.getElementById(id); if(el) el.textContent=fmt(v); };
  setEl('weeklyTotal', total); setEl('weeklyAvg', avg); setEl('weeklyBest', best);
  const lbl = document.querySelector('.chart-summary-row .summary-stat:first-child .summary-lbl');
  if (lbl) lbl.textContent = state.weeklyMetric === 'duration' ? 'Total min' : 'Total kcal';
}

/* ──────────────────────────────────────────────────────────────────
   TREND CHART (Dashboard)
────────────────────────────────────────────────────────────────────*/
function getTrendLabels(range) {
  const labels = [], now = new Date();
  for (let i = range-1; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate()-i);
    labels.push(range <= 7 ? DAYS[d.getDay()] : `${MONTHS[d.getMonth()].slice(0,3)} ${d.getDate()}`);
  }
  return labels;
}

function buildTrendChart() {
  const canvas = document.getElementById('trendChart'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const c = getThemeColors();
  const data   = DATA.trends[state.trendMetric][state.trendRange];
  const labels = getTrendLabels(state.trendRange);
  const grad = ctx.createLinearGradient(0,0,0,240);
  grad.addColorStop(0,'rgba(34,197,94,.25)'); grad.addColorStop(1,'rgba(34,197,94,.00)');

  trendChart = new Chart(ctx, {
    type:'line',
    data:{ labels, datasets:[{ data, borderColor:'#22c55e', borderWidth:2.5, fill:true, backgroundColor:grad, tension:.45, pointRadius:data.length<=7?5:3, pointHoverRadius:7, pointBackgroundColor:'#22c55e', pointBorderColor:'#fff', pointBorderWidth:2 }] },
    options:{
      responsive:true, maintainAspectRatio:false,
      animation:{ duration:1000, easing:'easeOutQuart' },
      interaction:{ mode:'index', intersect:false },
      plugins:{ legend:{display:false}, tooltip:{ backgroundColor:c.tooltip, borderColor:c.tooltipBorder, borderWidth:1, titleColor:c.tooltipText, bodyColor:c.label, padding:12, cornerRadius:10,
        callbacks:{ label:item=>{ const u={weight:'kg',pace:'min/km',strength:'kg'}; return `  ${item.raw} ${u[state.trendMetric]||''}`; } }
      }},
      scales:{
        x:{ grid:{display:false}, border:{display:false}, ticks:{color:c.label, font:{size:11}, maxTicksLimit:state.trendRange===7?7:8, maxRotation:0} },
        y:{ grid:{color:c.grid}, border:{display:false}, ticks:{ color:c.label, font:{size:11}, maxTicksLimit:5, callback:v=>{ const u={weight:'kg',pace:'/km',strength:'kg'}; return v+(u[state.trendMetric]||''); } } }
      }
    }
  });
  updateTrendStats();
}

function updateTrendChart() {
  if (!trendChart) return;
  const c    = getThemeColors();
  const data = DATA.trends[state.trendMetric][state.trendRange];
  const grad = trendChart.ctx.createLinearGradient(0,0,0,240);
  grad.addColorStop(0,'rgba(34,197,94,.25)'); grad.addColorStop(1,'rgba(34,197,94,.00)');
  trendChart.data.labels = getTrendLabels(state.trendRange);
  trendChart.data.datasets[0].data = data;
  trendChart.data.datasets[0].backgroundColor = grad;
  trendChart.data.datasets[0].pointRadius = data.length<=7?5:3;
  const u = {weight:'kg',pace:'/km',strength:'kg'};
  trendChart.options.scales.x.ticks.color = c.label;
  trendChart.options.scales.y.ticks.color = c.label;
  trendChart.options.scales.y.grid.color  = c.grid;
  trendChart.options.scales.x.ticks.maxTicksLimit = state.trendRange===7?7:8;
  trendChart.options.scales.y.ticks.callback = v=>v+(u[state.trendMetric]||'');
  trendChart.options.plugins.tooltip.backgroundColor = c.tooltip;
  trendChart.options.plugins.tooltip.borderColor     = c.tooltipBorder;
  trendChart.options.plugins.tooltip.titleColor      = c.tooltipText;
  trendChart.options.plugins.tooltip.bodyColor       = c.label;
  const rl = {7:'Last 7 days',30:'Last 30 days',90:'Last 3 months'}[state.trendRange];
  const ml = {weight:'Weight tracking',pace:'Running pace',strength:'Strength (max lift)'}[state.trendMetric];
  const sub = $('#trendSubtitle'); if(sub) sub.textContent=`${ml} · ${rl}`;
  trendChart.update('active');
  updateTrendStats();
}

function updateTrendStats() {
  const data = DATA.trends[state.trendMetric][state.trendRange];
  const current = data[data.length-1], start = data[0];
  const delta = +(current - start).toFixed(2);
  const u = {weight:' kg',pace:' min/km',strength:' kg'}[state.trendMetric]||'';
  const setEl=(id,v)=>{ const e=document.getElementById(id); if(e) e.textContent=v; };
  setEl('trendCurrent', current+u); setEl('trendStart', start+u);
  const isGood = state.trendMetric==='strength' ? delta>0 : delta<0;
  const deltaEl = $('#trendDelta'), wrapEl = $('#trendDeltaWrap'), labelEl = $('#trendDeltaLabel');
  if(deltaEl) { deltaEl.textContent=(delta>0?'+':'')+delta+u; deltaEl.className='trend-delta__val '+(isGood?'positive':'negative'); }
  if(labelEl) labelEl.textContent = isGood?'Great progress!':'Needs attention';
  if(wrapEl) { wrapEl.style.background=isGood?'rgba(34,197,94,.08)':'rgba(239,68,68,.08)'; wrapEl.style.borderColor=isGood?'rgba(34,197,94,.25)':'rgba(239,68,68,.25)'; }
}

/* ──────────────────────────────────────────────────────────────────
   GOAL BARS (Dashboard)
────────────────────────────────────────────────────────────────────*/
function animateProgress(id, pct, delay=0) {
  const el = document.getElementById(id); if(!el) return;
  setTimeout(()=>{ el.style.width = clamp(pct,0,100)+'%'; if(pct>=100) el.classList.add('progress-fill--complete'); }, delay);
}
function initGoals() {
  const d = DATA.daily, g = DATA.goals;
  const wkTotal = DATA.weeklyWorkouts.duration.reduce((a,b)=>a+b,0);
  animateProgress('progressSteps',    d.steps/g.steps*100,    200);
  animateProgress('progressCalories', d.calories/g.calories*100, 350);
  animateProgress('progressWorkouts', wkTotal/g.workouts*100, 500);
  animateProgress('progressActive',   d.activeMinutes/g.active*100, 650);
}

/* ──────────────────────────────────────────────────────────────────
   WORKOUT CARDS (shared renderer)
────────────────────────────────────────────────────────────────────*/
function buildWorkoutCard(w, delay=0) {
  const segs = 5;
  const bars = Array.from({length:segs},(_,i)=>{
    let cls='int-seg';
    if(i<w.intensity) cls+=w.intensity>=5?' lit-red':w.intensity>=4?' lit-orange':' lit';
    return `<div class="${cls}"></div>`;
  }).join('');
  const intLabel = ['','Easy','Light','Moderate','Hard','Max'][w.intensity]||'';
  const card = document.createElement('article');
  card.className = 'workout-card'; card.setAttribute('role','listitem'); card.tabIndex=0;
  card.style.animationDelay = `${delay}s`;
  card.innerHTML = `
    <div class="workout-icon" style="background:${w.color}22;color:${w.color}">${w.icon}</div>
    <div class="workout-body">
      <div class="workout-name">${w.name}</div>
      <div class="workout-meta">${w.type.charAt(0).toUpperCase()+w.type.slice(1)} · ${w.date}</div>
      <div class="workout-stats">
        <div class="w-stat"><span class="w-stat-val">${w.duration}<small>min</small></span><span class="w-stat-lbl">Duration</span></div>
        <div class="w-stat"><span class="w-stat-val">${w.calories}</span><span class="w-stat-lbl">Calories</span></div>
      </div>
    </div>
    <div class="workout-intensity"><div class="intensity-bar-wrap">${bars}</div><span class="int-label">${intLabel}</span></div>`;
  return card;
}

function renderWorkouts(containerId, workouts) {
  const container = document.getElementById(containerId); if (!container) return;
  container.innerHTML = '';
  workouts.forEach((w,i) => container.appendChild(buildWorkoutCard(w, 0.05+i*0.06)));
}

/* ──────────────────────────────────────────────────────────────────
   ACTIVITY HISTORY TABLE (shared)
────────────────────────────────────────────────────────────────────*/
function renderHistoryTable(tbodyId, filter='all') {
  const tbody = document.getElementById(tbodyId); if(!tbody) return;
  const filtered = filter==='all' ? DATA.workouts : DATA.workouts.filter(w=>w.type===filter);
  tbody.innerHTML = '';
  filtered.forEach((w,i)=>{
    const dots = Array.from({length:5},(_,j)=>`<div class="ht-dot${j<w.intensity?' on':''}"></div>`).join('');
    const tr = document.createElement('tr');
    tr.style.animationDelay = `${i*0.04}s`;
    tr.innerHTML = `
      <td><div class="ht-activity"><div class="ht-icon" style="background:${w.color}22;color:${w.color}">${w.icon}</div><span class="ht-name">${w.name}</span></div></td>
      <td>${w.date}</td>
      <td>${w.duration} min</td>
      <td>${w.calories} kcal</td>
      <td><span class="ht-type-badge ${w.type}">${w.type.charAt(0).toUpperCase()+w.type.slice(1)}</span></td>
      <td><div class="ht-intensity">${dots}</div></td>`;
    tbody.appendChild(tr);
  });
}

/* ──────────────────────────────────────────────────────────────────
   DASHBOARD INIT
────────────────────────────────────────────────────────────────────*/
function initDashboard() {
  setGreeting();
  updateDateDisplay();
  updateMetricCards();
  ['sparkSteps','sparkCalories','sparkDistance','sparkActive'].forEach((id,i)=>{
    createSparkline(id, ['steps','calories','distance','active'][i]);
  });
  buildWeeklyChart();
  buildTrendChart();
  initGoals();
  renderWorkouts('workoutsList', DATA.workouts.slice(0,6));
  renderHistoryTable('historyTableBody', 'all');

  // Weekly metric toggle
  $$('.ctrl-btn').forEach(btn => btn.addEventListener('click', function(){
    $$('.ctrl-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
    this.classList.add('active'); this.setAttribute('aria-pressed','true');
    state.weeklyMetric = this.dataset.metric;
    updateWeeklyChart();
  }));
  // Trend metric
  $$('.tab-btn').forEach(btn => btn.addEventListener('click', function(){
    $$('.tab-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
    this.classList.add('active'); this.setAttribute('aria-pressed','true');
    state.trendMetric = this.dataset.trend;
    updateTrendChart();
  }));
  // Trend range
  $$('.range-btn:not([data-wr])').forEach(btn => btn.addEventListener('click', function(){
    $$('.range-btn:not([data-wr])').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
    this.classList.add('active'); this.setAttribute('aria-pressed','true');
    state.trendRange = parseInt(this.dataset.range);
    updateTrendChart();
  }));
  // History filter (dashboard)
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', function(){
    $$('[data-filter]').forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
    renderHistoryTable('historyTableBody', this.dataset.filter);
  }));
  // Export
  $('#exportCSV')?.addEventListener('click', ()=>{
    const data=DATA.trends[state.trendMetric][state.trendRange];
    const labels=getTrendLabels(state.trendRange);
    const rows=[['Date',state.trendMetric],...labels.map((l,i)=>[l,data[i]])];
    const blob=new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download=`fitpulse-${state.trendMetric}-${state.trendRange}d.csv`; a.click();
    showToast('CSV exported successfully','📥');
  });
  $('#exportPDF')?.addEventListener('click',()=>showToast('PDF export requires a server — use CSV instead.','📄','warning'));

  // Goal notifications
  setTimeout(()=>showToast("You've smashed your weekly workout goal! 315 / 300 min",'🎉'),1500);
  setTimeout(()=>showToast('1,580 more steps to hit your daily goal!','👟'),3500);
}

/* ──────────────────────────────────────────────────────────────────
   WORKOUTS PAGE INIT
────────────────────────────────────────────────────────────────────*/
function initWorkoutsPage() {
  renderWorkouts('workoutLibraryList', DATA.workouts);
  renderHistoryTable('historyTableBody2','all');
  buildVolumeChart();
  buildPRGrid();

  // Log workout button
  $('#logWorkoutBtn')?.addEventListener('click',()=>showToast('Workout logging form coming soon!','📝'));

   // Log Meal button
  $('#logMealBtn')?.addEventListener('click',()=>showToast('Meal logging form coming soon!','📝'));

  // Workout type tabs
  $$('.wt-tab').forEach(tab=>tab.addEventListener('click',function(){
    $$('.wt-tab').forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false');});
    this.classList.add('active'); this.setAttribute('aria-selected','true');
    const filter = this.dataset.wt;
    const filtered = filter==='all' ? DATA.workouts : DATA.workouts.filter(w=>w.type===filter);
    renderWorkouts('workoutLibraryList', filtered);
    renderHistoryTable('historyTableBody2', filter==='all'?'all':filter);
  }));

  // History filter 2
  $$('[data-filter2]').forEach(btn=>btn.addEventListener('click',function(){
    $$('[data-filter2]').forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
    renderHistoryTable('historyTableBody2', this.dataset.filter2);
  }));
}

function buildVolumeChart() {
  const canvas = document.getElementById('volumeChart'); if(!canvas||volumeChart) return;
  const ctx = canvas.getContext('2d');
  const c = getThemeColors();
  const weeks = ['Wk 1','Wk 2','Wk 3','Wk 4'];
  const datasets = [
    { label:'Cardio',      data:[120,145,110,165], backgroundColor:'rgba(34,197,94,.7)',   borderRadius:6 },
    { label:'Strength',    data:[90,100,120,95],   backgroundColor:'rgba(59,130,246,.7)',  borderRadius:6 },
    { label:'Flexibility', data:[40,35,50,40],     backgroundColor:'rgba(168,85,247,.7)', borderRadius:6 },
    { label:'HIIT',        data:[30,55,40,60],     backgroundColor:'rgba(249,115,22,.7)', borderRadius:6 },
  ];
  volumeChart = new Chart(ctx, {
    type:'bar',
    data:{ labels:weeks, datasets },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ position:'bottom', labels:{ color:c.label, font:{size:11,family:'DM Sans'}, boxWidth:10, padding:16 } }, tooltip:{ backgroundColor:c.tooltip, borderColor:c.tooltipBorder, borderWidth:1, titleColor:c.tooltipText, bodyColor:c.label, padding:10, cornerRadius:8, callbacks:{label:i=>`  ${i.dataset.label}: ${i.raw} min`} } },
      scales:{ x:{ stacked:true, grid:{display:false}, border:{display:false}, ticks:{color:c.label} }, y:{ stacked:true, grid:{color:c.grid}, border:{display:false}, ticks:{color:c.label, callback:v=>v+'m'} } }
    }
  });
}

function rebuildVolumeChart() {
  if (!volumeChart) return;
  const c = getThemeColors();
  volumeChart.options.plugins.legend.labels.color = c.label;
  volumeChart.options.scales.x.ticks.color = c.label;
  volumeChart.options.scales.y.ticks.color = c.label;
  volumeChart.options.scales.y.grid.color  = c.grid;
  volumeChart.update();
}

function buildPRGrid() {
  const grid = document.getElementById('prGrid'); if(!grid) return;
  grid.innerHTML='';
  DATA.progress.prs.forEach((pr,i)=>{
    const card=document.createElement('div'); card.className='pr-card'; card.style.animationDelay=`${i*.06}s`;
    card.innerHTML=`<div class="pr-icon">${pr.icon}</div><div class="pr-exercise">${pr.exercise}</div><div class="pr-val">${pr.val} <span class="pr-unit">${pr.unit}</span></div><div class="pr-date">📅 ${pr.date}</div><div class="pr-badge">${pr.badge}</div>`;
    grid.appendChild(card);
  });
}

/* ──────────────────────────────────────────────────────────────────
   NUTRITION PAGE INIT
────────────────────────────────────────────────────────────────────*/
function initNutritionPage() {
  buildMacroCards();
  buildCalIntakeChart();
  buildMacroDonut();
  buildHydration();
  buildMealsList();
  buildNutritionHistory();
}

function buildMacroCards() {
  const grid = document.getElementById('macroGrid'); if(!grid) return;
  const macros = [
    { key:'calories', label:'Calories',    unit:'kcal', color:'#22c55e', delay:.05 },
    { key:'protein',  label:'Protein',     unit:'g',    color:'#3b82f6', delay:.10 },
    { key:'carbs',    label:'Carbohydrates',unit:'g',   color:'#f97316', delay:.15 },
    { key:'fat',      label:'Fat',          unit:'g',   color:'#eab308', delay:.20 },
  ];
  grid.innerHTML='';
  macros.forEach(m=>{
    const d = DATA.nutrition.macros[m.key];
    const pct = Math.round(d.consumed/d.goal*100);
    const card=document.createElement('div'); card.className='macro-card'; card.style.animationDelay=`${m.delay}s`;
    card.innerHTML=`
      <div class="macro-card__top">
        <span class="macro-label">${m.label}</span>
        <span class="macro-pct-badge" style="color:${m.color};background:${m.color}18">${pct}%</span>
      </div>
      <div class="macro-val" style="color:${m.color}">${fmt(d.consumed)} <small style="font-size:.5em;color:var(--text-secondary)">${m.unit}</small></div>
      <div class="macro-goal">Goal: ${fmt(d.goal)} ${m.unit}</div>
      <div class="macro-bar"><div class="macro-bar-fill" style="width:0%;background:${m.color}" id="mbar-${m.key}"></div></div>`;
    grid.appendChild(card);
    setTimeout(()=>{ const el=document.getElementById(`mbar-${m.key}`); if(el) el.style.width=clamp(pct,0,100)+'%'; }, 400);
  });
}

function buildCalIntakeChart() {
  const canvas=document.getElementById('calorieIntakeChart'); if(!canvas||calIntakeChart) return;
  const ctx=canvas.getContext('2d'); const c=getThemeColors();
  const labels=getTrendLabels(7);
  const target=new Array(7).fill(2400);
  const grad=ctx.createLinearGradient(0,0,0,220);
  grad.addColorStop(0,'rgba(34,197,94,.3)'); grad.addColorStop(1,'rgba(34,197,94,.00)');

  calIntakeChart=new Chart(ctx,{
    type:'line',
    data:{ labels, datasets:[
      { label:'Consumed', data:DATA.nutrition.calorieHistory, borderColor:'#22c55e', borderWidth:2.5, fill:true, backgroundColor:grad, tension:.4, pointRadius:4, pointBackgroundColor:'#22c55e', pointBorderColor:'#fff', pointBorderWidth:2 },
      { label:'Target',   data:target, borderColor:'rgba(239,68,68,.5)', borderWidth:1.5, borderDash:[5,5], fill:false, tension:0, pointRadius:0 }
    ]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{position:'bottom',labels:{color:c.label,font:{size:11,family:'DM Sans'},boxWidth:10,padding:14}}, tooltip:{backgroundColor:c.tooltip,borderColor:c.tooltipBorder,borderWidth:1,titleColor:c.tooltipText,bodyColor:c.label,padding:10,cornerRadius:8} },
      scales:{ x:{grid:{display:false},border:{display:false},ticks:{color:c.label,font:{size:11}}}, y:{grid:{color:c.grid},border:{display:false},ticks:{color:c.label,font:{size:11},callback:v=>v+' kcal'}} }
    }
  });
}
function rebuildCalIntakeChart() {
  if(!calIntakeChart) return;
  const c=getThemeColors();
  calIntakeChart.options.plugins.legend.labels.color=c.label;
  calIntakeChart.options.scales.x.ticks.color=c.label;
  calIntakeChart.options.scales.y.ticks.color=c.label;
  calIntakeChart.options.scales.y.grid.color=c.grid;
  calIntakeChart.update();
}

function buildMacroDonut() {
  const canvas=document.getElementById('macroDonutChart'); if(!canvas||macroDonutChart) return;
  const ctx=canvas.getContext('2d'); const c=getThemeColors();
  macroDonutChart=new Chart(ctx,{
    type:'doughnut',
    data:{ labels:['Protein','Carbs','Fat'], datasets:[{ data:[142*4, 220*4, 58*9], backgroundColor:['#3b82f6','#f97316','#eab308'], borderColor:'transparent', borderWidth:0, hoverOffset:8 }] },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'68%',
      plugins:{ legend:{position:'bottom',labels:{color:c.label,font:{size:11,family:'DM Sans'},boxWidth:10,padding:14}}, tooltip:{backgroundColor:c.tooltip,borderColor:c.tooltipBorder,borderWidth:1,titleColor:c.tooltipText,bodyColor:c.label,padding:10,cornerRadius:8,callbacks:{label:i=>{const t=[142*4,220*4,58*9].reduce((a,b)=>a+b,0);return`  ${i.label}: ${Math.round(i.raw/t*100)}%`;}}} }
    }
  });
}
function rebuildMacroDonut() {
  if(!macroDonutChart) return;
  const c=getThemeColors();
  macroDonutChart.options.plugins.legend.labels.color=c.label;
  macroDonutChart.update();
}

function buildHydration() {
  const container=document.getElementById('hydrationGlasses'); if(!container) return;
  container.innerHTML='';
  for(let i=0;i<8;i++){
    const btn=document.createElement('button');
    btn.className='glass-btn'+(i<state.waterGlasses?' filled':'');
    btn.innerHTML='💧'; btn.setAttribute('aria-label',`Glass ${i+1}${i<state.waterGlasses?' (filled)':''}`);
    btn.addEventListener('click',()=>{
      if(i<state.waterGlasses){ state.waterGlasses=i; }
      else { state.waterGlasses=i+1; }
      buildHydration();
      const pctEl=document.getElementById('hydrationPct');
      if(pctEl) pctEl.textContent=`${Math.round(state.waterGlasses/8*100)}% complete`;
    });
    container.appendChild(btn);
  }
  $('#addWaterBtn')?.addEventListener('click',()=>{
    if(state.waterGlasses<8){ state.waterGlasses++; buildHydration();
      if(state.waterGlasses===8) showToast('Hydration goal reached! 💧','🎉');
    } else showToast('Daily water goal already complete!','💧');
  });
}

function buildMealsList() {
  const list=document.getElementById('mealsList'); if(!list) return;
  list.innerHTML='';
  DATA.nutrition.meals.forEach((m,i)=>{
    const item=document.createElement('div'); item.className='meal-item'; item.style.animationDelay=`${i*.06}s`;
    item.innerHTML=`
      <div class="meal-icon">${m.icon}</div>
      <div class="meal-body">
        <div class="meal-name">${m.name}</div>
        <div class="meal-time">${m.time}</div>
        <div class="meal-macros">
          <span class="meal-macro">Protein: <span>${m.protein}g</span></span>
          <span class="meal-macro">Carbs: <span>${m.carbs}g</span></span>
          <span class="meal-macro">Fat: <span>${m.fat}g</span></span>
        </div>
      </div>
      <div class="meal-cal">${m.cal}<small>kcal</small></div>`;
    list.appendChild(item);
  });
}

function buildNutritionHistory() {
  const tbody=document.getElementById('nutritionHistoryBody'); if(!tbody) return;
  tbody.innerHTML='';
  DATA.nutrition.history.forEach(h=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${h.date}</td><td>${h.cal} kcal</td><td>${h.protein}g</td><td>${h.carbs}g</td><td>${h.fat}g</td><td>${'💧'.repeat(Math.round(h.water/2))} ${h.water}/8</td>`;
    tbody.appendChild(tr);
  });
}

/* ──────────────────────────────────────────────────────────────────
   PROGRESS PAGE INIT
────────────────────────────────────────────────────────────────────*/
function initProgressPage() {
  buildBodyStats();
  buildWeightProgress();
  buildFitnessScore();
  buildMilestones();
  buildMonthlySummary();

  // Weight range tabs
  $$('[data-wr]').forEach(btn=>btn.addEventListener('click',function(){
    $$('[data-wr]').forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
    state.weightRange=parseInt(this.dataset.wr);
    rebuildWeightProgress();
  }));
}

function buildBodyStats() {
  const grid=document.getElementById('bodyStatsGrid'); if(!grid) return;
  grid.innerHTML='';
  DATA.progress.bodyStats.forEach((s,i)=>{
    const card=document.createElement('div'); card.className='body-stat-card'; card.style.animationDelay=`${i*.06}s`;
    card.innerHTML=`<div class="body-stat-icon">${s.icon}</div><div class="body-stat-val">${s.val} <small>${s.unit}</small></div><div class="body-stat-lbl">${s.label}</div><div class="body-stat-change ${s.pos?'pos':'neg'}">${s.change}</div>`;
    grid.appendChild(card);
  });
}

function buildWeightProgress() {
  const canvas=document.getElementById('weightProgressChart'); if(!canvas||weightProgressChart) return;
  const ctx=canvas.getContext('2d'); const c=getThemeColors();
  const data=DATA.progress.weightHistory[state.weightRange];
  const labels=getTrendLabels(state.weightRange);
  const grad=ctx.createLinearGradient(0,0,0,220);
  grad.addColorStop(0,'rgba(59,130,246,.25)'); grad.addColorStop(1,'rgba(59,130,246,.00)');
  weightProgressChart=new Chart(ctx,{
    type:'line',
    data:{ labels, datasets:[{ label:'Weight', data, borderColor:'#3b82f6', borderWidth:2.5, fill:true, backgroundColor:grad, tension:.4, pointRadius:data.length<=30?2:0, pointHoverRadius:5, pointBackgroundColor:'#3b82f6', pointBorderColor:'#fff', pointBorderWidth:2 }] },
    options:{
      responsive:true, maintainAspectRatio:false, animation:{duration:900},
      plugins:{ legend:{display:false}, tooltip:{backgroundColor:c.tooltip,borderColor:c.tooltipBorder,borderWidth:1,titleColor:c.tooltipText,bodyColor:c.label,padding:10,cornerRadius:8,callbacks:{label:i=>`  ${i.raw} kg`}} },
      scales:{ x:{grid:{display:false},border:{display:false},ticks:{color:c.label,font:{size:11},maxTicksLimit:8,maxRotation:0}}, y:{grid:{color:c.grid},border:{display:false},ticks:{color:c.label,font:{size:11},callback:v=>v+' kg'}} }
    }
  });
}
function rebuildWeightProgress() {
  if (!weightProgressChart) return;
  const c=getThemeColors();
  const data=DATA.progress.weightHistory[state.weightRange];
  const grad=weightProgressChart.ctx.createLinearGradient(0,0,0,220);
  grad.addColorStop(0,'rgba(59,130,246,.25)'); grad.addColorStop(1,'rgba(59,130,246,.00)');
  weightProgressChart.data.labels=getTrendLabels(state.weightRange);
  weightProgressChart.data.datasets[0].data=data;
  weightProgressChart.data.datasets[0].backgroundColor=grad;
  weightProgressChart.data.datasets[0].pointRadius=data.length<=30?2:0;
  weightProgressChart.options.scales.x.ticks.color=c.label;
  weightProgressChart.options.scales.y.ticks.color=c.label;
  weightProgressChart.options.scales.y.grid.color=c.grid;
  weightProgressChart.options.scales.x.ticks.maxTicksLimit=8;
  weightProgressChart.update('active');
}

function buildFitnessScore() {
  const canvas=document.getElementById('fitnessScoreChart'); if(!canvas||fitnessScoreChart) return;
  const ctx=canvas.getContext('2d'); const c=getThemeColors();
  const labels=['Cardio','Strength','Flexibility','Speed','Endurance','Recovery'];
  const data=[82,88,70,75,85,78];
  fitnessScoreChart=new Chart(ctx,{
    type:'radar',
    data:{ labels, datasets:[
      { label:'Current',  data, borderColor:'#22c55e', backgroundColor:'rgba(34,197,94,.15)', borderWidth:2, pointBackgroundColor:'#22c55e', pointRadius:4 },
      { label:'3mo ago',  data:[70,75,65,68,72,70], borderColor:'rgba(59,130,246,.5)', backgroundColor:'rgba(59,130,246,.08)', borderWidth:1.5, borderDash:[4,4], pointBackgroundColor:'#3b82f6', pointRadius:3 }
    ]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{position:'bottom',labels:{color:c.label,font:{size:11,family:'DM Sans'},boxWidth:10,padding:14}}, tooltip:{backgroundColor:c.tooltip,borderColor:c.tooltipBorder,borderWidth:1,titleColor:c.tooltipText,bodyColor:c.label,padding:10,cornerRadius:8} },
      scales:{ r:{ min:0, max:100, grid:{color:c.grid}, angleLines:{color:c.grid}, pointLabels:{color:c.label,font:{size:11,family:'DM Sans'}}, ticks:{display:false} } }
    }
  });
}
function rebuildFitnessScore() {
  if(!fitnessScoreChart) return;
  const c=getThemeColors();
  fitnessScoreChart.options.plugins.legend.labels.color=c.label;
  fitnessScoreChart.options.scales.r.grid.color=c.grid;
  fitnessScoreChart.options.scales.r.angleLines.color=c.grid;
  fitnessScoreChart.options.scales.r.pointLabels.color=c.label;
  fitnessScoreChart.update();
}

function buildMilestones() {
  const grid=document.getElementById('milestonesGrid'); if(!grid) return;
  grid.innerHTML='';
  DATA.progress.milestones.forEach((m,i)=>{
    const card=document.createElement('div');
    card.className=`milestone-card${m.earned?' earned':''}`;
    card.style.animationDelay=`${i*.06}s`;
    card.innerHTML=`<div class="milestone-emoji">${m.emoji}</div><div class="milestone-name">${m.name}</div><div class="milestone-desc">${m.desc}</div><span class="milestone-status ${m.earned?'earned':'locked'}">${m.earned?'✓ Earned':'🔒 Locked'}</span>`;
    grid.appendChild(card);
  });
}

function buildMonthlySummary() {
  const tbody=document.getElementById('monthlySummaryBody'); if(!tbody) return;
  tbody.innerHTML='';
  DATA.progress.monthly.forEach(m=>{
    const pos=m.wtChange.startsWith('-');
    const tr=document.createElement('tr');
    tr.innerHTML=`<td><strong>${m.month}</strong></td><td>${m.workouts}</td><td>${m.avgDur} min</td><td>${fmt(m.totalCal)} kcal</td><td>${fmt(m.avgSteps)}</td><td style="color:${pos?'var(--brand-green-dk)':'var(--brand-red)'}"><strong>${m.wtChange}</strong></td>`;
    tbody.appendChild(tr);
  });
}

/* ──────────────────────────────────────────────────────────────────
   TOAST
────────────────────────────────────────────────────────────────────*/
function showToast(message, icon='💡', type='info', duration=4000) {
  const c=$('#toastContainer'); if(!c) return;
  const t=document.createElement('div');
  const titles={info:'FitPulse',warning:'Heads up',error:'Error'};
  t.className=`toast${type==='warning'?' toast--warning':type==='error'?' toast--error':''}`;
  t.innerHTML=`<span class="toast-icon">${icon}</span><div class="toast-body"><div class="toast-title">${icon==='🎉'?'Goal Achieved!':icon==='📥'?'Export Ready':titles[type]}</div><div class="toast-msg">${message}</div></div><button class="toast-close" onclick="this.parentElement.remove()">×</button>`;
  c.appendChild(t);
  setTimeout(()=>{ t.style.animation='toastOut .35s ease both'; t.addEventListener('animationend',()=>t.remove()); }, duration);
}

/* ──────────────────────────────────────────────────────────────────
   WINDOW RESIZE — redraw charts
────────────────────────────────────────────────────────────────────*/
let resizeTimer;
window.addEventListener('resize', ()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{
    [weeklyChart,trendChart,volumeChart,calIntakeChart,macroDonutChart,weightProgressChart,fitnessScoreChart].forEach(c=>c&&c.resize());
  }, 200);
});

/* ──────────────────────────────────────────────────────────────────
   BOOT
────────────────────────────────────────────────────────────────────*/
function boot() {
  applyTheme(state.theme);
  chartsInitialised['dashboard'] = true;
  initDashboard();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();