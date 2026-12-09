// SISTEMA 008 — Campos de color (Acuarela digital)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Círculos translúcidos superpuestos que simulan pigmento acumulado.

const PALETA = [
  [180, 60, 80],   // Azul verdoso
  [220, 70, 75],   // Azul profundo
  [340, 65, 80],   // Rosa/magenta
  [30, 75, 85],    // Naranja/ocre
  [50, 70, 90],    // Amarillo cálido
  [120, 50, 70]    // Verde suave
];

const CONFIG = {
  semilla: 55580,
  cantidadPinceladas: 40,
  circulosPorPincelada: 25,
  radioMax: 80,
  alpha: 15,
  fondo: 248,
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
  colorMode(HSB, 360, 100, 100, 100);
  
  background(CONFIG.fondo);
  noStroke();
  
  const u = width / CONFIG.base;

  for (let p = 0; p < CONFIG.cantidadPinceladas; p++) {
    const cx = random(width);
    const cy = random(height);
    const colorIdx = floor(random(PALETA.length));
    const [h, s, b] = PALETA[colorIdx];
    
    for (let c = 0; c < CONFIG.circulosPorPincelada; c++) {
      const offset = random(-30, 30) * u;
      const x = cx + offset;
      const y = cy + offset;
      const radio = random(20, CONFIG.radioMax) * u;
      const alpha = random(5, CONFIG.alpha);
      
      fill(h, s, b, alpha);
      ellipse(x, y, radio * 2, radio * 2);
    }
  }
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-008_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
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
  <!-- SISTEMA 008 — Campos de color. Autor: Matías Zelarayán. Semilla: ${CONFIG.semilla} -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g>
`;
  
  for (let p = 0; p < CONFIG.cantidadPinceladas; p++) {
    const cx = random(px);
    const cy = random(px);
    const colorIdx = floor(random(PALETA.length));
    const [h, s, b] = PALETA[colorIdx];
    
    // Convertir HSB a RGB para SVG
    const rgb = hsbToRgb(h, s, b);
    
    for (let c = 0; c < CONFIG.circulosPorPincelada; c++) {
      const offset = random(-30, 30) * u;
      const x = cx + offset;
      const y = cy + offset;
      const radio = random(20, CONFIG.radioMax) * u;
      const alpha = random(5, CONFIG.alpha) / 100;
      
      svg += `    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radio.toFixed(1)}" fill="rgba(${rgb.r},${rgb.g},${rgb.b},${alpha.toFixed(3)})"/>\n`;
    }
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-008_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function hsbToRgb(h, s, b) {
  s /= 100;
  b /= 100;
  const c = b * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = b - c;
  let r, g, bl;
  if (h < 60) { r = c; g = x; bl = 0; }
  else if (h < 120) { r = x; g = c; bl = 0; }
  else if (h < 180) { r = 0; g = c; bl = x; }
  else if (h < 240) { r = 0; g = x; bl = c; }
  else if (h < 300) { r = x; g = 0; bl = c; }
  else { r = c; g = 0; bl = x; }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((bl + m) * 255)
  };
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 's') { saveCanvas(`sistema-008_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}