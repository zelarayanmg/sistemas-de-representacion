# Sistema 018 — Degradación progresiva

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-22
- **Semilla:** 58311
- **Parámetros:** duracionFrames 300 (10s a 30fps) · degradación acumulativa por desplazamiento de líneas incremental frame a frame.
- **Técnica:** animación generativa, p5.js v2.4.0, manipulación acumulativa de la matriz de píxeles. Exportación vía MediaRecorder (webm) y compilación a MP4/GIF con ffmpeg.
- **Concepto:** El error como proceso temporal, no como estado fijo. Siguiendo los lineamientos de los documentos de referencia (*Cruce arte tecnología*, *Arte y código*), el software no se limita a representar la realidad, sino que opera como un sistema que *produce comportamiento*. Aquí, el sistema simula el devenir de la degradación: la imagen no se corrompe de golpe, sino que se transforma frame a frame, permitiendo estudiar "qué sobrevive a una transformación" en cada instante del proceso. El archivo digital revela su materialidad (su "emulsión" de bytes) al ser sometido a un desgaste progresivo. Esto dialoga directamente con la fotografía analógica (el velado lento del rollo) y el grabado (el desgaste progresivo de la matriz). La obra no es la imagen final destruida, sino el acto mismo de corromperse.
- **Exportaciones:** MP4 800x800 (obra maestra del proceso) · GIF (preview web del devenir).
- **Reproducibilidad:** determinista. `randomSeed` fija la secuencia de desplazamientos aleatorios; la semilla regenera el proceso de degradación idéntico.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** Cierre del Bloque 7 (Arqueología del Error y la Obsolescencia). A diferencia de los sistemas 016 y 017 (que intervenían la imagen para obtener un resultado estático), el 018 introduce el tiempo como variable de la corrosión, haciendo visible la transición entre el orden y el colapso.
