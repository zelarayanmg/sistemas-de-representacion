# Sistema 016 — Corrupción controlada

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-21
- **Semilla:** 77205
- **Parámetros:** método 'desplazamiento' (shift de líneas horizontales) · nivel de corrupción 60% · resolución base 800x800px
- **Técnica:** manipulación directa de píxeles en p5.js. Degradación sistemática mediante desplazamiento aleatorio de franjas horizontales con wrap-around.
- **Concepto:** El error informático como acontecimiento material. Siguiendo los lineamientos de los documentos de referencia (*Cruce arte tecnología*, *Arte y código*), el glitch no se aplica aquí como un "filtro estético" decorativo o una simulación superficial. En su lugar, se construye una metodología de degradación algorítmica para estudiar qué sobrevive a la transformación de la matriz original. El desplazamiento de líneas interrumpe la legibilidad de la grilla base, generando una nueva topografía visual donde la falla se convierte en la forma. Diálogo con la fotografía analógica (el revelado fallido, la emulsión dañada) y la materialidad del soporte digital.
- **Exportaciones:** PNG 800x800 (selección inicial). Preparado para futuras iteraciones de degradación animada frame a frame.
- **Reproducibilidad:** determinista. `randomSeed` garantiza que el patrón de desplazamiento sea idéntico cada vez que se ejecuta con esta semilla.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** Se probó con niveles de corrupción del 30% (demasiado sutil) y 90% (ruido caótico total). El 60% representa el punto de inflexión donde la estructura original colapsa justo lo suficiente para dar lugar a una nueva organización visual.
