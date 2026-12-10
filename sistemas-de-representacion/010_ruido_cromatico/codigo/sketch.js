// SISTEMA 010 — Ruido cromático (Glitch y fotografía digital)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Ruido Perlin 2D mapeado a HSV (Matiz, Saturación, Brillo) píxel por píxel.

const CONFIG = {
  semilla: 16230,       // Semilla para el generador de ruido
  escalaRuido: 0.02,      // Escala del ruido (menor = manchas más grandes)
  rangoH: [0, 360],       // Rango de Matiz (0-360)
  rangoS: [60, 100],      // Rango de Saturación
  rangoV: [40, 100],      // Rango de Brillo (Value)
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
  
  loadPixels();
  const w = width;
  const h = height;
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Calcular ruido para este píxel
      const n = noise(x * CONFIG.escalaRuido, y * CONFIG.escalaRuido, CONFIG.semilla * 0.01);
      
      // Mapear ruido a HSV
      const hue = map(n, 0, 1, CONFIG.rangoH[0], CONFIG.rangoH[1]);
      const sat = map(noise(x * CONFIG.escalaRuido * 2, y * CONFIG.escalaRuido * 2), 0, 1, CONFIG.rangoS[0], CONFIG.rangoS[1]);
      const val = map(noise(x * CONFIG.escalaRuido * 3, y * CONFIG.escalaRuido * 3), 0, 1, CONFIG.rangoV[0], CONFIG.rangoV[1]);
      
      // Convertir HSV a RGB para el array de píxeles
      const rgb = hsvToRgb(hue / 360, sat / 100, val / 100);
      
      const idx = (y * w + x) * 4;
      pixels[idx] = rgb.r;
      pixels[idx + 1] = rgb.g;
      pixels[idx + 2] = rgb.b;
      pixels[idx + 3] = 255;
    }
  }
  updatePixels();
}

// Función auxiliar rápida para convertir HSV a RGB
function hsvToRgb(h, s, v) {
  let r, g, b;
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-010_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  
  // Renderizar a la resolución base para incrustar en SVG
  const previo = width;
  resizeCanvas(CONFIG.base, CONFIG.base);
  redraw();
  
  // Obtener la imagen como data URI base64
  const canvas = document.querySelector('canvas');
  const dataURL = canvas.toDataURL('image/png');
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 010 — Ruido cromático
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: Ruido Perlin 2D mapeado a HSV. Imagen raster incrustada en contenedor vectorial.
  -->
  <image width="100%" height="100%" xlink:href="${dataURL}" preserveAspectRatio="none"/>
</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-010_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  
  // Restaurar tamaño
  resizeCanvas(previo, previo);
  redraw();
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 's') { saveCanvas(`sistema-010_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}