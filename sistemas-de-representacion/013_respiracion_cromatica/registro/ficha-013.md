# Sistema 013 — Respiración cromática

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-15
- **Semilla:** 62287
- **Parámetros:** cantidadCirculos 12 · duracionFrames 300 (10s a 30fps) · radioMax 350 · grosor 3 · fadeFrames 30
- **Técnica:** animación generativa, p5.js v2.4.0, círculos concéntricos con movimiento orgánico (senoidal) y rotación cromática en el espectro HSB. Exportación vía MediaRecorder (webm) y compilación a MP4/GIF con ffmpeg.
- **Concepto:** Ritmo orgánico y meditación. El sistema evoca la respiración, el torno de cerámica girando y los ciclos naturales. A diferencia del gesto acumulativo del Sistema 012, aquí el tiempo es cíclico: la obra nace, se expande y se desvanece para volver a comenzar, creando un loop infinito.
- **Exportaciones:** MP4 800x800 (obra maestra) · GIF con loop infinito (web)
- **Reproducibilidad:** determinista. `randomSeed` fija la fase inicial de cada círculo; la semilla regenera la animación idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
