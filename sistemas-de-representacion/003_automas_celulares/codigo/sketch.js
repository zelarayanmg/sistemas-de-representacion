// SISTEMA 003 — Autómatas celulares (Juego de la Vida)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán

const CONFIG = {
  semilla: 32527,
  tamanoCelda: 8,
  probabilidadVida: 0.3,
  generaciones: 100,
  fondo: 15,
  viva: 240,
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

let grid, cols, filas;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  noLoop();
  
  cols = floor(width / CONFIG.tamanoCelda);
  filas = floor(height / CONFIG.tamanoCelda);
}

function draw() {
  randomSeed(CONFIG.semilla);
  
  // Inicializar grid aleatorio
  grid = crearGrid();
  
  // Evolucionar N generaciones
  for (let i = 0; i < CONFIG.generaciones; i++) {
    grid = evolucionar(grid);
  }
  
  // Dibujar resultado final
  background(CONFIG.fondo);
  noStroke();
  
  const u = width / CONFIG.base;
  
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < filas; j++) {
      if (grid[i][j] === 1) {
        fill(CONFIG.viva);
        rect(i * CONFIG.tamanoCelda * u, j * CONFIG.tamanoCelda * u, CONFIG.tamanoCelda * u, CONFIG.tamanoCelda * u);
      }
    }
  }
}

function crearGrid() {
  let g = [];
  for (let i = 0; i < cols; i++) {
    g[i] = [];
    for (let j = 0; j < filas; j++) {
      g[i][j] = random() < CONFIG.probabilidadVida ? 1 : 0;
    }
  }
  return g;
}

function evolucionar(grid) {
  let siguiente = [];
  for (let i = 0; i < cols; i++) {
    siguiente[i] = [];
    for (let j = 0; j < filas; j++) {
      let vecinos = contarVecinos(grid, i, j);
      let estado = grid[i][j];
      
      // Reglas del Juego de la Vida
      if (estado === 1 && (vecinos < 2 || vecinos > 3)) {
        siguiente[i][j] = 0; // Muere
      } else if (estado === 0 && vecinos === 3) {
        siguiente[i][j] = 1; // Nace
      } else {
        siguiente[i][j] = estado; // Mantiene
      }
    }
  }
  return siguiente;
}

function contarVecinos(grid, x, y) {
  let suma = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      let col = (x + i + cols) % cols;
      let fila = (y + j + filas) % filas;
      suma += grid[col][fila];
    }
  }
  suma -= grid[x][y];
  return suma;
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  cols = floor(width / CONFIG.tamanoCelda);
  filas = floor(height / CONFIG.tamanoCelda);
  redraw();
  saveCanvas(`sistema-003_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  cols = floor(width / CONFIG.tamanoCelda);
  filas = floor(height / CONFIG.tamanoCelda);
  redraw();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  
  randomSeed(CONFIG.semilla);
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  const u = px / CONFIG.base;
  const tamCeldaPx = CONFIG.tamanoCelda * u;
  
  const colsSVG = floor(px / tamCeldaPx);
  const filasSVG = floor(px / tamCeldaPx);
  
  // Generar grid
  let gridSVG = [];
  for (let i = 0; i < colsSVG; i++) {
    gridSVG[i] = [];
    for (let j = 0; j < filasSVG; j++) {
      gridSVG[i][j] = random() < CONFIG.probabilidadVida ? 1 : 0;
    }
  }
  
  // Evolucionar
  for (let gen = 0; gen < CONFIG.generaciones; gen++) {
    let siguiente = [];
    for (let i = 0; i < colsSVG; i++) {
      siguiente[i] = [];
      for (let j = 0; j < filasSVG; j++) {
        let vecinos = 0;
        for (let di = -1; di <= 1; di++) {
          for (let dj = -1; dj <= 1; dj++) {
            let col = (i + di + colsSVG) % colsSVG;
            let fila = (j + dj + filasSVG) % filasSVG;
            vecinos += gridSVG[col][fila];
          }
        }
        vecinos -= gridSVG[i][j];
        
        if (gridSVG[i][j] === 1 && (vecinos < 2 || vecinos > 3)) {
          siguiente[i][j] = 0;
        } else if (gridSVG[i][j] === 0 && vecinos === 3) {
          siguiente[i][j] = 1;
        } else {
          siguiente[i][j] = gridSVG[i][j];
        }
      }
    }
    gridSVG = siguiente;
  }
  
  // Construir SVG
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" 
     width="${anchoCm}cm" height="${anchoCm}cm" 
     viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 003 — Autómatas celulares
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: Juego de la Vida de Conway, ${CONFIG.generaciones} generaciones
  -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g fill="rgb(${CONFIG.viva},${CONFIG.viva},${CONFIG.viva})">
`;
  
  for (let i = 0; i < colsSVG; i++) {
    for (let j = 0; j < filasSVG; j++) {
      if (gridSVG[i][j] === 1) {
        svg += `    <rect x="${i * tamCeldaPx}" y="${j * tamCeldaPx}" width="${tamCeldaPx}" height="${tamCeldaPx}"/>\n`;
      }
    }
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-003_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(Math.random() * 100000); redraw(); }
  if (key === 's') { saveCanvas(`sistema-003_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}