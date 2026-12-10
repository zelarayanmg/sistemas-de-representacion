# Sistema 010 — Ruido cromático (Glitch y fotografía digital)

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-10
- **Semilla:** 16230
- **Parámetros:** escalaRuido 0.02 · rangoH [0, 360] · rangoS [60, 100] · rangoV [40, 100]
- **Técnica:** imagen generativa, p5.js v2.4.0, ruido Perlin 2D mapeado a HSV (Matiz, Saturación, Brillo) píxel por píxel. Manipulación directa de píxeles. PNG sin pérdida + SVG vectorial con imagen raster incrustada (data URI base64).
- **Concepto:** Materialidad de lo digital. El código hace visible la "interferencia" como paisaje cromático. Cada píxel tiene un color determinado por su posición y por el ruido, generando un campo que evoca la estática de TV, el glitch art y la fotografía digital con ruido. Lo que parece caos es un campo de datos perfectamente determinista.
- **Exportaciones:** 3840 px (web/4K) · 3543 px (print 30 cm) · 7087 px (print 60 cm) · SVG vectorial 30/60/120 cm
- **Reproducibilidad:** determinista. `randomSeed` + `noiseSeed` fijan el campo cromático; la semilla regenera la pieza idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
