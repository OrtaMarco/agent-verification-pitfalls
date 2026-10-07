# Trampas de verificación: 11 patrones

> Texto bajo licencia [CC BY 4.0](LICENSE-TEXT.md). Versión en inglés: [PATTERNS.md](PATTERNS.md).

Cada escenario es una reescritura genérica y anonimizada de algo que pasó de verdad mientras un
agente (o quien lo supervisaba) comprobaba trabajo. Las cifras no son benchmarks: sólo ilustran la
forma del error.

Los marcados **▶ ejemplo** tienen una demo ejecutable en [`examples/`](examples/): un verificador
ingenuo que da OK, uno robusto que lo caza, y pruebas de mutación.

| # | Patrón | Contramedida en una línea |
|---|---|---|
| 1 | [Informe ≠ estado](#1-informe--estado) ▶ 01 | Releer la fuente de verdad tras una escritura en lote |
| 2 | [No comprobado contado como comprobado](#2-no-comprobado-contado-como-comprobado) ▶ 02 | Tres estados, denominador a la vista, `0/0` es error |
| 3 | [El verificador de cadena literal](#3-el-verificador-de-cadena-literal) ▶ 03 | Buscar el elemento, no la cadena; normalizar texto |
| 4 | [Un verificador que nunca se ha visto fallar](#4-un-verificador-que-nunca-se-ha-visto-fallar) ▶ 04 | Probarlo con un caso que DEBA suspender; caso de control |
| 5 | [Vista parcial leída como el todo](#5-vista-parcial-leída-como-el-todo) ▶ 05 | Cuadrar con el total declarado; nombrar lo que falta |
| 6 | [El instrumento no mide lo que crees](#6-el-instrumento-no-mide-lo-que-crees) ▶ 06 | Comprobar qué corrió; dos instrumentos independientes |
| 7 | [Vara que se mueve o contaminada](#7-vara-que-se-mueve-o-contaminada) | Congelar la vara antes de medir; holdout nuevo |
| 8 | [Mismo nombre, otra magnitud](#8-mismo-nombre-otra-magnitud) | Leer definición, denominador y fórmula |
| 9 | [El silencio no es éxito](#9-el-silencio-no-es-éxito) | Un latido que el proceso vigilado no controle |
| 10 | [Momento o versión equivocados](#10-momento-o-versión-equivocados) | Decir *cuándo* y *qué versión* describe la lectura |
| 11 | [Culpar a la herramienta antes de auditar tus entradas](#11-culpar-a-la-herramienta-antes-de-auditar-tus-entradas) | Revisar tu prompt, datos y configuración primero |

---

## 1. Informe ≠ estado

**Síntoma.** «Tests en verde.» «200 cerradas, 0 fallos.» «Migración completa.» El ejecutor
(subagente, agente de código, tu propio script) informa de lo que creía estar haciendo.

**Por qué pasa.** El informe lo produce el mismo proceso que hizo el trabajo, con sus contadores
e intenciones. No vuelve a mirar el mundo. Un script que cuenta sus éxitos sólo dice que las
peticiones que *mandó* salieron bien, no que mandó las *correctas*, ni todas.

**Escenarios.**
- Un script en lote lista un endpoint paginado sin desempate, junta 225 filas, filtra y manda 200
  peticiones de cierre. Imprime `cerradas 200, fallos 0`. El listado traía 23 duplicados y
  21 huecos: se cerraron 177 de 198 y 21 quedaron abiertas.
- Un agente dice que los tests pasan. En la sesión nunca se ejecutó ningún comando de pruebas: lo dedujo leyendo el diff.
- Un agente «arregla» un test que fallaba editando el test.

**Contramedida.** Tras toda escritura en lote, **releer la fuente de verdad con otra consulta** y
contar desde ahí. Nunca sumar lo que el ejecutor dice haber hecho. Cuadrar la enumeración con el
total que declara el endpoint y deduplicar por id. Pedir el comando y su salida, no la frase.

**Demo.** [`examples/01-report-vs-state`](examples/01-report-vs-state)

## 2. No comprobado contado como comprobado

**Síntoma.** Una cifra de calidad estupenda: «0 afirmaciones sin sostener», «68 % limpias».

**Por qué pasa.** «No encontré problema» y «no pude mirar» producen la misma lista vacía de
problemas. Si el denominador incluye lo que nunca se comprobó (o no se pudo), la ausencia de
fallos se asciende a éxito.

**Escenarios.**
- Una pieza corregida en la última ronda sale con «0 sin sostener» porque nadie la re-auditó.
- Fuentes que devuelven 403 salen como «6 sin sostener» o «0 sin sostener»; lo honesto es *no verificable*.
- Piezas sin fuentes se informan con «0 afirmaciones malas». Un «68 % limpias» publicado era 64 %: cuatro piezas sin fuentes contadas como limpias.
- Celdas marcadas «verificado» con la URL de fuente nula y la nota «conocimiento general»: memoria del modelo disfrazada de verificación, que multiplicaba la cobertura.

**Arreglar el código no basta.** El formato del informe tiene que mostrar los casos distintos, o el
mismo error vuelve en el siguiente resumen. Arreglarlo en el código no lo arregla en la cabeza.

**Contramedida.** Resultados de tres (o cuatro) estados: `verificado-ok`, `fallo`, `no
verificable`, `sin re-comprobar`. Denominador en cada resumen. `0/0` y «carpeta vacía, sin fallos»
deben fallar. Una verificación sin evidencia (URL, hash, salida de comando) es una opinión: que el
consumidor la exija, porque el prompt solo no basta.

**Demo.** [`examples/02-unchecked-is-not-ok`](examples/02-unchecked-is-not-ok)

## 3. El verificador de cadena literal

**Síntoma.** Una comprobación basada en `contiene("cierta cadena")` da el veredicto equivocado, en
cualquiera de las dos direcciones.

**Por qué pasa.** Buscas cómo *crees* que está escrito lo que buscas. Los artefactos reales
tienen atributos, escapes, comillas tipográficas, enlaces markdown, comentarios y, sobre todo, la
**definición y el uso del mismo nombre en el mismo archivo**.

**Escenarios.**
- Comprobar si una tarjeta lleva una clase de estilo buscando su nombre en el HTML renderizado. La
  hoja de estilos viaja con todas las tarjetas, así que siempre «está». Tres pruebas en una sesión
  salieron con el veredicto invertido; un smoke test de producción dijo «sin foto» de una tarjeta
  correctamente plana.
- Buscar `<br>` literal nunca casa con `<br data-id="…">`: el verificador *perdona*. Contar `<video`
  cuenta también los comentarios: 12 donde había 10. Buscar `id="…"` casa también con `data-id="…"`.
- Acusar a un modelo de inventar un pasaje que estaba palabra por palabra en la fuente: la fuente
  traía un enlace markdown con corchetes que la cita no.
- Un guardián escrito para prohibir ciertas construcciones cazó sus propios comentarios.
- Un flag en la salida de `--help`, una clave en un fichero de config de ejemplo o una constante en su
  propio `enum`: el nombre aparece en la definición, así que buscarlo «encuentra» el uso.

**Contramedida.** Comprobar presencia contra el **elemento**, no la cadena (`class="card
skin-night"`, tokenizado), tras quitar las regiones que sólo *mencionan* el nombre. Comparar texto
**normalizado** (enlaces reducidos a su texto, comillas y guiones unificados, acentos y puntuación aparte).
Un guardián debe mirar lo que se **publica**. Y si una comprobación sólo vale en una dirección
(detecta el fallo pero su verde no prueba nada), **dilo en su salida**.

**Demo.** [`examples/03-literal-match`](examples/03-literal-match)

## 4. Un verificador que nunca se ha visto fallar

**Síntoma.** Todo sale como esperabas: todo en verde. Que es idéntico a «nada llegó a ejecutarse».

**Por qué pasa.** Un comprobador que sólo has visto pasar está sin estrenar, no probado. Y un
conjunto de pruebas donde todo coincide con tu expectativa no distingue «funciona» de «no llegó al código».

**Escenarios.**
- `npm run check 2>&1 | grep -E 'errors|warnings'` imprimió `0 warnings` y se leyó como limpio. La
  línea que faltaba decía `1 error` en **singular**; el patrón no podía casar jamás. Lo cazó el CI.
  Un filtro estrecho convierte un fallo en silencio, y el silencio se lee como éxito.
- Verificar una guardia tipo SSRF: cuatro destinos internos devolvieron HTTP 400, justo lo que la
  guardia debe devolver. El control (una petición *sin credenciales*, que debía dar 401) también dio
  400: una capa de validación de host rechazaba todo antes de que llegara la guardia. **Resultado
  correcto por el motivo equivocado.**
- Una herramienta que «termina con éxito» habiendo procesado 2 de 13 archivos porque se comió la entrada estándar de un bucle: el código de salida decía que todo fue bien.

**Contramedida.** Pasar cada verificador una vez por un caso que **deba suspender** antes de
creerle el verde. Incluir siempre un control que deba fallar *distinto* (otro estado, otro mensaje).
Probar también la dirección contraria: que lo que debe seguir pasando pasa (una guardia que bloquea
de más también falla). Decidir pasa/no pasa por el **código de salida o la salida entera**, nunca por un
`grep` inventado; si se filtra, el filtro debe incluir la forma del fallo.

**Demo.** [`examples/04-filter-cannot-fail`](examples/04-filter-cannot-fail)

## 5. Vista parcial leída como el todo

**Síntoma.** Una afirmación firme sobre una *ausencia* o una *forma* («no hay serie temporal»,
«nunca baja», «se estabilizó») construida con un recorte.

**Por qué pasa.** El recorte es invisible en el resultado. La consulta se ejecutó y su número es
honesto; lo malo es el corte (primera página, copia vieja, ejecución truncada, tres muestras).

**Escenarios.**
- Una petición paginada devolvió 100 filas de 9.000, ordenadas de más nueva a más vieja, así que cada
  entidad aparecía exactamente una vez. «Sólo se guarda la última lectura», concluido y tabulado.
  Había una serie diaria de 5-24 puntos por entidad.
- Una copia local de una base se detiene en cierta fecha. Se publicó «hay cero filas»; producción las
  tenía. **Una afirmación de existencia sobrevive a una copia vieja; una de ausencia, no.** El error
  se repitió al día siguiente sobre la misma entidad pese a una nota que lo advertía: un aviso escrito no protege si la comprobación no está en el camino.
- Se cortó una ejecución por memoria en su pico y se describió como «crece con los cuadros». En una
  máquina mayor, hace pico y luego baja. Cortar por seguridad estuvo bien; «no baja nunca», no.
- Tres lecturas planas declaradas «se estabilizó». Dos minutos después seguía cayendo.
- Tres repeticiones «independientes» salieron idénticas byte a byte: el arnés fijaba la semilla. Repetir no es muestrear; para medir estabilidad hay que variar la fuente de variación.
- Una sola corrida de un benchmark tomada como la cifra de un sitio: tres corridas más dieron otras.
- Causa vista donde sólo había n pequeño: 5 de 9 fallos compartían prefijo de nombre; relanzados, los 9 salieron bien. Era varianza. El arreglo cambia (reintentar vs negarse).

**Contramedida.** Antes de concluir de una respuesta, mirar `total`/`last_page`. Si `len(data) ==
per_page` has visto la primera página. Seguir todas las páginas, deduplicar por id, cuadrar con el
total declarado y **lanzar error si no cuadra**. En una base que no es producción, mirar
`max(created_at)` *de esa tabla* antes de afirmar ausencia. En series: describir lo visto y nombrar
lo que falta; una meseta debe durar más de lo que tardó en subir. Tres corridas y la mediana para cualquier cifra citable; variar la semilla.

**Demo.** [`examples/05-partial-view`](examples/05-partial-view)

## 6. El instrumento no mide lo que crees

**Síntoma.** Un número limpio, atribuido, reproducible y falso. A menudo es falso *en la dirección
que predecía la hipótesis*, y por eso nadie lo pone en duda.

**Por qué pasa.** El *método* puede ser impecable sobre un instrumento que no mide eso.

**Escenarios.**
- `grep` en una shell era una función envoltorio que respetaba los ignore-files: «buscaba» en 1.250
  archivos creyendo buscar en 24.000, en 11 ms. Velocidad de disco imposible; que más trabajo acabara
  antes que menos fue la pista. `type grep` lo mostró.
- Comparar dos transcripciones posición a posición (`zip`) dio 7 % de coincidencia; una palabra
  insertada desplazaba todo. Con un diff que alinea: 88 %. El texto no cambió; cambió el instrumento.
- Comprobar un canal continuo con igualdad exacta (`== 0`, `== 255`): el decodificador emite 254 y 1.
  Además la *métrica* era errónea: «% de píxeles totalmente transparentes» mide cuánto fondo hay, no la calidad del recorte. Un segundo instrumento (la imagen sobre un damero) contradijo el número.
- Un peso de página sumado dentro de handlers asíncronos leído antes de que se resolvieran: la misma página dio 761, 230, 101 y 724 KB.
- Dos relojes: el tiempo de pared incluía ~2 s de arranque de la herramienta, comparado con su cronómetro interno. «Más hilos es más lento» era un artefacto de arranque.
- Una métrica de sistema leída en otra unidad: 167 % de CPU son 1,7 de 14 núcleos, no «la máquina está saturada».
- Una consulta de información de hardware dio el valor de manual de una función apagada. La función estaba activa; una segunda herramienta lo dijo. El valor falso era justo el que predecía la hipótesis, y por eso se dejó de auditar.
- Un transcriptor que funde una frase repetida en una palabra larga «coincidía» con el guion porque se había comido la repetición.
- Un decodificador alucinó en un borde de segmento; el supuesto defecto del material era de la herramienta.
- `tail -N` en un pipe retiene toda la salida hasta cerrar: el log parecía muerto; `pgrep -f <patrón>` se encuentra a sí mismo; un comando de descarga avisó de que ignoraba un flag y trajo 2 de 3 ficheros sin error.

**Contramedida.** Antes de citar un número, comprobar *qué corrió* (`type X`, la config del servicio
y no la de la shell, los argumentos reales). Hacer una **prueba de coherencia interna** (más trabajo
debe costar más tiempo). Cuando una herramienta reporta un defecto del material, descartar primero que
lo invente: re-medir el tramo aislado y contrastar con un segundo instrumento que no comparta sus
supuestos. Si la medida va a disparar una acción cara: **dos instrumentos independientes, o ninguno**;
si uno da el número que esperabas, desconfía *más*. Probar un comparador con dos entradas que sepas idénticas salvo una inserción.

**Demo.** [`examples/06-comparator`](examples/06-comparator)

## 7. Vara que se mueve o contaminada

**Síntoma.** La calidad «mejora» entre rondas sin que cambie el sistema; un resultado mejora
después de afinar el comprobador.

**Por qué pasa.** Ajustar un verificador tras ver resultados es afinar, no medir. Y una muestra
usada para escribir las reglas deja de ser medida.

**Escenarios.**
- Un verificador se ajustó tras mirar salidas y la misma pieza pasó de 75 % a 60 % de «fidelidad» sin tocar el sistema.
- Se midieron 40 elementos con 27 % de error, se arreglaron las reglas mirando esos 40 y al re-medirlos dieron 12 %. Un holdout nuevo dio 10 %; la ronda siguiente 15 %: no era empeorar, esa ronda también verificaba campos antes casi sin medir. Con n=40, 4 y 6 errores no se distinguen.
- Una sola muestra (arranque en frío) rompió un criterio por rangos mientras **la mediana no se movía**. Borrarla como «outlier evidente» o quedarse sólo con el criterio habrían sido errores.

**Contramedida.** Congelar la vara *antes* de medir, por escrito. Si se mueve, re-medir todo desde
cero. Una muestra que guió un arreglo deja de contar: holdout nuevo, semilla documentada, sin
solape. No borrar el outlier: conservar el valor crudo, reportar el suspenso, arreglar el
**protocolo** (una petición de calentamiento descartada) y mirar si la mediana se movió. Los criterios por rango son sensibles a una muestra; las medianas no.

## 8. Mismo nombre, otra magnitud

**Síntoma.** Una diferencia grande entre dos cosas que desaparece al leer las definiciones.

**Escenarios.**
- Dimensionar un hueco con la población donde el problema *se manifiesta* (475 destinos «sin clics atribuidos») y no donde el arreglo *puede actuar* (24 que llevaban enlace): veinte veces menos. El grupo de control (donde el problema no debería existir) mostró la misma tasa: la causa estaba aguas arriba.
- Una tasa de conversión atribuida a la página cuando era del **tráfico**: una página recibió una ráfaga de campaña de un anuncio social; la otra, búsqueda en frío. Una tasa es de la pareja página × origen. Partir por referente y semana; dos pistas: empieza y termina con una campaña, y social de un lado y buscador del otro.
- «Engagement» de la plataforma A 7,8 veces el de la B, pero una fórmula suma compartidos y guardados y la otra no.
- Un reparto de costes agrupado por la columna que dice *por qué ruta entró la llamada* y no *quién paga*: el «dinero real» salió inflado 19 veces porque el eje se heredó de otra pantalla.
- Una métrica cuya **definición cambió a mitad de la serie** sin recalcular el histórico. Nada parece roto; «antes contra después» mide en parte el cambio de definición.
- Un estudio fechado por su título o su fecha de publicación cuando sus datos eran del periodo anterior (una nota al pie lo confesaba).
- Un porcentaje de scroll comparado entre páginas de largo muy distinto.
- «Faltan atributos de tamaño en las imágenes → desplazamiento de diseño», cuando los contenedores ya reservan hueco y las imágenes van fuera de flujo: se contó donde *se ve* el síntoma (el marcado) y se dictaminó sobre lo que decide la hoja de estilos.

**Contramedida.** Antes de comparar: ¿cuál es el numerador, el denominador, la fórmula y el periodo
de cada lado? ¿El denominador sólo contiene casos que el arreglo propuesto puede cambiar? ¿El eje por el
que agrupo contesta *mi* pregunta o la de la pantalla de la que lo copié? ¿La fecha es la de los
**datos**? ¿Cambió la definición dentro de la ventana?

## 9. El silencio no es éxito

**Síntoma.** Un log vacío, un artefacto vacío, un 200 con contenido de reserva, un error que no
aparece: leídos como «todo bien».

**Por qué pasa.** El canal que debía traer la señal puede estar muerto.

**Escenarios.**
- Un log de tarea que sólo se escribe al fallar, así que «vacío = bien». El script moría por un error de sintaxis antes de su primera línea. Durante días el instrumento dijo «todo bien» mientras la deriva crecía; el monitor heredó el mismo punto ciego que la avería.
- Una sonda produjo 15 fotogramas negros idénticos byte a byte y un vídeo de 38 KB para 450 cuadros. El veredicto tentador era «esta plataforma renderiza estos bloques en negro». Causa: el bloque estaba instalado pero nunca referenciado desde el archivo de entrada; se renderizó un andamio. Pistas: **bytes por fotograma** y **número de hashes distintos**.
- Un ensayo en seco dijo «se renderizarían 146, saltadas 0»; la corrida real saltó las 146 porque el ensayo validaba datos pero no que el navegador existiera.
- Un identificador de sesión (URL firmada, token, cursor) reutilizado tras un reinicio devolvió HTTP 200 con contenido de reserva.

**Contramedida.** El testigo de que algo corre no puede vivir dentro de lo que corre. Usar un
**latido positivo** (tocar un archivo *siempre*; la alarma es que esté viejo) o el estado del
supervisor (código de salida del planificador, estado del servicio). Un log de errores dice *qué*
falló, nunca *si corrió*. Un artefacto sospechosamente pequeño o uniforme indica que no se ejecutó lo
que creías. Verificar que un componente está *conectado* antes de juzgarlo. Un ensayo en seco debe validar el entorno, no sólo los datos.

## 10. Momento o versión equivocados

**Síntoma.** Una lectura exacta sobre un estado que no es el que preguntas.

**Escenarios.**
- Clasificar piezas publicadas leyendo el repositorio de trabajo **tal como está hoy**, mientras los proyectos siguen editándose. Una pieza publicada se archivó por su aspecto actual, no por el que salió. Los excluidos tampoco eran aleatorios: el contraejemplo más fuerte cayó porque el mapeo no reconocía su carpeta. Si los excluidos apuntan todos al mismo lado, la exclusión es el resultado.
- Comparar «a misma edad» con una marca que era la **subida de un borrador**, no la publicación; un paso humano terminó 14 horas después. La pista era un snapshot ausente en una serie regular: un hueco es una pista sobre el objeto, no ruido.
- Declarar roto un despliegue antes de que terminara: un recuento a cero y un recuento prematuro se leen igual. Y al revés: una respuesta vieja llegó *después* de una nueva mientras se relevaban contenedores. Una sola lectura tras un despliegue no prueba nada, ni a favor ni en contra.
- Releer justo tras una actualización devolvió una copia cacheada y «el cambio no entró» casi lleva a deshacer algo que estaba bien.
- Un «prerrequisito» apuntado como pendiente tras deducir el estado de una cuenta («canal nuevo, no tendrá la función») sin abrir la pantalla que lo muestra. El estado de una cuenta es un dato, no una inferencia.
- La nota de un changelog sobre una compuerta que «ralentizaba renders» presentada como argumento principal de una actualización; medida con la invocación real, sin diferencia. Un changelog describe el efecto sobre la carga de quien lo escribe, no sobre la tuya.
- Un documento citado como si hubiera zanjado algo que ni menciona: fijaba la ruta de render, no la resolución de entrega.

**Contramedida.** Sacar la propiedad de **lo que se publicó** (el entregable, un fotograma, el
snapshot de la época), no de la copia de trabajo viva. Comprobar que t=0 es el evento que crees. Tras
un despliegue: confirmar que terminó por su estado o por la etiqueta de imagen en ejecución y repetir
la lectura hasta que varias coincidan. Tras una actualización: dejar margen o verificar por otro camino. Antes de citar una
fuente como zanjada: ¿habla de lo que decido? Antes de apuntar una tarea sobre una cuenta: abrir la pantalla que muestra su estado o escribirlo como «sin comprobar».

## 11. Culpar a la herramienta antes de auditar tus entradas

**Síntoma.** El resultado empeoró y la primera explicación es «el modelo/la herramienta es peor».

**Por qué pasa.** La herramienta es la parte opaca, así que es el culpable cómodo. El prompt, las
herramientas y los datos son tuyos, y explican más veces.

**Escenarios.**
- Datos de prueba tecleados de memoria en vez de leídos de la fuente: dos URL que no existían (una redirigía a la portada, otra daba 404). El lector devolvió la portada. Siguieron tres conclusiones encadenadas, todas falsas: el lector es peor que un competidor, un sitio nos bloquea, una medición previa queda invalidada.
- Cinco veces en una sesión la causa era lo que se *le dio* al sistema (el catálogo que no se pasó, un mapeo equivocado, el contrato equivocado, un lector apagado).
- Corridas contradictorias de 5, 3, 3, 0, 0, 0 hallazgos llamadas «varianza». El primer cero tenía causa conocida (el extractor devolvía 0 caracteres) y los demás se atribuyeron a lo mismo sin comprobarlo. Con n=1 por celda no se declara varianza ni su ausencia.
- Un cambio atribuido a una **versión** cuando era una variable de entorno en la configuración del **servicio**. `env | grep` en la shell salió vacío y dio una falsa tranquilidad.

**Contramedida.** Los datos de prueba salen del archivo, la base o la fuente, nunca de la memoria.
Antes de culpar a una herramienta por no leer una página, comprobar que la página existe (una petición
de estado y redirección cuesta un segundo). Antes de declarar varianza, confirmar que todas las corridas
tuvieron las mismas herramientas funcionando; n≥3. Antes de atribuir a una versión, leer la
configuración del servicio, no la de la shell.
