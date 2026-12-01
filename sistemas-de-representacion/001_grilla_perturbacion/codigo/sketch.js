// SISTEMA 001: La grilla y su perturbación
let semilla = 42; // La semilla controla el "azar". Misma semilla = misma obra.

function setup() {
  createCanvas(800, 800);
  noLoop(); // Dibujamos una sola vez, no en animación continua
}

function draw() {
  randomSeed(semilla); // Fijamos el azar para que sea reproducible
  background(245);     // Fondo gris muy claro
  stroke(20);          // Líneas oscuras
  strokeWeight(1);     // Líneas finas

  const cantidad = 24;
  const espacio = width / cantidad;

  for (let i = 0; i <= cantidad; i++) {
    const posicion = i * espacio;
    // Calculamos la distancia al centro para perturbar más el medio
    const distancia = abs(i - cantidad / 2);
    const intensidad = map(distancia, 0, cantidad / 2, 30, 4);
    
    const dv = random(-intensidad, intensidad); // Desplazamiento vertical
    const dh = random(-intensidad, intensidad); // Desplazamiento horizontal
    
    line(posicion + dv, 0, posicion + dv, height);   // Línea vertical
    line(0, posicion + dh, width, posicion + dh);    // Línea horizontal
  }
}

function keyPressed() {
  if (key === 's') {
    // Guarda la imagen con la semilla en el nombre (clave para ediciones numeradas)
    saveCanvas('sistema-001_semilla-' + semilla, 'png');
  }
  if (key === 'r') {
    // Genera una nueva semilla aleatoria y vuelve a dibujar
    semilla = floor(Math.random() * 100000);
    redraw();
  }
}