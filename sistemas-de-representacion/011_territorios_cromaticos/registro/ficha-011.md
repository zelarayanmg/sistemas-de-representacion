# Sistema 011 — Territorios cromáticos (Mosaico / Vidriera)

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-11
- **Semilla:** 61647
- **Paleta:** Bauhaus (#E63946, #1D3557, #F4A261, #264653, #2A9D8F, #000000)
- **Parámetros:** cantidadSemillas 40 · grosorBorde 3 · colorPlomo #1a1a1a · fondo 245
- **Técnica:** imagen generativa, p5.js v2.4.0, autómata de crecimiento celular (Voronoi) con asignación de color sólido por territorio y bordes unificados ("plomo"). PNG sin pérdida + SVG vectorial optimizado (paths contiguos).
- **Concepto:** Mosaico digital y vidriera contemporánea. El algoritmo divide el espacio en células que crecen hasta colisionar, y cada una recibe un color de la paleta Bauhaus. Es un diálogo directo con la práctica de la cerámica (unir fragmentos para formar un todo) y la geometría moderna.
- **Exportaciones:** 3840 px (web/4K) · 3543 px (print 30 cm) · 7087 px (print 60 cm) · SVG vectorial 30/60/120 cm
- **Reproducibilidad:** determinista. `randomSeed` fija la posición de las semillas y la asignación de colores; la semilla regenera la pieza idéntica.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
