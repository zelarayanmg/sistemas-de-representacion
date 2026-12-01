// SISTEMA 001 — La grilla y su perturbación
// Programa de investigación: Sistemas de representación

const CONFIG = {
  semilla: 42,      // misma semilla = misma obra, a cualquier resolución
  cantidad: 24,     // líneas por eje
  pertMax: 30,      // perturbación en el núcleo
  pertMin: 4,       // perturbación en el borde
  grosor: 1,
  fondo: 245,
  tinta: 20,
  base: 800         // espacio de coordenadas de referencia
};

// Tamaños de exportación (cuadrado, 300 DPI)
const EXPORTS = {
  '1': { etiqueta: 'web4K',     px: 3840 },
  '2': { etiqueta: 'print30cm', px: 3543 },
  '3': { etiqueta: 'print60cm', px: 7087 }
};

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);  // 1 píxel = 1 píxel: exportaciones exactas
  noLoop();
}

function draw() {
  randomSeed(CONFIG.semilla);
  background(CONFIG.fondo);
  stroke(CONFIG.tinta);

  const u = width / CONFIG.base;        // factor de escala
  strokeWeight(CONFIG.grosor * u);      // el trazo crece con la obra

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

function exportar(px, etiqueta) {
  const previo = width;
  console.log(`Exportando ${px}px · semilla ${CONFIG.semilla}...`);
  resizeCanvas(px, px);
  redraw();                                  // redibuja a la nueva escala
  saveCanvas(`sistema-001_${etiqueta}_sem${CONFIG.semilla}_${px}px`, 'png');
  resizeCanvas(previo, previo);
  redraw();                                  // vuelve a la vista de trabajo
  console.log('Listo.');
}

function keyPressed() {
  if (key === 'r') { CONFIG.semilla = floor(Math.random() * 100000); redraw(); }
  if (key === 's') { saveCanvas(`sistema-001_preview_sem${CONFIG.semilla}`, 'png'); }
  if (EXPORTS[key]) { exportar(EXPORTS[key].px, EXPORTS[key].etiqueta); }
  console.log('semilla actual:', CONFIG.semilla);
}