# DESIGN

## Problema

Un agente de IA —o la persona que lo supervisa— se engaña con facilidad al verificar su
propio trabajo: informa de lo que creía estar haciendo, no de lo que pasó. Los fallos no
son espectaculares: son un "tests pasan" que no corrieron, un "200 cerradas, 0 fallos" que
suma lo que el ejecutor dijo, un verificador que busca una cadena literal, un "no
comprobado" contado como "comprobado y bien".

## Usuario

Quien delega trabajo en agentes (Claude Code, Codex, subagentes propios) y quien escribe
sus verificadores, CI o informes. Lee un patrón en 2 minutos, copia un checklist a su
`CLAUDE.md`/`AGENTS.md`, o ejecuta un ejemplo para ver el fallo con sus ojos.

## Alcance v0.1

- `PATTERNS.md` / `PATTERNS.es.md`: 11 patrones con nombre corto, síntoma, por qué pasa,
  contramedida y un escenario genérico y anonimizado.
- `examples/`: 6 ejemplos ejecutables (Node, sin dependencias, `node:test`). Cada uno trae
  un verificador **ingenuo** que da OK, el **robusto** que lo caza, y pruebas (incluida
  prueba de mutación / caso que DEBE suspender).
- `CHECKLIST.md`: una página para pegar en un `CLAUDE.md`/`AGENTS.md`.
- `prompts/verifier-subagent.md`: prompt reutilizable de subagente verificador.
- README en inglés y `README.es.md`. MIT para el código, CC BY 4.0 para el texto.

## No-objetivos

- No es un framework ni un paquete npm: es guía + ejemplos. `package.json` es `private`
  y sólo sirve para `npm test`.
- No evalúa modelos ni publica benchmarks. No hay cifras de rendimiento.
- No sustituye pruebas de producto: habla de cómo no engañarse *al comprobarlas*.

## API / CLI

Sin API. `npm test` ejecuta todas las pruebas; cada ejemplo se puede correr solo:
`node --test "examples/01-report-vs-state/*.test.mjs"`.

## Competidores / trabajo previo

Búsqueda del 2026-10-06 (WebSearch; sólo titulares, no revisé a fondo cada uno):
artículos y posts sobre "el agente dice que los tests pasan" (p. ej. posts de dev.to,
aident.ai, blakecrosley.com), un paper en Hugging Face sobre agentes que "entregan lo que
se comprueba, no lo que se pidió", y skills sueltas de verificación/"proof of work" para
agentes. Casi todo es prosa o una skill con reglas.
Diferencial de este repo: (1) taxonomía de patrones sacada de casos reales anonimizados,
más amplia que "el agente miente sobre los tests" (instrumentos, denominadores, series,
despliegues); (2) ejemplos que **fallan de verdad** con el verificador ingenuo y se
cazan con el robusto, probados por mutación; (3) checklist y prompt listos para pegar.
`TODO(verificar)`: no comprobé exhaustivamente GitHub/npm; puede existir un repo
equivalente que no apareció en la búsqueda.

## Anonimización

Cada caso se reescribe como escenario genérico: sin clientes, marcas, servicios internos,
cifras de negocio, rutas personales ni fechas internas. No se citan datos de terceros ni
estudios concretos.
