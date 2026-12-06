// SISTEMA 006 — Territorios y grietas (Crecimiento celular)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Autómata de crecimiento. Las semillas se expanden hasta colisionar.

const CONFIG = {
  semilla: 26482,
  cantidadSemillas: 60,    // Cantidad de territorios
  grosorBorde: 2,          // Grosor de las "grietas" entre células
  fondo: 245,              // Color base (papel/esmalte)
  tinta: 20,               // Color de las grietas
  base: 800                // Espacio lógico de trabajo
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
  loadPixels();
  
  // 1. Inicializar grid vacío (-1) y colocar semillas
  let grid = new Int16Array(w * h).fill(-1);
  let semillas = [];
  
  for (let i = 0; i < CONFIG.cantidadSemillas; i++) {
    let x = floor(random(w));
    let y = floor(random(h));
    let idx = y * w + x;
    grid[idx] = i;
    semillas.push({ x, y, id: i });
  }
  
  // 2. Fase de crecimiento (Autómata celular)
  let creciendo = true;
  while (creciendo) {
    creciendo = false;
    // Recorremos el grid. Para evitar sesgo de dirección, podríamos aleatorizar, 
    // pero para velocidad y reproducibilidad simple, usamos un buffer de cambios.
    let nuevos = new Int16Array(w * h).fill(-1);
    
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let idx = y * w + x;
        if (grid[idx] !== -1) continue; // Ya está ocupado
        
        // Mirar vecinos (arriba, abajo, izq, der)
        let vecinos = [
          grid[(y - 1) * w + x],
          grid[(y + 1) * w + x],
          grid[y * w + (x - 1)],
          grid[y * w + (x + 1)]
        ];
        
        // Si algún vecino tiene territorio, lo adoptamos (el primero que encuentre)
        for (let v of vecinos) {
          if (v !== -1) {
            nuevos[idx] = v;
            creciendo = true;
            break;
          }
        }
      }
    }
    
    // Aplicar cambios
    for (let i = 0; i < nuevos.length; i++) {
      if (nuevos[i] !== -1) grid[i] = nuevos[i];
    }
  }
  
  // 3. Renderizado a píxeles
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let idx = y * w + x;
      let id = grid[idx];
      
      // Detectar bordes (grietas)
      let esBorde = false;
      if (x > 0 && grid[idx - 1] !== id) esBorde = true;
      if (x < w - 1 && grid[idx + 1] !== id) esBorde = true;
      if (y > 0 && grid[idx - w] !== id) esBorde = true;
      if (y < h - 1 && grid[idx + w] !== id) esBorde = true;
      
      let pix = idx * 4;
      if (esBorde) {
        pixels[pix] = CONFIG.tinta;
        pixels[pix + 1] = CONFIG.tinta;
        pixels[pix + 2] = CONFIG.tinta;
        pixels[pix + 3] = 255;
      } else {
        // Color basado en el ID para diferenciar territorios sutilmente
        // Usamos un tono gris/azulado muy suave para mantener la estética de grabado
        let tono = map(id, 0, CONFIG.cantidadSemillas, 220, 240);
        pixels[pix] = tono;
        pixels[pix + 1] = tono;
        pixels[pix + 2] = tono + 5; // Ligero tinte azulado
        pixels[pix + 3] = 255;
      }
    }
  }
  updatePixels();
}

// ---------- EXPORTACIÓN PNG ----------
function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-006_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();
  console.log('PNG listo.');
}

// ---------- EXPORTACIÓN SVG (Simulado con rects para mantener coherencia) ----------
// Nota: Voronoi real en SVG requiere librerías complejas. 
// Para mantener la serie coherente y sin dependencias, exportamos una cuadrícula de rects.
// Es pesado pero vectorial puro.
function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  randomSeed(CONFIG.semilla);
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  // Para SVG, usamos una resolución menor para que el archivo no pese 500MB
  const resSVG = 800; 
  const u = px / resSVG;
  
  let w = resSVG;
  let h = resSVG;
  let grid = new Int16Array(w * h).fill(-1);
  
  for (let i = 0; i < CONFIG.cantidadSemillas; i++) {
    let x = floor(random(w));
    let y = floor(random(h));
    grid[y * w + x] = i;
  }
  
  let creciendo = true;
  while (creciendo) {
    creciendo = false;
    let nuevos = new Int16Array(w * h).fill(-1);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let idx = y * w + x;
        if (grid[idx] !== -1) continue;
        let vecinos = [grid[(y - 1) * w + x], grid[(y + 1) * w + x], grid[y * w + (x - 1)], grid[y * w + (x + 1)]];
        for (let v of vecinos) {
          if (v !== -1) { nuevos[idx] = v; creciendo = true; break; }
        }
      }
    }
    for (let i = 0; i < nuevos.length; i++) { if (nuevos[i] !== -1) grid[i] = nuevos[i]; }
  }
  
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- SISTEMA 006 — Territorios. Autor: Matías Zelarayán. Semilla: ${CONFIG.semilla} -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g>
`;
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let idx = y * w + x;
      let id = grid[idx];
      let esBorde = (x > 0 && grid[idx - 1] !== id) || (x < w - 1 && grid[idx + 1] !== id) ||
                    (y > 0 && grid[idx - w] !== id) || (y < h - 1 && grid[idx + w] !== id);
      
      if (esBorde) {
        svg += `<rect x="${(x * u).toFixed(1)}" y="${(y * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" fill="rgb(${CONFIG.tinta},${CONFIG.tinta},${CONFIG.tinta})"/>\n`;
      } else {
        let tono = map(id, 0, CONFIG.cantidadSemillas, 220, 240);
        svg += `<rect x="${(x * u).toFixed(1)}" y="${(y * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" fill="rgb(${tono},${tono},${tono + 5})"/>\n`;
      }
    }
  }
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-006_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 's') { saveCanvas(`sistema-006_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}