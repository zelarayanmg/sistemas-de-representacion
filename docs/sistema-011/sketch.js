// SISTEMA 011 — Territorios cromáticos (Mosaico / Vidriera)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Autómata de crecimiento celular (Voronoi) con color sólido por territorio.

const PALETAS = {
  bizantina:  ['#D4AF37', '#1E3A8A', '#7C2D92', '#B91C1C', '#0F766E', '#F59E0B', '#4C1D95'],
  art_nouveau:['#4A5D23', '#8B6F47', '#8B2626', '#C9A227', '#2F4F4F', '#6B4423'],
  andina:     ['#C1440E', '#8B4513', '#D4A574', '#5C3317', '#E8C39E', '#A0522D', '#CD853F'],
  bauhaus:    ['#E63946', '#1D3557', '#F4A261', '#264653', '#2A9D8F', '#000000']
};

const CONFIG = {
  semilla: 61647,       // <-- Cambiá 42 por 61647
  paleta: 'bauhaus',    // <-- Cambiá 'bizantina' por 'bauhaus'
  cantidadSemillas: 40,
  grosorBorde: 3,       // "Plomo" de la vidriera
  colorPlomo: '#1a1a1a',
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
  
  const w = width;
  const h = height;
  const colores = PALETAS[CONFIG.paleta];
  
  loadPixels();
  
  // 1. Grid vacío + semillas
  let grid = new Int16Array(w * h).fill(-1);
  for (let i = 0; i < CONFIG.cantidadSemillas; i++) {
    let x = floor(random(w));
    let y = floor(random(h));
    grid[y * w + x] = i;
  }
  
  // 2. Autómata de crecimiento
  let creciendo = true;
  while (creciendo) {
    creciendo = false;
    let nuevos = new Int16Array(w * h).fill(-1);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let idx = y * w + x;
        if (grid[idx] !== -1) continue;
        let vecinos = [
          grid[(y - 1) * w + x], grid[(y + 1) * w + x],
          grid[y * w + (x - 1)], grid[y * w + (x + 1)]
        ];
        for (let v of vecinos) {
          if (v !== -1) { nuevos[idx] = v; creciendo = true; break; }
        }
      }
    }
    for (let i = 0; i < nuevos.length; i++) {
      if (nuevos[i] !== -1) grid[i] = nuevos[i];
    }
  }
  
  // 3. Asignar un color por territorio (determinista según la semilla)
  let colorPorTerritorio = [];
  for (let i = 0; i < CONFIG.cantidadSemillas; i++) {
    colorPorTerritorio[i] = colores[floor(random(colores.length))];
  }
  
  // 4. Renderizado a píxeles
  const rgbPlomo = hexToRgb(CONFIG.colorPlomo);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let idx = y * w + x;
      let id = grid[idx];
      
      // FIX: Si es borde o es un píxel no asignado (-1), lo pintamos como plomo
      let esBorde = id === -1 || 
                    (x > 0 && grid[idx - 1] !== id) || (x < w - 1 && grid[idx + 1] !== id) ||
                    (y > 0 && grid[idx - w] !== id) || (y < h - 1 && grid[idx + w] !== id);
      
      let pix = idx * 4;
      if (esBorde) {
        pixels[pix] = rgbPlomo.r;
        pixels[pix + 1] = rgbPlomo.g;
        pixels[pix + 2] = rgbPlomo.b;
        pixels[pix + 3] = 255;
      } else {
        const rgb = hexToRgb(colorPorTerritorio[id]);
        pixels[pix] = rgb.r;
        pixels[pix + 1] = rgb.g;
        pixels[pix + 2] = rgb.b;
        pixels[pix + 3] = 255;
      }
    }
  }
  updatePixels();
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16)
  };
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-011_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  
  // 1. Renderizar a la resolución base para capturar la imagen exacta
  const previo = width;
  resizeCanvas(CONFIG.base, CONFIG.base);
  redraw();
  
  // 2. Obtener la imagen como data URI base64
  const canvas = document.querySelector('canvas');
  const dataURL = canvas.toDataURL('image/png');
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  
  // 3. Crear el SVG contenedor con la imagen incrustada
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 011 — Territorios cromáticos (Mosaico / Vidriera)
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Paleta: ${CONFIG.paleta}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: autómata de crecimiento celular. Imagen raster incrustada en contenedor vectorial para optimización.
  -->
  <image width="100%" height="100%" xlink:href="${dataURL}" preserveAspectRatio="none"/>
</svg>`;
  
  // 4. Descargar
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-011_${etiqueta}_sem${CONFIG.semilla}_${CONFIG.paleta}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  
  // 5. Restaurar tamaño del canvas
  resizeCanvas(previo, previo);
  redraw();
  console.log('SVG optimizado listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 'p') {
    const paletas = Object.keys(PALETAS);
    const idx = paletas.indexOf(CONFIG.paleta);
    CONFIG.paleta = paletas[(idx + 1) % paletas.length];
    redraw();
  }
  if (key === 's') { saveCanvas(`sistema-011_preview_sem${CONFIG.semilla}_${CONFIG.paleta}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log(`semilla: ${CONFIG.semilla} · paleta: ${CONFIG.paleta}`);
}