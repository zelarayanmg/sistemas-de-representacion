// SISTEMA 016 — Corrupción controlada
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Degradación sistemática a nivel de píxeles (desplazamiento, canales, bloques).
// Concepto: El error como acontecimiento material, no como filtro decorativo. 
//           (Ref: Cruce arte tecnología / Arte y código: estudiar qué sobrevive a la transformación).

const CONFIG = {
  semilla: 77205,          // <-- Tu semilla elegida
  nivelCorrupcion: 0.6,    // <-- 60%
  metodo: 0,               // <-- 0 es 'desplazamiento'
  base: 800
};

const METODOS = ['desplazamiento', 'canales_rgb', 'bloques'];
let imgBase;
let imgCorrupta;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  noLoop(); // Generamos frames estáticos por ahora (preparado para animación futura)
  generarSistema();
}

// 1. Genera la "imagen perfecta" base (una estructura rígida y ordenada)
function generarBase() {
  let gfx = createGraphics(CONFIG.base, CONFIG.base);
  gfx.pixelDensity(1);
  gfx.background(10);
  gfx.colorMode(HSB, 360, 100, 100, 100);
  gfx.noStroke();
  
  // Patrón base: grilla de círculos con gradiente radial
  let paso = 40;
  for (let y = 0; y < CONFIG.base; y += paso) {
    for (let x = 0; x < CONFIG.base; x += paso) {
      let d = dist(x, y, CONFIG.base / 2, CONFIG.base / 2);
      let h = map(d, 0, CONFIG.base, 0, 360);
      let radio = map(sin(x * 0.01) + cos(y * 0.01), -2, 2, 5, paso * 0.8);
      gfx.fill(h, 80, 90, 80);
      gfx.circle(x + paso / 2, y + paso / 2, radio);
    }
  }
  return gfx;
}

// 2. Aplica la metodología de corrupción seleccionada
function aplicarCorrupcion(base) {
  let img = base.get(); // Copia la imagen base
  img.loadPixels();
  let w = img.width;
  let h = img.height;
  let pix = img.pixels;
  
  randomSeed(CONFIG.semilla);
  
  if (CONFIG.metodo === 0) {
    // MÉTODO A: Desplazamiento de líneas (Scanline shift)
    // Corta la imagen en franjas horizontales y las desplaza lateralmente
    let maxDesp = w * CONFIG.nivelCorrupcion;
    for (let y = 0; y < h; y++) {
      if (random() < CONFIG.nivelCorrupcion) {
        let desp = floor(random(-maxDesp, maxDesp));
        for (let x = 0; x < w; x++) {
          let xOrigen = (x + desp + w) % w; // Wrap around
          let idxDest = (y * w + x) * 4;
          let idxOrig = (y * w + xOrigen) * 4;
          pix[idxDest] = pix[idxOrig];
          pix[idxDest + 1] = pix[idxOrig + 1];
          pix[idxDest + 2] = pix[idxOrig + 2];
          pix[idxDest + 3] = pix[idxOrig + 3];
        }
      }
    }
  } 
  else if (CONFIG.metodo === 1) {
    // MÉTODO B: Corrupción de canales (RGB Shift)
    // Desincroniza los canales de color, simulando fallas de lectura de datos
    let maxShift = floor(20 * CONFIG.nivelCorrupcion);
    let tempR = new Uint8ClampedArray(pix.length);
    let tempG = new Uint8ClampedArray(pix.length);
    let tempB = new Uint8ClampedArray(pix.length);
    
    for (let i = 0; i < pix.length; i += 4) {
      tempR[i] = pix[i];
      tempG[i+1] = pix[i+1];
      tempB[i+2] = pix[i+2];
    }
    
    for (let y = 0; y < h; y++) {
      let shiftR = floor(random(-maxShift, maxShift));
      let shiftB = floor(random(-maxShift, maxShift));
      for (let x = 0; x < w; x++) {
        let idx = (y * w + x) * 4;
        let xR = (x + shiftR + w) % w;
        let xB = (x + shiftB + w) % w;
        let idxR = (y * w + xR) * 4;
        let idxB = (y * w + xB) * 4;
        
        pix[idx] = tempR[idxR];       // Canal Rojo desplazado
        // Canal Verde se queda en su lugar (ancla)
        pix[idx + 2] = tempB[idxB];   // Canal Azul desplazado
      }
    }
  } 
  else if (CONFIG.metodo === 2) {
    // MÉTODO C: Ruido de bloques (Data bending simulado)
    // Invierte o aleatoriza bloques rectangulares de píxeles
    let tamBloque = floor(map(CONFIG.nivelCorrupcion, 0, 1, 80, 8));
    let cantBloques = floor((w * h) / (tamBloque * tamBloque) * (CONFIG.nivelCorrupcion * 0.5));
    
    for (let i = 0; i < cantBloques; i++) {
      let bx = floor(random(0, w - tamBloque));
      let by = floor(random(0, h - tamBloque));
      let invertir = random() > 0.5;
      
      for (let y = by; y < by + tamBloque; y++) {
        for (let x = bx; x < bx + tamBloque; x++) {
          let idx = (y * w + x) * 4;
          if (invertir) {
            pix[idx] = 255 - pix[idx];
            pix[idx+1] = 255 - pix[idx+1];
            pix[idx+2] = 255 - pix[idx+2];
          } else {
            // Ruido de color dentro del bloque
            pix[idx] = random(255);
            pix[idx+1] = random(255);
            pix[idx+2] = random(255);
          }
        }
      }
    }
  }
  
  img.updatePixels();
  return img;
}

function generarSistema() {
  imgBase = generarBase();
  imgCorrupta = aplicarCorrupcion(imgBase);
}

function draw() {
  background(10);
  image(imgCorrupta, 0, 0);
  
  // UI informativa en consola
  if (frameCount === 1) {
    console.log(`Sistema 016: Semilla ${CONFIG.semilla} | Método: ${METODOS[CONFIG.metodo]} | Corrupción: ${(CONFIG.nivelCorrupcion * 100).toFixed(0)}%`);
  }
}

function keyPressed() {
  if (key === 'r') {
    // Nueva semilla, misma configuración
    CONFIG.semilla = floor(random(100000));
    generarSistema();
    redraw();
  }
  if (key === 'm') {
    // Cambiar método de corrupción
    CONFIG.metodo = (CONFIG.metodo + 1) % METODOS.length;
    CONFIG.semilla = floor(random(100000));
    generarSistema();
    redraw();
  }
  if (key === '+' || key === '=') {
    // Aumentar nivel de corrupción
    CONFIG.nivelCorrupcion = min(1.0, CONFIG.nivelCorrupcion + 0.1);
    generarSistema();
    redraw();
  }
  if (key === '-') {
    // Disminuir nivel de corrupción
    CONFIG.nivelCorrupcion = max(0.0, CONFIG.nivelCorrupcion - 0.1);
    generarSistema();
    redraw();
  }
  if (key === 's') {
    // Guardar la variación curada
    let nombre = `sistema-016_${METODOS[CONFIG.metodo]}_sem${CONFIG.semilla}_n${nf(CONFIG.nivelCorrupcion * 100, 2, 0)}.png`;
    saveCanvas(nombre, 'png');
    console.log(`Guardado: ${nombre}`);
  }
  
  console.log(`Semilla: ${CONFIG.semilla} | Método: ${METODOS[CONFIG.metodo]} | Nivel: ${(CONFIG.nivelCorrupcion * 100).toFixed(0)}%`);
}