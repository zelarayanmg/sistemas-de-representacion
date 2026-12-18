// SISTEMA 014 — Metamorfosis territorial
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Voronoi con semillas en movimiento circular. Loop perfecto.
//          Las semillas siguen trayectorias senoidales que vuelven al inicio,
//          creando un ciclo infinito imperceptible.

const PALETA = ['#C1440E', '#8B4513', '#D4A574', '#5C3317', '#E8C39E', '#A0522D', '#CD853F', '#6B4423'];

const CONFIG = {
  semilla: 33810,
  cantidadSemillas: 25,
  radioMovimiento: 80,     // Radio de la trayectoria circular de cada semilla
  duracionFrames: 300,     // 300 frames = 10 segundos a 30fps
  fps: 30,
  grosorBorde: 2,          // "Plomo" entre territorios
  colorPlomo: '#1a1a1a',
  resCalculo: 400,         // Resolución de cálculo (se escala al final)
  base: 800
};

let frameActual = 0;
let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

// Posiciones base de las semillas (fijas, determinadas por la semilla)
let semillasBase = [];
// Fases individuales de cada semilla (para que cada una tenga su propio ritmo)
let fasesSemillas = [];

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  frameRate(CONFIG.fps);
  inicializarSemillas();
}

function inicializarSemillas() {
  randomSeed(CONFIG.semilla);
  semillasBase = [];
  fasesSemillas = [];
  
  for (let i = 0; i < CONFIG.cantidadSemillas; i++) {
    semillasBase.push({
      x: random(CONFIG.resCalculo),
      y: random(CONFIG.resCalculo),
      id: i
    });
    // Cada semilla tiene su propia fase y velocidad angular
    fasesSemillas.push({
      fase: random(TWO_PI),
      velocidad: random(0.8, 1.2)  // Pequeña variación de velocidad
    });
  }
}

function draw() {
  // Progreso del ciclo (0 a 1)
  const progreso = frameActual / CONFIG.duracionFrames;
  const anguloBase = progreso * TWO_PI;
  
  // Calcular posiciones actuales de las semillas
  let semillasActuales = semillasBase.map((s, i) => {
    const fase = fasesSemillas[i].fase;
    const vel = fasesSemillas[i].velocidad;
    const angulo = anguloBase * vel + fase;
    return {
      x: s.x + cos(angulo) * CONFIG.radioMovimiento,
      y: s.y + sin(angulo) * CONFIG.radioMovimiento,
      id: s.id
    };
  });
  
  // Renderizar Voronoi a baja resolución
  let img = createImage(CONFIG.resCalculo, CONFIG.resCalculo);
  img.loadPixels();
  
  for (let y = 0; y < CONFIG.resCalculo; y++) {
    for (let x = 0; x < CONFIG.resCalculo; x++) {
      // Encontrar la semilla más cercana
      let minDist = Infinity;
      let idCercana = 0;
      let segundaDist = Infinity;
      
      for (let s of semillasActuales) {
        const dx = x - s.x;
        const dy = y - s.y;
        const d = dx * dx + dy * dy;  // Distancia al cuadrado (más rápido)
        if (d < minDist) {
          segundaDist = minDist;
          minDist = d;
          idCercana = s.id;
        } else if (d < segundaDist) {
          segundaDist = d;
        }
      }
      
      // Detectar borde: si la diferencia entre la más cercana y la segunda es pequeña
      const diff = sqrt(segundaDist) - sqrt(minDist);
      const esBorde = diff < CONFIG.grosorBorde;
      
      const idx = (y * CONFIG.resCalculo + x) * 4;
      
      if (esBorde) {
        const rgb = hexToRgb(CONFIG.colorPlomo);
        img.pixels[idx] = rgb.r;
        img.pixels[idx + 1] = rgb.g;
        img.pixels[idx + 2] = rgb.b;
        img.pixels[idx + 3] = 255;
      } else {
        const color = PALETA[idCercana % PALETA.length];
        const rgb = hexToRgb(color);
        img.pixels[idx] = rgb.r;
        img.pixels[idx + 1] = rgb.g;
        img.pixels[idx + 2] = rgb.b;
        img.pixels[idx + 3] = 255;
      }
    }
  }
  img.updatePixels();
  
  // Escalar al canvas final
  image(img, 0, 0, width, height);
  
  // Progreso en consola
  if (frameActual % 30 === 0) {
    console.log(`frame ${frameActual}/${CONFIG.duracionFrames}`);
  }
  
  frameActual++;
  
  // Detener grabación al terminar
  if (isRecording && frameActual >= CONFIG.duracionFrames) {
    mediaRecorder.stop();
    isRecording = false;
    noLoop();
  }
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16)
  };
}

function keyPressed() {
  if (key === 'r') {
    CONFIG.semilla = floor(random(100000));
    inicializarSemillas();
    frameActual = 0;
    loop();
  }
  if (key === 'v') {
    console.log('🎬 Iniciando grabación de video...');
    startRecording();
    frameActual = 0;
    loop();
  }
  if (key === 's') {
    saveCanvas(`sistema-014_preview_sem${CONFIG.semilla}_f${frameActual}`, 'png');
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
    a.download = `sistema-014_sem${CONFIG.semilla}_raw.webm`;
    a.click();
    URL.revokeObjectURL(url);
    recordedChunks = [];
    console.log('✅ Video guardado en Descargas. Ahora usá ffmpeg para convertirlo a GIF/MP4.');
  };
  
  mediaRecorder.start();
  isRecording = true;
}