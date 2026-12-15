// SISTEMA 013 — Respiración cromática
// Programa de investigación: Sistemas de representación
// Matías Zelarayán
// Técnica: Círculos concéntricos que pulsan. Exportación vía MediaRecorder (webm) para evitar bloqueos del navegador.

const CONFIG = {
  semilla: 62287,        // Tu semilla elegida
  cantidadCirculos: 12,
  duracionFrames: 300,   // 300 frames = 10 segundos a 30fps
  fps: 30,
  radioMax: 350,
  grosor: 3,
  fadeFrames: 30,
  fondo: 15,
  base: 800
};

let frameActual = 0;
let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

function setup() {
  createCanvas(CONFIG.base, CONFIG.base);
  pixelDensity(1);
  colorMode(HSB, 360, 100, 100, 100);
  frameRate(CONFIG.fps);
}

function draw() {
  randomSeed(CONFIG.semilla);
  
  const progreso = frameActual / CONFIG.duracionFrames;
  
  let fade = 1;
  if (frameActual < CONFIG.fadeFrames) {
    fade = frameActual / CONFIG.fadeFrames;
  } else if (frameActual > CONFIG.duracionFrames - CONFIG.fadeFrames) {
    fade = (CONFIG.duracionFrames - frameActual) / CONFIG.fadeFrames;
  }
  
  const fondoAlpha = CONFIG.fondo + (255 - CONFIG.fondo) * (1 - fade);
  background(fondoAlpha);
  
  const hueBase = (progreso * 360) % 360;
  
  noFill();
  strokeWeight(CONFIG.grosor);
  
  for (let i = 0; i < CONFIG.cantidadCirculos; i++) {
    const fase = (i / CONFIG.cantidadCirculos) * TWO_PI;
    const pulso = sin(progreso * TWO_PI * 2 + fase);
    const radio = map(pulso, -1, 1, 50, CONFIG.radioMax) * (i / CONFIG.cantidadCirculos + 0.3);
    
    const h = (hueBase + i * (360 / CONFIG.cantidadCirculos)) % 360;
    const s = 70;
    const b = 90;
    const alpha = 60 * fade;
    
    stroke(h, s, b, alpha);
    circle(width / 2, height / 2, radio * 2);
  }
  
  if (frameActual % 30 === 0) {
    console.log(`frame ${frameActual}/${CONFIG.duracionFrames}`);
  }
  
  frameActual++;
  
  // Detener grabación al terminar la animación
  if (isRecording && frameActual >= CONFIG.duracionFrames) {
    mediaRecorder.stop();
    isRecording = false;
    noLoop();
  }
}

function keyPressed() {
  if (key === 'r') {
    CONFIG.semilla = floor(random(100000));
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
    saveCanvas(`sistema-013_preview_sem${CONFIG.semilla}_f${frameActual}`, 'png');
  }
  console.log(`semilla: ${CONFIG.semilla} · frame: ${frameActual}/${CONFIG.duracionFrames}`);
}

function startRecording() {
  const canvas = document.querySelector('canvas');
  // Capturar el stream del canvas a 30 fps
  const stream = canvas.captureStream(CONFIG.fps);
  
  // Usar códec VP9 para mejor calidad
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
    a.download = `sistema-013_sem${CONFIG.semilla}_raw.webm`;
    a.click();
    URL.revokeObjectURL(url);
    recordedChunks = [];
    console.log('✅ Video guardado en Descargas. Ahora usá ffmpeg para convertirlo a GIF/MP4.');
  };
  
  mediaRecorder.start();
  isRecording = true;
}