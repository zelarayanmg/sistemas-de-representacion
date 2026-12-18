// SISTEMA 015 — Marea cromática
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Interferencia de ondas senoidales. Loop perfecto.
//          Múltiples ondas con diferentes frecuencias, amplitudes y direcciones
//          se superponen creando patrones de interferencia tipo Moiré.
//          El software opera como un sistema natural simulado: no representa
//          el mar, sino que se comporta como él (fenómeno ondulatorio real en código).

const PALETAS = {
  oceánica:  ['#006994', '#4DB8FF', '#00CED1', '#008B8B', '#20B2AA', '#5F9EA0', '#4682B4'],
  atardecer: ['#FF6B6B', '#FFA07A', '#FFD700', '#FF4500', '#DC143C', '#FF1493', '#FF69B4'],
  aurora:    ['#00FF7F', '#7FFFD4', '#ADFF2F', '#32CD32', '#00FA9A', '#98FB98', '#90EE90'],
  profunda:  ['#191970', '#000080', '#00008B', '#0000CD', '#4169E1', '#6495ED', '#87CEEB']
};

const CONFIG = {
  semilla: 30715,
  paleta: 'oceánica',
  cantidadOndas: 5,
  duracionFrames: 300,     // 300 frames = 10 segundos a 30fps
  fps: 30,
  resCalculo: 400,         // Resolución de cálculo (se escala al final)
  base: 800
};

let frameActual = 0;
let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

// Parámetros de cada onda (frecuencia, amplitud, dirección, fase)
let ondas = [];

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  frameRate(CONFIG.fps);
  inicializarOndas();
}

function inicializarOndas() {
  randomSeed(CONFIG.semilla);
  ondas = [];
  
  for (let i = 0; i < CONFIG.cantidadOndas; i++) {
    ondas.push({
      frecuencia: random(0.005, 0.02),    // Qué tan "apretadas" están las ondas
      amplitud: random(0.5, 1.5),          // Qué tan fuertes son
      direccion: random(TWO_PI),           // Ángulo de propagación
      fase: random(TWO_PI),                // Fase inicial
      velocidad: random(0.8, 1.2)          // Velocidad de propagación
    });
  }
}

function draw() {
  // Progreso del ciclo (0 a 1)
  const progreso = frameActual / CONFIG.duracionFrames;
  
  // Renderizar la interferencia de ondas a baja resolución
  let img = createImage(CONFIG.resCalculo, CONFIG.resCalculo);
  img.loadPixels();
  
  const colores = PALETAS[CONFIG.paleta];
  
  for (let y = 0; y < CONFIG.resCalculo; y++) {
    for (let x = 0; x < CONFIG.resCalculo; x++) {
      let suma = 0;
      
      // Calcular la contribución de cada onda en este píxel
      for (let onda of ondas) {
        // Proyección del píxel en la dirección de la onda
        const proyeccion = x * cos(onda.direccion) + y * sin(onda.direccion);
        
        // Fase actual de la onda (avanza con el tiempo)
        const faseActual = onda.fase + progreso * TWO_PI * onda.velocidad;
        
        // Valor de la onda en este punto (senoidal)
        const valor = sin(proyeccion * onda.frecuencia + faseActual);
        
        // Sumar con la amplitud de la onda
        suma += valor * onda.amplitud;
      }
      
      // Normalizar la suma a un rango [0, 1]
      // La suma puede ir de -cantidadOndas a +cantidadOndas
      const maxPosible = CONFIG.cantidadOndas * 1.5; // Amplitud máxima
      const normalizado = map(suma, -maxPosible, maxPosible, 0, 1);
      const clamp = constrain(normalizado, 0, 1);
      
      // Mapear a un color de la paleta
      const idxColor = floor(clamp * (colores.length - 1));
      const color = colores[idxColor];
      
      const rgb = hexToRgb(color);
      const idx = (y * CONFIG.resCalculo + x) * 4;
      img.pixels[idx] = rgb.r;
      img.pixels[idx + 1] = rgb.g;
      img.pixels[idx + 2] = rgb.b;
      img.pixels[idx + 3] = 255;
    }
  }
  img.updatePixels();
  
  // Escalar al canvas final
  image(img, 0, 0, width, height);
  
  // Progreso en consola
  if (frameActual % 30 === 0) {
    console.log(`frame ${frameActual}/${CONFIG.duracionFrames} · paleta: ${CONFIG.paleta}`);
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
    inicializarOndas();
    frameActual = 0;
    loop();
  }
  if (key === 'p') {
    const paletas = Object.keys(PALETAS);
    const idx = paletas.indexOf(CONFIG.paleta);
    CONFIG.paleta = paletas[(idx + 1) % paletas.length];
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
    saveCanvas(`sistema-015_preview_sem${CONFIG.semilla}_${CONFIG.paleta}_f${frameActual}`, 'png');
  }
  console.log(`semilla: ${CONFIG.semilla} · paleta: ${CONFIG.paleta} · frame: ${frameActual}/${CONFIG.duracionFrames}`);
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
    a.download = `sistema-015_sem${CONFIG.semilla}_${CONFIG.paleta}_raw.webm`;
    a.click();
    URL.revokeObjectURL(url);
    recordedChunks = [];
    console.log('✅ Video guardado en Descargas. Ahora usá ffmpeg para convertirlo a GIF/MP4.');
  };
  
  mediaRecorder.start();
  isRecording = true;
}