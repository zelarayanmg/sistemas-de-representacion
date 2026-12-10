// SISTEMA 012 — Flujo cromático (Action painting)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Partículas que se mueven siguiendo un campo de ruido Perlin,
//          dejando estelas de color. El matiz rota con el tiempo.
//          Primer sistema dinámico del programa.

const CONFIG = {
  semilla: 86406,
  cantidadParticulas: 300,
  duracionFrames: 600,     // Cuántos frames dura la "pintura"
  velocidad: 2.5,
  grosor: 1.5,
  alpha: 40,               // Transparencia de la estela
  ruidoEscala: 0.005,      // Escala del campo de ruido
  fondo: 15,               // Fondo oscuro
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
let frameActual = 0;
let trazos = [];  // Para exportar SVG: guardamos cada trazo como línea

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  colorMode(HSB, 360, 100, 100, 100);
  inicializarParticulas();
}

function inicializarParticulas() {
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);
  particulas = [];
  trazos = [];
  frameActual = 0;
  
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulas.push({
      x: random(width),
      y: random(height),
      px: 0,
      py: 0,
      id: i
    });
  }
  
  background(CONFIG.fondo);
}

function draw() {
  if (frameActual >= CONFIG.duracionFrames) {
    noLoop();
    return;
  }
  
  strokeWeight(CONFIG.grosor);
  strokeCap(ROUND);
  
  // El matiz rota con el tiempo → flujo cromático
  const hueBase = (frameActual / CONFIG.duracionFrames) * 360;
  
  for (let p of particulas) {
    // Guardar posición anterior
    p.px = p.x;
    p.py = p.y;
    
    // Calcular ángulo según campo de ruido
    const angulo = noise(p.x * CONFIG.ruidoEscala, p.y * CONFIG.ruidoEscala, frameActual * 0.005) * TWO_PI * 2;
    
    // Mover partícula
    p.x += cos(angulo) * CONFIG.velocidad;
    p.y += sin(angulo) * CONFIG.velocidad;
    
    // Rebote en bordes (wrap)
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;
    
    // Color: matiz base + variación por partícula
    const h = (hueBase + p.id * (360 / CONFIG.cantidadParticulas)) % 360;
    const s = 75;
    const b = 90;
    
    // Dibujar trazo
    stroke(h, s, b, CONFIG.alpha);
    line(p.px, p.py, p.x, p.y);
    
    // Guardar trazo para SVG
    trazos.push({
      x1: p.px, y1: p.py,
      x2: p.x,  y2: p.y,
      h: h, s: s, b: b,
      a: CONFIG.alpha
    });
  }
  
  frameActual++;
  
  // Mostrar progreso
  if (frameActual % 60 === 0) {
    console.log(`frame ${frameActual}/${CONFIG.duracionFrames}`);
  }
}

function exportarPNG(px, etiqueta) {
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  
  // Regenerar la obra completa a la nueva resolución
  const previo = width;
  resizeCanvas(px, px);
  inicializarParticulas();
  
  // Avanzar la simulación hasta el final
  for (let f = 0; f < CONFIG.duracionFrames; f++) {
    const hueBase = (f / CONFIG.duracionFrames) * 360;
    for (let p of particulas) {
      p.px = p.x;
      p.py = p.y;
      const angulo = noise(p.x * CONFIG.ruidoEscala, p.y * CONFIG.ruidoEscala, f * 0.005) * TWO_PI * 2;
      p.x += cos(angulo) * CONFIG.velocidad * (px / CONFIG.base);
      p.y += sin(angulo) * CONFIG.velocidad * (px / CONFIG.base);
      if (p.x < 0) p.x = px;
      if (p.x > px) p.x = 0;
      if (p.y < 0) p.y = px;
      if (p.y > px) p.y = 0;
      const h = (hueBase + p.id * (360 / CONFIG.cantidadParticulas)) % 360;
      stroke(h, 75, 90, CONFIG.alpha);
      strokeWeight(CONFIG.grosor * (px / CONFIG.base));
      line(p.px, p.py, p.x, p.y);
    }
  }
  
  saveCanvas(`sistema-012_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  inicializarParticulas();
  console.log('PNG listo.');
}

function exportarSVG(anchoCm, etiqueta) {
  console.log(`Exportando SVG ${anchoCm}cm · semilla ${CONFIG.semilla}...`);
  
  const pxPorCm = 37.795;
  const px = anchoCm * pxPorCm;
  const escala = px / CONFIG.base;
  
  // Regenerar trazos a la nueva resolución
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);
  
  let particulasSVG = [];
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulasSVG.push({
      x: random(px),
      y: random(px),
      px: 0, py: 0,
      id: i
    });
  }
  
  let trazosSVG = [];
  
  for (let f = 0; f < CONFIG.duracionFrames; f++) {
    const hueBase = (f / CONFIG.duracionFrames) * 360;
    for (let p of particulasSVG) {
      p.px = p.x;
      p.py = p.y;
      const angulo = noise(p.x * CONFIG.ruidoEscala / escala, p.y * CONFIG.ruidoEscala / escala, f * 0.005) * TWO_PI * 2;
      p.x += cos(angulo) * CONFIG.velocidad * escala;
      p.y += sin(angulo) * CONFIG.velocidad * escala;
      if (p.x < 0) p.x = px;
      if (p.x > px) p.x = 0;
      if (p.y < 0) p.y = px;
      if (p.y > px) p.y = 0;
      const h = (hueBase + p.id * (360 / CONFIG.cantidadParticulas)) % 360;
      trazosSVG.push({
        x1: p.px, y1: p.py,
        x2: p.x, y2: p.y,
        h: h, s: 75, b: 90,
        a: CONFIG.alpha / 100
      });
    }
  }
  
  // Convertir HSB a RGB para SVG
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${anchoCm}cm" height="${anchoCm}cm" viewBox="0 0 ${px} ${px}">
  <!-- 
    SISTEMA 012 — Flujo cromático (Action painting)
    Programa: Sistemas de representación
    Autor: Matías Zelarayán
    Semilla: ${CONFIG.semilla}
    Fecha: ${new Date().toISOString().split('T')[0]}
    Técnica: partículas siguiendo campo de ruido Perlin, matiz rotativo
    Parámetros: particulas=${CONFIG.cantidadParticulas} frames=${CONFIG.duracionFrames} velocidad=${CONFIG.velocidad}
  -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo * 2.55 | 0},${CONFIG.fondo * 2.55 | 0},${CONFIG.fondo * 2.55 | 0})"/>
  <g stroke-width="${(CONFIG.grosor * escala).toFixed(2)}" stroke-linecap="round" fill="none">
`;
  
  for (let t of trazosSVG) {
    const rgb = hsbToRgb(t.h, t.s, t.b);
    svg += `    <line x1="${t.x1.toFixed(1)}" y1="${t.y1.toFixed(1)}" x2="${t.x2.toFixed(1)}" y2="${t.y2.toFixed(1)}" stroke="rgba(${rgb.r},${rgb.g},${rgb.b},${t.a.toFixed(3)})"/>\n`;
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-012_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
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
  if (key === 'r') {
    CONFIG.semilla = floor(random(100000));
    inicializarParticulas();
    loop();
  }
  if (key === ' ') {
    // Pausar/reanudar
    if (isLooping()) noLoop();
    else loop();
  }
  if (key === 's') { saveCanvas(`sistema-012_preview_sem${CONFIG.semilla}_f${frameActual}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log(`semilla: ${CONFIG.semilla} · frame: ${frameActual}/${CONFIG.duracionFrames}`);
}