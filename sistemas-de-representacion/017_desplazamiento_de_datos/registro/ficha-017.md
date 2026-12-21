# Sistema 017 — Desplazamiento de datos (Data Bending simulado)

- **Programa:** Sistemas de representación
- **Autor:** Matías Zelarayán
- **Fecha:** 2026-12-22
- **Semilla:** 45886
- **Parámetros:** método 'xor_patron' (operación XOR con patrón senoidal) · nivel de corrupción 40% · resolución base 800x800px
- **Técnica:** intervención a nivel de datos en p5.js. Los píxeles se tratan como un flujo de bytes y se les aplica una operación XOR con un patrón senoidal que varía según la posición, simulando la corrupción de archivos MIDI o la falla de algoritmos de compresión.
- **Concepto:** A diferencia del Sistema 016 (que intervenía la imagen a nivel visual desplazando líneas), aquí se interviene la **estructura misma de los datos**. Como plantean los documentos de referencia (*Cruce arte tecnología*, *Arte y código*), el error no debe ser un "filtro estético" superficial, sino una operación que revele la materialidad del archivo digital. El archivo tiene una "emulsión" (los bytes) que puede dañarse, transformarse o revelar su propia textura. La operación XOR con patrón senoidal crea efectos psicodélicos donde los colores se invierten y recombinan de formas impredecibles, pero la estructura general de la imagen aún es reconocible. Diálogo con la fotografía analógica (rollo velado, químicos cruzados) y la idea de que el soporte digital también tiene una materialidad que puede corromperse.
- **Exportaciones:** PNG 800x800 (selección inicial). Preparado para futuras iteraciones de degradación animada frame a frame.
- **Reproducibilidad:** determinista. `randomSeed` garantiza que el patrón de corrupción sea idéntico cada vez que se ejecuta con esta semilla.
- **Categoría de selección:** E — Decisión
- **Estado:** en evaluación
- **Notas:** Se probó con niveles de corrupción del 20% (demasiado sutil, apenas visible) y 70% (destrucción total de la legibilidad). El 40% representa el punto donde la operación XOR crea patrones visuales complejos sin destruir completamente la estructura original. El método XOR patrón es particularmente interesante porque genera efectos tipo "archivo MIDI corrupto" donde los colores se invierten y recombinan de formas que un filtro visual tradicional no podría predecir.
