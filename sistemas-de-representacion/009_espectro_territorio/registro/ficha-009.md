# Sistema 009 — Espectro y territorio (Mapa de calor)

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-10
- **Semilla:** 79021
- **Parámetros:** escalaRuido 0.008 · resolucion 4 · fondo 10
- **Gradiente espectral:** azul frío (0.0) → cian (0.25) → verde (0.5) → amarillo (0.75) → rojo caliente (1.0)
- **Técnica:** imagen generativa, p5.js v2.4.0, ruido Perlin 2D mapeado a gradiente espectral. Manipulación directa de píxeles para raster. PNG sin pérdida + SVG vectorial (grid de rects).
- **Concepto:** Arte con datos: hacer visible lo invisible. El código traduce información numérica (ruido Perlin simulando temperatura/altitud) en percepción cromática pura. El gradiente espectral es el lenguaje visual de la ciencia y el arte contemporáneo: el dato se vuelve territorio, el número se vuelve color.
- **Exportaciones:** 3840 px (web/4K) · 3543 px (print 30 cm) · 7087 px (print 60 cm) · SVG vectorial 30/60/120 cm
- **Reproducibilidad:** determinista. `randomSeed` + `noiseSeed` fijan el campo de datos; la semilla regenera la pieza idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
