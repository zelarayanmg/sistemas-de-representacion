// SISTEMA 002 — Flujo orgánico
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: campo vectorial con ruido Perlin (flow field)

const CONFIG = {
  semilla: 1184,
  cantidadParticulas: 800,
  pasosPorParticula: 100,
  escalaRuido: 0.01,
  grosor: 1,
  fondo: 15,
  tinta: 200,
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

let particulas = [];

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  noLoop();
}

function draw() {
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);
  
  background(CONFIG.fondo);
  stroke(CONFIG.tinta);
  strokeWeight(CONFIG.grosor);
  noFill();
  
  const u = width / CONFIG.base;
  strokeWeight(CONFIG.grosor * u);
  
  // Crear partículas
  particulas = [];
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulas.push({
      x: random(width),
      y: random(height)
    });
  }
  
  // Dibujar trayectorias
  beginShape();
  for (let p of particulas) {
    let x = p.x;
    let y = p.y;
    
    for (let paso = 0; paso < CONFIG.pasosPorParticula; paso++) {
      // Calcular ángulo del campo vectorial en esta posición
      let angulo = noise(x * CONFIG.escalaRuido, y * CONFIG.escalaRuido) * TWO_PI * 2;
      
      // Mover partícula en esa dirección
      x += cos(angulo) * 2;
      y += sin(angulo) * 2;
      
      // Si sale del lienzo, reiniciar
      if (x < 0 || x > width || y < 0 || y > height) {
        x = random(width);
        y = random(height);
      }
      
      vertex(x, y);
    }
  }
  endShape();
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();
  saveCanvas(`sistema-002_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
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
<svg xmlns="http://www.w3.org/2000/svg" 
     width="${anchoCm}cm" height="${anchoCm}cm" 
     viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 002 — Flujo orgánico
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: campo vectorial con ruido Perlin
    Parámetros: partículas=${CONFIG.cantidadParticulas} pasos=${CONFIG.pasosPorParticula} escala=${CONFIG.escalaRuido}
  -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g stroke="rgb(${CONFIG.tinta},${CONFIG.tinta},${CONFIG.tinta})" 
     stroke-width="${CONFIG.grosor * u}" 
     fill="none">
`;
  
  // Generar trayectorias
  let particulasSVG = [];
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulasSVG.push({
      x: random(px),
      y: random(px)
    });
  }
  
  for (let p of particulasSVG) {
    let x = p.x;
    let y = p.y;
    let puntos = `${x},${y}`;
    
    for (let paso = 0; paso < CONFIG.pasosPorParticula; paso++) {
      let angulo = noise(x * CONFIG.escalaRuido * u, y * CONFIG.escalaRuido * u) * TWO_PI * 2;
      x += cos(angulo) * 2 * u;
      y += sin(angulo) * 2 * u;
      
      if (x < 0 || x > px || y < 0 || y > px) {
        x = random(px);
        y = random(px);
      }
      
      puntos += ` ${x},${y}`;
    }
    
    svg += `    <polyline points="${puntos}"/>\n`;
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-002_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(Math.random() * 100000); redraw(); }
  if (key === 's') { saveCanvas(`sistema-002_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}