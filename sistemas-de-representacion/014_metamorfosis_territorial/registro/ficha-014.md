# Sistema 014 — Metamorfosis territorial

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-19
- **Semilla:** 33810
- **Parámetros:** cantidadSemillas 25 · radioMovimiento 80 · duracionFrames 300 (10s a 30fps) · grosorBorde 2 · resCalculo 400
- **Paleta:** andina (#C1440E, #8B4513, #D4A574, #5C3317, #E8C39E, #A0522D, #CD853F, #6B4423)
- **Técnica:** animación generativa, p5.js v2.4.0, diagrama de Voronoi con semillas en movimiento circular senoidal. Exportación vía MediaRecorder (webm) y compilación a MP4/GIF con ffmpeg.
- **Concepto:** El territorio como organismo vivo. Las semillas se mueven en trayectorias circulares cerradas, deformando los territorios como placas tectónicas en cámara lenta o células que se dividen y fusionan. El software opera aquí como un sistema de transformación continua, donde el código no produce una imagen fija sino un devenir. Al completar el ciclo senoidal, las semillas vuelven exactamente a su posición inicial: el loop es perfecto e imperceptible. Diálogo directo con la práctica del grabado y la cerámica, donde la materia se transforma bajo presión y tiempo.
- **Exportaciones:** MP4 800x800 (obra maestra) · GIF con loop infinito (web)
- **Reproducibilidad:** determinista. `randomSeed` fija la posición base y las fases de cada semilla; la semilla regenera la animación idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
