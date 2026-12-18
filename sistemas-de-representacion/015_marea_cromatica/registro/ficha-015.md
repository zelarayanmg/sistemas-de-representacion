# Sistema 015 — Marea cromática

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-19
- **Semilla:** 30715
- **Paleta:** oceánica (#006994, #4DB8FF, #00CED1, #008B8B, #20B2AA, #5F9EA0, #4682B4)
- **Parámetros:** cantidadOndas 5 · duracionFrames 300 (10s a 30fps) · resCalculo 400
- **Técnica:** animación generativa, p5.js v2.4.0, interferencia de ondas senoidales con múltiples frecuencias, amplitudes y direcciones. Exportación vía MediaRecorder (webm) y compilación a MP4/GIF con ffmpeg.
- **Concepto:** El software como sistema natural simulado. No representa el mar: se comporta como él. Cinco ondas con diferentes frecuencias, amplitudes y direcciones se superponen creando patrones de interferencia tipo Moiré — el mismo fenómeno físico que ocurre cuando la luz pasa por dos rejillas superpuestas. El código ejecuta un fenómeno ondulatorio real, no una imagen del fenómeno. Como plantean los documentos de referencia (*Cruce arte tecnología*, *Arte y código*), el software puede operar como un sistema que produce comportamiento, no solo representación. Diálogo con la práctica de acuarela (el pigmento que fluye y se difumina) y fotografía analógica (la luz que interfere y crea patrones).
- **Exportaciones:** MP4 800x800 (obra maestra) · GIF con loop infinito (web)
- **Reproducibilidad:** determinista. `randomSeed` fija los parámetros de cada onda (frecuencia, amplitud, dirección, fase, velocidad); la semilla regenera la animación idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
