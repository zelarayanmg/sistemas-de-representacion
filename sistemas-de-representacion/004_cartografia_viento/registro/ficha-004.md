# Sistema 004 — Cartografía del viento

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-05
- **Semilla:** 35059
- **Técnica:** Arte generativo interactivo. Campo vectorial de partículas con ruido Perlin 3D (tiempo) y estela por acumulación de frames.
- **Concepto:** El viento (dato invisible) se materializa como trazo orgánico. La obra es un sistema abierto: el espectador (mouse) perturba el territorio, dejando una memoria visual que se disipa. La exportación "congela" un estado único del sistema.
- **Parámetros:** partículas 400 · escalaRuido 0.005 · velocidad 1.5 · vida 150
- **Exportaciones:** PNG (estela acumulada 100 frames) + SVG (campo vectorial puro).
- **Reproducibilidad:** Determinista. La semilla regenera el campo base idéntico.
- **Estado:** en evaluación
