// SISTEMA 017 — Desplazamiento de datos (Data Bending simulado)
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Intervención a nivel de datos. La imagen se trata como un flujo de bytes
//          y se reorganiza según operaciones que simulan corrupción de archivos.
// Concepto: A diferencia del Sistema 016 (que intervenía visualmente), aquí se
//           interviene la estructura misma de los datos. El archivo digital tiene
//           una "emulsión" (los bytes) que puede dañarse, transformarse o revelar
//           su propia textura. Diálogo con la fotografía analógica (rollo velado,
//           químicos cruzados) y la materialidad del soporte digital.

const CONFIG = {
  semilla: 45886,       // Semilla para reproducibilidad
  nivelCorrupcion: 0.4,    // 0.0 (intacto) a 1.0 (destruido)
  metodo: 1,               // 0: Desplazamiento circular, 1: XOR patrón, 2: Permutación bloques
  base: 800
};

const METODOS = ['desplazamiento_circular', 'xor_patron', 'permutacion_bloques'];
let imgBase;
let imgCorrupta;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  noLoop();
  generarSistema();
}

// 1. Genera la "imagen perfecta" base (estructura muy legible para que el data bending sea visible)
function generarBase() {
  let gfx = createGraphics(CONFIG.base, CONFIG.base);
  gfx.pixelDensity(1);
  gfx.colorMode(RGB, 255);
  gfx.noStroke();
  
  // Fondo con gradiente radial fuerte
  for (let r = CONFIG.base; r > 0; r -= 2) {
    let t = r / CONFIG.base;
    gfx.fill(255 * t, 100 * t, 200 * t);
    gfx.circle(CONFIG.base / 2, CONFIG.base / 2, r * 2);
  }
  
  // Grilla de cuadrados con colores saturados (muy legible)
  let paso = 50;
  for (let y = 0; y < CONFIG.base; y += paso) {
    for (let x = 0; x < CONFIG.base; x += paso) {
      let idx = (x / paso + y / paso * (CONFIG.base / paso)) % 6;
      let colores = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255]];
      gfx.fill(colores[idx][0], colores[idx][1], colores[idx][2], 180);
      gfx.rect(x + 5, y + 5, paso - 10, paso - 10);
    }
  }
  
  // Texto grande en el centro (muy legible, para ver cómo se corrompe)
  gfx.fill(255);
  gfx.textAlign(CENTER, CENTER);
  gfx.textSize(60);
  gfx.textStyle(BOLD);
  gfx.text('DATOS', CONFIG.base / 2, CONFIG.base / 2 - 40);
  gfx.textSize(40);
  gfx.text('SISTEMA 017', CONFIG.base / 2, CONFIG.base / 2 + 40);
  
  return gfx;
}

