// SISTEMA 009 — Espectro y territorio (Mapa de calor)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Ruido Perlin 2D mapeado a gradiente espectral (azul→cian→verde→amarillo→rojo).

const CONFIG = {
  semilla: 79021,
  escalaRuido: 0.008,
  resolucion: 4,       // Tamaño de cada "celda" de datos (menor = más detalle)
  fondo: 10,           // Fondo oscuro para resaltar el espectro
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
  
  const w = width;
  const h = height;
  loadPixels();
  
  const res = CONFIG.resolucion;
  const cols = ceil(w / res);
  const rows = ceil(h / res);
  
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // Calcular valor de ruido (0 a 1)
      const n = noise(x * res * CONFIG.escalaRuido, y * res * CONFIG.escalaRuido);
      
      // Mapear a color espectral
      const color = mapaEspectral(n);
      
      // Pintar el bloque de píxeles
      for (let py = 0; py < res && (y * res + py) < h; py++) {
        for (let px = 0; px < res && (x * res + px) < w; px++) {
          const idx = ((y * res + py) * w + (x * res + px)) * 4;
          pixels[idx] = color.r;
          pixels[idx + 1] = color.g;
          pixels[idx + 2] = color.b;
          pixels[idx + 3] = 255;
        }
      }
    }
  }
  
  updatePixels();
}

/**
 * Mapea un valor 0-1 a un gradiente espectral:
 * 0.0 = azul frío, 0.25 = cian, 0.5 = verde, 0.75 = amarillo, 1.0 = rojo caliente
 */
function mapaEspectral(valor) {
  let r, g, b;
  
  if (valor < 0.25) {
    // Azul → Cian
    const t = valor / 0.25;
    r = 0;
    g = floor(lerp(0, 255, t));
    b = 255;
  } else if (valor < 0.5) {
    // Cian → Verde
    const t = (valor - 0.25) / 0.25;
    r = 0;
    g = 255;
    b = floor(lerp(255, 0, t));
  } else if (valor < 0.75) {
    // Verde → Amarillo
    const t = (valor - 0.5) / 0.25;
    r = floor(lerp(0, 255, t));
    g = 255;
    b = 0;
  } else {
    // Amarillo → Rojo
    const t = (valor - 0.75) / 0.25;
    r = 255;
    g = floor(lerp(255, 0, t));
    b = 0;
  }
  
  return { r, g, b };
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-009_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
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
  const res = CONFIG.resolucion * 2; // Resolución un poco mayor para SVG
  const cols = ceil(px / res);
  const rows = ceil(px / res);
  
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 009 — Espectro y territorio
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: ruido Perlin 2D mapeado a gradiente espectral
    Parámetros: escalaRuido=${CONFIG.escalaRuido} resolucion=${CONFIG.resolucion}
  -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g>
`;
  
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const n = noise(x * res * CONFIG.escalaRuido * (CONFIG.base / px), y * res * CONFIG.escalaRuido * (CONFIG.base / px));
      const color = mapaEspectral(n);
      svg += `    <rect x="${(x * res).toFixed(1)}" y="${(y * res).toFixed(1)}" width="${res}" height="${res}" fill="rgb(${color.r},${color.g},${color.b})"/>\n`;
    }
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-009_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(random(100000)); redraw(); }
  if (key === 's') { saveCanvas(`sistema-009_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}