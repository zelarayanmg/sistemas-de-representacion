// SISTEMA 018 — Degradación progresiva animada
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Degradación acumulativa frame a frame. La imagen se corrompe
//          progresivamente, mostrando el proceso de transformación en tiempo real.
// Concepto: El error no es un estado fijo (como en los sistemas 016 y 017),
//           sino un proceso temporal. La obra no es la imagen corrompida,
//           sino el acto de corromperse. Síntesis del Bloque 7: el software
//           simula el devenir de la degradación, mostrando qué sobrevive
//           en cada momento del proceso.

const CONFIG = {
  semilla: 58311, 
  duracionFrames: 300,     // 300 frames = 10 segundos a 30fps
  fps: 30,
  base: 800
};

let imgBase;
let imgActual;
let frameActual = 0;
let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  frameRate(CONFIG.fps);
  inicializar();
}

function inicializar() {
  randomSeed(CONFIG.semilla);
  imgBase = generarBase();
  imgActual = imgBase.get(); // Copia la imagen base
  frameActual = 0;
}

// Genera la imagen base muy legible (para ver claramente la degradación)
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
  
  // Grilla de cuadrados con colores saturados
  let paso = 50;
  for (let y = 0; y < CONFIG.base; y += paso) {
    for (let x = 0; x < CONFIG.base; x += paso) {
      let idx = (x / paso + y / paso * (CONFIG.base / paso)) % 6;
      let colores = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255]];
      gfx.fill(colores[idx][0], colores[idx][1], colores[idx][2], 180);
      gfx.rect(x + 5, y + 5, paso - 10, paso - 10);
    }
  }
  
  // Texto grande en el centro
  gfx.fill(255);
  gfx.textAlign(CENTER, CENTER);
  gfx.textSize(60);
  gfx.textStyle(BOLD);
  gfx.text('TIEMPO', CONFIG.base / 2, CONFIG.base / 2 - 40);
  gfx.textSize(40);
  gfx.text('SISTEMA 018', CONFIG.base / 2, CONFIG.base / 2 + 40);
  
  return gfx;
}

function draw() {
  // Calcular el progreso (0 a 1)
  const progreso = frameActual / CONFIG.duracionFrames;
  
  // Aplicar degradación acumulativa
  // Cada frame aplica un desplazamiento de líneas incremental
  imgActual.loadPixels();
  let pix = imgActual.pixels;
  let w = imgActual.width;
  let h = imgActual.height;
  
  // La intensidad de la degradación aumenta con el tiempo
  let intensidad = map(progreso, 0, 1, 0, 1);
  let maxDesp = floor(w * intensidad * 0.1); // Máximo 10% del ancho
  
  // Aplicar desplazamiento de líneas aleatorio
  for (let y = 0; y < h; y++) {
    if (random() < intensidad * 0.3) { // Probabilidad de desplazar aumenta con el tiempo
      let desp = floor(random(-maxDesp, maxDesp));
      if (desp !== 0) {
        let tempLine = new Uint8ClampedArray(w * 4);
        // Copiar línea actual
        for (let x = 0; x < w; x++) {
          let idx = (y * w + x) * 4;
          tempLine[x * 4] = pix[idx];
          tempLine[x * 4 + 1] = pix[idx + 1];
          tempLine[x * 4 + 2] = pix[idx + 2];
          tempLine[x * 4 + 3] = pix[idx + 3];
        }
        // Escribir línea desplazada
        for (let x = 0; x < w; x++) {
          let xOrigen = (x + desp + w) % w;
          let idx = (y * w + x) * 4;
          pix[idx] = tempLine[xOrigen * 4];
          pix[idx + 1] = tempLine[xOrigen * 4 + 1];
          pix[idx + 2] = tempLine[xOrigen * 4 + 2];
          pix[idx + 3] = tempLine[xOrigen * 4 + 3];
        }
      }
    }
  }
  
  imgActual.updatePixels();
  
  // Mostrar la imagen degradada
  background(10);
  image(imgActual, 0, 0);
  
  // Mostrar progreso en consola
  if (frameActual % 30 === 0) {
    console.log(`frame ${frameActual}/${CONFIG.duracionFrames} · degradación: ${(progreso * 100).toFixed(0)}%`);
  }
  
  frameActual++;
  
  // Detener grabación al terminar
  if (isRecording && frameActual >= CONFIG.duracionFrames) {
    mediaRecorder.stop();
    isRecording = false;
    noLoop();
  }
}

function keyPressed() {
  if (key === 'r') {
    CONFIG.semilla = floor(random(100000));
    inicializar();
    loop();
  }
  if (key === 'v') {
    console.log('🎬 Iniciando grabación de video...');
    startRecording();
    inicializar();
    loop();
  }
  if (key === 's') {
    saveCanvas(`sistema-018_preview_sem${CONFIG.semilla}_f${frameActual}`, 'png');
  }
  console.log(`semilla: ${CONFIG.semilla} · frame: ${frameActual}/${CONFIG.duracionFrames}`);
}

function startRecording() {
  const canvas = document.querySelector('canvas');
  const stream = canvas.captureStream(CONFIG.fps);
  
  mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
  
  mediaRecorder.ondataavailable = function(e) {
    if (e.data.size > 0) {
      recordedChunks.push(e.data);
    }
  };
  
  mediaRecorder.onstop = function() {
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sistema-018_sem${CONFIG.semilla}_raw.webm`;
    a.click();
    URL.revokeObjectURL(url);
    recordedChunks = [];
    console.log('✅ Video guardado en Descargas. Ahora usá ffmpeg para convertirlo a GIF/MP4.');
  };
  
  mediaRecorder.start();
  isRecording = true;
}