// 2. Aplica la metodología de data bending seleccionada
function aplicarDataBending(base) {
  let img = base.get();
  img.loadPixels();
  let pix = img.pixels;
  let totalBytes = pix.length;
  
  randomSeed(CONFIG.semilla);
  
  if (CONFIG.metodo === 0) {
    // MÉTODO A: Desplazamiento circular del array de bytes
    // Como si el "inicio" del archivo estuviera corrido.
    // El array de píxeles se rota como un anillo.
    let desplazamiento = floor(totalBytes * CONFIG.nivelCorrupcion);
    let temp = new Uint8ClampedArray(totalBytes);
    
    for (let i = 0; i < totalBytes; i++) {
      let nuevoIdx = (i + desplazamiento) % totalBytes;
      temp[nuevoIdx] = pix[i];
    }
    
    // Copiar de vuelta
    for (let i = 0; i < totalBytes; i++) {
      pix[i] = temp[i];
    }
  } 
  else if (CONFIG.metodo === 1) {
    // MÉTODO B: XOR con patrón senoidal
    // Como los archivos MIDI corruptos: se aplica una operación XOR
    // con un patrón que varía según la posición.
    let intensidad = floor(255 * CONFIG.nivelCorrupcion);
    let frecuencia = map(CONFIG.nivelCorrupcion, 0, 1, 0.01, 0.1);
    
    for (let i = 0; i < totalBytes; i += 4) {
      // Solo afecta los canales RGB, no el alpha
      for (let c = 0; c < 3; c++) {
        let patron = floor(sin(i * frecuencia) * intensidad);
        pix[i + c] = pix[i + c] ^ ((patron + 256) % 256);
      }
    }
  } 
  else if (CONFIG.metodo === 2) {
    // MÉTODO C: Permutación de bloques de bytes
    // La imagen se corta en bloques rectangulares que se reordenan
    // según una semilla. Como si el algoritmo de compresión hubiera
    // reorganizado los bloques del archivo.
    let tamBloque = floor(map(CONFIG.nivelCorrupcion, 0, 1, 100, 10));
    let bloquesX = floor(CONFIG.base / tamBloque);
    let bloquesY = floor(CONFIG.base / tamBloque);
    let totalBloques = bloquesX * bloquesY;
    
    // Crear lista de índices de bloques y permutarla
    let indices = [];
    for (let i = 0; i < totalBloques; i++) indices.push(i);
    
    // Fisher-Yates shuffle con la semilla
    for (let i = indices.length - 1; i > 0; i--) {
      let j = floor(random(i + 1));
      let temp = indices[i];
      indices[i] = indices[j];
      indices[j] = temp;
    }
    
    // Copiar los datos originales
    let temp = new Uint8ClampedArray(totalBytes);
    for (let i = 0; i < totalBytes; i++) temp[i] = pix[i];
    
    // Reordenar bloques
    for (let idxNuevo = 0; idxNuevo < totalBloques; idxNuevo++) {
      let idxViejo = indices[idxNuevo];
      
      let bxNuevo = (idxNuevo % bloquesX) * tamBloque;
      let byNuevo = floor(idxNuevo / bloquesX) * tamBloque;
      let bxViejo = (idxViejo % bloquesX) * tamBloque;
      let byViejo = floor(idxViejo / bloquesX) * tamBloque;
      
      for (let y = 0; y < tamBloque; y++) {
        for (let x = 0; x < tamBloque; x++) {
          let idxDest = ((byNuevo + y) * CONFIG.base + (bxNuevo + x)) * 4;
          let idxOrig = ((byViejo + y) * CONFIG.base + (bxViejo + x)) * 4;
          pix[idxDest] = temp[idxOrig];
          pix[idxDest + 1] = temp[idxOrig + 1];
          pix[idxDest + 2] = temp[idxOrig + 2];
          pix[idxDest + 3] = temp[idxOrig + 3];
        }
      }
    }
  }
  
  img.updatePixels();
  return img;
}

function generarSistema() {
  imgBase = generarBase();
  imgCorrupta = aplicarDataBending(imgBase);
}

function draw() {
  background(10);
  image(imgCorrupta, 0, 0);
  
  if (frameCount === 1) {
    console.log(`Sistema 017: Semilla ${CONFIG.semilla} | Método: ${METODOS[CONFIG.metodo]} | Corrupción: ${(CONFIG.nivelCorrupcion * 100).toFixed(0)}%`);
  }
}

function keyPressed() {
  if (key === 'r') {
    CONFIG.semilla = floor(random(100000));
    generarSistema();
    redraw();
  }
  if (key === 'm') {
    CONFIG.metodo = (CONFIG.metodo + 1) % METODOS.length;
    CONFIG.semilla = floor(random(100000));
    generarSistema();
    redraw();
  }
  if (key === '+' || key === '=') {
    CONFIG.nivelCorrupcion = min(1.0, CONFIG.nivelCorrupcion + 0.1);
    generarSistema();
    redraw();
  }
  if (key === '-') {
    CONFIG.nivelCorrupcion = max(0.0, CONFIG.nivelCorrupcion - 0.1);
    generarSistema();
    redraw();
  }
  if (key === 's') {
    let nombre = `sistema-017_${METODOS[CONFIG.metodo]}_sem${CONFIG.semilla}_n${nf(CONFIG.nivelCorrupcion * 100, 2, 0)}.png`;
    saveCanvas(nombre, 'png');
    console.log(`Guardado: ${nombre}`);
  }
  
  console.log(`Semilla: ${CONFIG.semilla} | Método: ${METODOS[CONFIG.metodo]} | Nivel: ${(CONFIG.nivelCorrupcion * 100).toFixed(0)}%`);
}