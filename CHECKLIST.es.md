<!-- Pega todo lo de abajo en tu CLAUDE.md / AGENTS.md. CC BY 4.0, Marco Orta. English: CHECKLIST.md -->

## Verificar trabajo (propio o delegado)

Informa de lo que **comprobaste**, no de lo que **hiciste**. Para cada afirmación, muestra el comando y su salida recortada.

1. **Relee el estado, no sumes informes.** Tras toda escritura en lote, vuelve a consultar la fuente de verdad y cuenta desde ahí. El «N hechas, 0 fallos» de un script no es evidencia.
2. **Tres estados, nunca dos.** `verificado OK` / `falló` / `no comprobado o no comprobable`. «No comprobado» nunca es «OK». Todo resumen nombra su denominador; `0/0` es un error, no un pase.
3. **Dos instrumentos, o ninguno,** antes de una acción cara o de una cifra que vayas a citar. Un valor que coincide con lo que esperabas es motivo de duda, no de calma.
4. **Ve fallar a tu verificador primero.** Pasa cada comprobación una vez por un caso que DEBA suspender. Añade un control que deba fallar *distinto* (resultado correcto por el motivo equivocado sigue siendo incorrecto). Comprueba también lo que debe seguir funcionando.
5. **Decide pasa/no pasa por el código de salida o la salida completa,** nunca por un `grep` que inventaste. Un filtro debe incluir la forma del fallo (singular/plural, mayúsculas).
6. **Busca el elemento, no la cadena.** Si el artefacto contiene la definición y el uso de un nombre (CSS, `--help`, configs de ejemplo), buscar el nombre encuentra la definición. Compara texto normalizado.
7. **Una vista parcial no es el todo.** Si `len(data) == per_page`, viste la página uno. Cuadra con el total declarado, deduplica por id y di lo que no viste. Las afirmaciones de ausencia exigen leer completo una fuente actual.
8. **Comprueba qué corrió de verdad.** `type X` antes de citar un tiempo de un comando genérico; lee la configuración del servicio, no la de la shell. Más trabajo debe costar más tiempo; si no, mediste otra cosa. Una salida sospechosamente pequeña o uniforme es que no corrió.
9. **Congela la vara antes de medir.** Si ajustas el comprobador o las reglas tras ver resultados, re-mide todo con una muestra nueva. Repetir no es muestrear: varía la semilla; n≥3; mediana.
10. **Compara lo comparable.** Misma definición, denominador, fórmula, periodo e instrumento. Una tasa es de la pareja página × origen. ¿Cambió la definición de la métrica dentro de la ventana?
11. **Momento y versión correctos.** Saca las propiedades de lo que se publicó, no de la copia de trabajo viva. Tras un despliegue, confirma que terminó y repite la lectura hasta que varias coincidan. Una relectura justo tras una actualización puede estar en caché.
12. **El silencio no es éxito.** Un log de errores vacío puede significar «nunca corrió». Exige un latido que el proceso vigilado no controle, o el estado de salida del supervisor.
13. **Audita tus entradas antes de culpar a la herramienta.** Los datos de prueba salen de la fuente, nunca de la memoria; comprueba que la página/archivo existe antes de decir que no se puede leer.
14. **Los hechos sobre cuentas y fuentes son datos, no inferencias.** Abre la pantalla que muestra el estado; si no puedes, escribe «sin comprobar», no una tarea.

Termina toda verificación con: `VEREDICTO` · `COMPROBADO` (afirmación → comando → evidencia) · `NO COMPROBADO` (y por qué) · `FALLOS` · `PRUEBA DEL VERIFICADOR` (el caso que debía suspender y suspendió).
