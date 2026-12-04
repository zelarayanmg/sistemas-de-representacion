// SISTEMA 004 — Cartografía del viento (Flujo orgánico con estela)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán

const CONFIG = {
  semilla: 35059,
  cantidadParticulas: 400,
  escalaRuido: 0.005,
  velocidadViento: 1.5,
  vidaParticula: 150,
  grosorTrazo: 0.8,
  fondo: 240,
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

let particulas = [];
let tiempo = 0;
let estaAnimando = false;
let ultimoMovimiento = 0;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);
  
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulas.push({
      x: random(width),
      y: random(height),
      vx: 0,
      vy: 0,
      vida: random(CONFIG.vidaParticula),
      maxVida: CONFIG.vidaParticula
    });
  }
  
  background(CONFIG.fondo);
}

function draw() {
  tiempo += 0.01;
  
  noStroke();
  fill(CONFIG.fondo, 15);
  rect(0, 0, width, height);
  
  stroke(CONFIG.tinta);
  strokeWeight(CONFIG.grosor);
  strokeCap(ROUND);
  
  const u = width / CONFIG.base;
  
  for (let p of particulas) {
    let anguloViento = noise(
      p.x * CONFIG.escalaRuido, 
      p.y * CONFIG.escalaRuido, 
      tiempo
    ) * TWO_PI * 2;
    
    if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
      let d = dist(p.x, p.y, mouseX, mouseY);
      let radioInfluencia = 200 * u;
      
      if (d < radioInfluencia) {
        let fuerza = map(d, 0, radioInfluencia, 0.3, 0);
        let anguloHuida = atan2(p.y - mouseY, p.x - mouseX);
        anguloViento = lerp(anguloViento, anguloHuida, fuerza);
      }
    }
    
    let vxObjetivo = cos(anguloViento) * CONFIG.velocidadViento * u;
    let vyObjetivo = sin(anguloViento) * CONFIG.velocidadViento * u;
    
    p.vx = lerp(p.vx, vxObjetivo, 0.1);
    p.vy = lerp(p.vy, vyObjetivo, 0.1);
    
    let xAnterior = p.x;
    let yAnterior = p.y;
    p.x += p.vx;
    p.y += p.vy;
    
    line(xAnterior, yAnterior, p.x, p.y);
    
    p.vida--;
    
    if (p.vida <= 0 || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
      p.x = random(width);
      p.y = random(height);
      p.vx = 0;
      p.vy = 0;
      p.vida = p.maxVida;
    }
  }
  
  if (millis() - ultimoMovimiento > 2000 && estaAnimando) {
    noLoop();
    estaAnimando = false;
  }
}

function mouseMoved() {
  ultimoMovimiento = millis();
  if (!estaAnimando) {
    loop();
    estaAnimando = true;
  }
  return false;
}

function mouseDragged() {
  ultimoMovimiento = millis();
  if (!estaAnimando) {
    loop();
    estaAnimando = true;
  }
  return false;
}

function exportarPNG(px, etiqueta) {
  const previo = width;
  console.log(`Exportando PNG ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  
  background(CONFIG.fondo);
  randomSeed(CONFIG.semilla);
  noiseSeed(CONFIG.semilla);
  
  particulas = [];
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    particulas.push({
      x: random(width),
      y: random(height),
      vx: 0,
      vy: 0,
      vida: random(CONFIG.vidaParticula),
      maxVida: CONFIG.vidaParticula
    });
  }
  
  tiempo = 0;
  for (let frame = 0; frame < 100; frame++) {
    draw();
  }
  
  saveCanvas(`sistema-004_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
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
  <!-- SISTEMA 004 — Cartografía del viento. Autor: Matías Zelarayán. Semilla: ${CONFIG.semilla} -->
  <rect width="100%" height="100%" fill="rgb(${CONFIG.fondo},${CONFIG.fondo},${CONFIG.fondo})"/>
  <g stroke="rgb(${CONFIG.tinta},${CONFIG.tinta},${CONFIG.tinta})" stroke-width="${CONFIG.grosor * u}" fill="none" stroke-linecap="round">
`;
  
  for (let i = 0; i < CONFIG.cantidadParticulas; i++) {
    let x = random(px);
    let y = random(px);
    let pasos = 20;
    
    for (let paso = 0; paso < pasos; paso++) {
      let anguloViento = noise(x * CONFIG.escalaRuido * u, y * CONFIG.escalaRuido * u) * TWO_PI * 2;
      let x2 = x + cos(anguloViento) * CONFIG.velocidadViento * u * 3;
      let y2 = y + sin(anguloViento) * CONFIG.velocidadViento * u * 3;
      
      svg += `    <line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"/>\n`;
      x = x2;
      y = y2;
    }
  }
  
  svg += `  </g>\n</svg>`;
  
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sistema-004_${etiqueta}_sem${CONFIG.semilla}_${anchoCm}cm.svg`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('SVG listo.');
}

function keyPressed() {
  if (key === 'r') { 
    CONFIG.semilla = floor(Math.random() * 100000); 
    background(CONFIG.fondo);
    randomSeed(CONFIG.semilla);
    noiseSeed(CONFIG.semilla);
    redraw();
  }
  if (key === 's') { saveCanvas(`sistema-004_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS_PNG[key]) { exportarPNG(EXPORTS_PNG[key].px, EXPORTS_PNG[key].etiqueta); }
  if (EXPORTS_SVG[key]) { exportarSVG(EXPORTS_SVG[key].cm, EXPORTS_SVG[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}