# Sistema 012 — Flujo cromático (Action painting)

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-11
- **Semilla:** 86406
- **Parámetros:** cantidadParticulas 300 · duracionFrames 600 · velocidad 2.5 · grosor 1.5 · alpha 40 · ruidoEscala 0.005
- **Técnica:** imagen generativa dinámica, p5.js v2.4.0, partículas que siguen un campo de ruido Perlin dejando estelas de color, con matiz (Hue) rotativo en el tiempo. PNG sin pérdida + SVG vectorial.
- **Concepto:** Action painting digital. El software simula el gesto, la acumulación y el tiempo. A diferencia de los sistemas estáticos anteriores, este introduce el tiempo y el movimiento como variables fundamentales de la representación. Las partículas pintan el lienzo en 600 frames, creando un flujo cromático continuo que evoca el gestualismo abstracto.
- **Exportaciones:** 3840 px (web/4K) · 3543 px (print 30 cm) · 7087 px (print 60 cm) · SVG vectorial 30/60/120 cm
- **Reproducibilidad:** determinista. `randomSeed` + `noiseSeed` fijan el comportamiento de cada partícula; la semilla regenera la animación y el resultado final idénticos.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** [qué viste, qué descartaste, por qué]
