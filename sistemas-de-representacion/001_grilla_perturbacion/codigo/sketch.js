// SISTEMA 001 — La grilla y su perturbación
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Exportación: PNG (raster) + SVG (vectorial)

const CONFIG = {
  semilla: 64882,
  cantidad: 24,
  pertMax: 30,
  pertMin: 4,
  grosor: 1,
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
}

function draw() {
  randomSeed(CONFIG.semilla);
  background(CONFIG.fondo);
  stroke(CONFIG.tinta);

  const u = width / CONFIG.base;
  strokeWeight(CONFIG.grosor * u);

  const espacio = CONFIG.base / CONFIG.cantidad;

  for (let i = 0; i <= CONFIG.cantidad; i++) {
    const pos = i * espacio;
    const d = abs(i - CONFIG.cantidad / 2);
    const intensidad = map(d, 0, CONFIG.cantidad / 2, CONFIG.pertMax, CONFIG.pertMin);
    const dv = random(-intensidad, intensidad);
    const dh = random(-intensidad, intensidad);
    line((pos + dv) * u, 0, (pos + dv) * u, height);
    line(0, (pos + dh) * u, width, (pos + dh) * u);
  }
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-001_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  
  // Fijar el azar para reproducibilidad
  randomSeed(CONFIG.semilla);
  
  // Calcular dimensiones en cm y puntos (1 cm = 37.795 px a 96 DPI)
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  const u = px / CONFIG.base;  // factor de escala
  
  // Construir el SVG como texto
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" 
     width="${anchoCm}cm" height="${anchoCm}cm" 
     viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 001 — La grilla y su perturbación
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Parámetros: cantidad=${CONFIG.cantidad} pertMax=${CONFIG.pertMax} pertMin=${CONFIG.pertMin}
  -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g stroke="rgb(${CONFIG.tinta},${CONFIG.tinta},${CONFIG.tinta})" 
     stroke-width="${CONFIG.grosor * u}" 
     fill="none">
`;
  
  // Generar las líneas (mismo algoritmo que el PNG)
  const espacio = CONFIG.base / CONFIG.cantidad;
  
  for (let i = 0; i <= CONFIG.cantidad; i++) {
    const pos = i * espacio;
    const d = abs(i - CONFIG.cantidad / 2);
    const intensidad = map(d, 0, CONFIG.cantidad / 2, CONFIG.pertMax, CONFIG.pertMin);
    const dv = random(-intensidad, intensidad);
    const dh = random(-intensidad, intensidad);
    
    // Línea vertical
    svg += `    <line x1="${(pos + dv) * u}" y1="0" x2="${(pos + dv) * u}" y2="${px}"/>\n`;
    // Línea horizontal
    svg += `    <line x1="0" y1="${(pos + dh) * u}" x2="${px}" y2="${(pos + dh) * u}"/>\n`;
  }
  
  svg += `  </g>\n</svg>`;
  
  // Descargar el archivo
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-001_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(Math.random() * 100000); redraw(); }
  if (key === 's') { saveCanvas(`sistema-001_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); } // <-- CORREGIDO: ahora usa .cm
  console.log('semilla actual:', CONFIG.semilla);
}