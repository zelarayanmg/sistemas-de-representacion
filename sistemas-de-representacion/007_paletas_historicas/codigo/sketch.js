// SISTEMA 007 — Paletas históricas
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Grilla perturbada con paletas cromáticas históricas

const PALETAS = {
  matisse: ['#E63946', '#F4A261', '#2A9D8F', '#264653', '#E9C46A'],
  rothko: ['#8B0000', '#4A0404', '#2F1B14', '#6B2D2D', '#A0522D'],
  andina: ['#C1440E', '#8B4513', '#D4A574', '#5C3317', '#E8C39E']
};

const CONFIG = {
  semilla: 9987,
  paleta: 'rothko',
  cantidad: 24,
  pertMax: 30,
  pertMin: 4,
  grosor: 8,
  fondo: 245,
  base: 800
};

const EXPORTS_PNG = {
  '1': { etiqueta: 'web4K',     px: 3840 },
  '2': { etiqueta: 'print30cm', px: 3543 },
  '3': { etiqueta: 'print60cm', px: 7087 }
};

const EXPORTS_SVG = {
  '4': { etiqueta: 'vector_30cm',  cm: 30 },
  '5': { etiqueta: 'vector_60cm',  cm: 60 },
  '6': { etiqueta: 'vector_120cm', cm: 120 }
};

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  noLoop();
  redraw();
}

function draw() {
  randomSeed(CONFIG.semilla);
  background(CONFIG.fondo);
  noFill();

  const u = width / CONFIG.base;
  strokeWeight(CONFIG.grosor * u);
  strokeCap(ROUND);

  const espacio = CONFIG.base / CONFIG.cantidad;
  const colores = PALETAS[CONFIG.paleta];

  for (let i = 0; i <= CONFIG.cantidad; i++) {
    const pos = i * espacio;
    const d = abs(i - CONFIG.cantidad / 2);
    const intensidad = map(d, 0, CONFIG.cantidad / 2, CONFIG.pertMax, CONFIG.pertMin);
    const dv = random(-intensidad, intensidad);
    const dh = random(-intensidad, intensidad);
    
    const colorIdx = floor(random(colores.length));
    stroke(colores[colorIdx]);
    
    line((pos + dv) * u, 0, (pos + dv) * u, height);
    stroke(colores[(colorIdx + 1) % colores.length]);
    line(0, (pos + dh) * u, width, (pos + dh) * u);
  }
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-007_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  randomSeed(CONFIG.semilla);
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  const u = px / CONFIG.base;
  
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- SISTEMA 007 — Paletas históricas. Autor: Matías Zelarayán. Semilla: ${CONFIG.semilla}. Paleta: ${CONFIG.paleta} -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g stroke-width="${CONFIG.grosor * u}" stroke-linecap="round" fill="none">
`;
  
  const espacio = CONFIG.base / CONFIG.cantidad;
  const colores = PALETAS[CONFIG.paleta];
  
  for (let i = 0; i <= CONFIG.cantidad; i++) {
    const pos = i * espacio;
    const d = abs(i - CONFIG.cantidad / 2);
    const intensidad = map(d, 0, CONFIG.cantidad / 2, CONFIG.pertMax, CONFIG.pertMin);
    const dv = random(-intensidad, intensidad);
    const dh = random(-intensidad, intensidad);
    
    const colorIdx = floor(random(colores.length));
    svg += `    <line x1="${(pos + dv) * u}" y1="0" x2="${(pos + dv) * u}" y2="${px}" stroke="${colores[colorIdx]}"/>\n`;
    svg += `    <line x1="0" y1="${(pos + dh) * u}" x2="${px}" y2="${(pos + dh) * u}" stroke="${colores[(colorIdx + 1) % colores.length]}"/>\n`;
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-007_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 'p') {
    const paletas = Object.keys(PALETAS);
    const idx = paletas.indexOf(CONFIG.paleta);
    CONFIG.paleta = paletas[(idx + 1) % paletas.length];
    redraw();
  }
  if (key === 's') { saveCanvas(`sistema-007_preview_sem${CONFIG.semilla}_${CONFIG.paleta}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log(`semilla: ${CONFIG.semilla} · paleta: ${CONFIG.paleta}`);
}