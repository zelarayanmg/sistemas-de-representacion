// SISTEMA 005 — Topografía y grabado
// Programa de investigación: Sistemas de representación
// Matías Zelarayán

const CONFIG = {
  semilla: 23858,
  intervaloY: 25,
  escalaRuidoX: 0.004,
  escalaRuidoY: 0.005,
  amplitud: 120,
  paso: 8,
  margen: 50,
  temblor: 1.2,
  grosor: 1.0,
  grosorOrg: 0.4,
  fondo: 245,
  tinta: 20,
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
  noiseSeed(CONFIG.semilla);
  background(CONFIG.fondo);
  noFill();

  const u = width / CONFIG.base;

  for (let yBase = 0; yBase <= CONFIG.base + CONFIG.intervaloY; yBase += CONFIG.intervaloY) {
    const { pts, organico } = generarLinea(yBase);
    dibujarRaster(pts, organico, u);
  }
}

function generarLinea(yBase) {
  const pts = [];
  for (let x = -CONFIG.margen; x <= CONFIG.base + CONFIG.margen; x += CONFIG.paso) {
    const n = noise(x * CONFIG.escalaRuidoX, yBase * CONFIG.escalaRuidoY, CONFIG.semilla * 0.01);
    const d = map(n, 0, 1, -CONFIG.amplitud, CONFIG.amplitud);
    pts.push({ x: x, y: yBase + d });
  }
  const organico = pts.map(p => ({
    x: p.x + random(-CONFIG.temblor, CONFIG.temblor),
    y: p.y + random(-CONFIG.temblor, CONFIG.temblor)
  }));
  return { pts, organico };
}

function dibujarRaster(pts, organico, u) {
  stroke(CONFIG.tinta, CONFIG.tinta, CONFIG.tinta, 230);
  strokeWeight(CONFIG.grosor * u);
  curvaRaster(pts, u);
  
  stroke(CONFIG.tinta + 20, CONFIG.tinta + 20, CONFIG.tinta + 20, 90);
  strokeWeight(CONFIG.grosorOrg * u);
  curvaRaster(organico, u);
}

function curvaRaster(pts, u) {
  const n = pts.length;
  if (n < 2) return;
  noFill();
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    bezier(p1.x * u, p1.y * u, c1x * u, c1y * u, c2x * u, c2y * u, p2.x * u, p2.y * u);
  }
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-005_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);

  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  const u = px / CONFIG.base;

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- SISTEMA 005 — Topografía y grabado. Autor: Matías Zelarayán. Semilla: ${CONFIG.semilla} -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g fill="none" stroke-linecap="round">
`;

  for (let yBase = 0; yBase <= CONFIG.base + CONFIG.intervaloY; yBase += CONFIG.intervaloY) {
    const { pts, organico } = generarLinea(yBase);
    svg += `    <path stroke="rgba(${CONFIG.tinta},${CONFIG.tinta},${CONFIG.tinta},0.9)" stroke-width="${(CONFIG.grosor * u).toFixed(3)}" d="${pathSuave(pts, u)}"/>\n`;
    svg += `    <path stroke="rgba(${CONFIG.tinta + 20},${CONFIG.tinta + 20},${CONFIG.tinta + 20},0.35)" stroke-width="${(CONFIG.grosorOrg * u).toFixed(3)}" d="${pathSuave(organico, u)}"/>\n`;
  }

  svg += `  </g>\n</svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-005_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function pathSuave(pts, u) {
  const n = pts.length;
  if (n < 2) return '';
  let d = `M ${(pts[0].x * u).toFixed(2)} ${(pts[0].y * u).toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${(c1x * u).toFixed(2)} ${(c1y * u).toFixed(2)}, ${(c2x * u).toFixed(2)} ${(c2y * u).toFixed(2)}, ${(p2.x * u).toFixed(2)} ${(p2.y * u).toFixed(2)}`;
  }
  return d;
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 's') { saveCanvas(`sistema-005_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}