# agent-verification-pitfalls

**Las formas en que un agente de IA (o quien lo supervisa) se engaña al verificar su trabajo, y cómo evitarlo.**
English: [README.md](README.md)

«Tests pasan» que no corrieron. «200 cerradas, 0 fallos» sumando lo que el ejecutor *dijo* en vez de
releer el estado. Datos de prueba inventados. «No comprobado» contado como «comprobado y bien». Un
verificador que busca una cadena literal. Un estudio fechado por su título y no por sus datos.

Este repo es un catálogo pequeño y honesto de esos fallos, reescritos como escenarios genéricos, más
**ejemplos ejecutables** donde un verificador ingenuo da OK y uno robusto lo caza.

## Qué hay

| | |
|---|---|
| [`PATTERNS.es.md`](PATTERNS.es.md) | 11 patrones: síntoma, por qué pasa, escenarios, contramedida |
| [`examples/`](examples/) | 6 demos ejecutables (Node, sin dependencias) con pruebas de mutación |
| [`CHECKLIST.es.md`](CHECKLIST.es.md) | Una página para pegar en tu `CLAUDE.md` / `AGENTS.md` |
| [`prompts/verifier-subagent.es.md`](prompts/verifier-subagent.es.md) | Prompt reutilizable de «subagente verificador» |

## Los 11 patrones

1. **Informe ≠ estado**: releer la fuente de verdad tras una escritura en lote.
2. **No comprobado contado como comprobado**: tres estados, denominador a la vista; `0/0` no es un pase.
3. **El verificador de cadena literal**: buscar el elemento, no la cadena.
4. **Un verificador que nunca se ha visto fallar**: probarlo con un caso que deba suspender; añadir un control.
5. **Vista parcial leída como el todo**: paginación, copias viejas, series truncadas, n pequeño.
6. **El instrumento no mide lo que crees**: comandos que esconden un filtro, comparadores por posición, relojes distintos.
7. **Vara que se mueve o contaminada**: congelar la vara; holdout nuevo.
8. **Mismo nombre, otra magnitud**: denominadores, fórmulas, métricas redefinidas.
9. **El silencio no es éxito**: un log sólo de errores no distingue «bien» de «nunca corrió».
10. **Momento o versión equivocados**: el estado de hoy leído como lo publicado; lecturas en caché; comprobar un despliegue antes de que acabe.
11. **Culpar a la herramienta antes de auditar tus entradas**: primero tu prompt, tus datos y tu configuración.

## Pruébalo en 3 comandos

```bash
git clone https://github.com/OrtaMarco/agent-verification-pitfalls
cd agent-verification-pitfalls
npm test          # Node >= 22, nada que instalar
```

Cada carpeta de ejemplo trae un verificador `naive` que da una respuesta segura y falsa, uno
`robust`, y pruebas que demuestran ambas cosas, incluidas mutaciones (rompe la entrada: el robusto
debe notarlo; déjala bien: no debe estar en rojo por defecto). Un ejemplo, el 01:

```
naive: reports "0 failures" while rows are still open
robust: the same run is judged incomplete from a re-read of the state
mutation: with a stable listing the robust check passes (it is not just always red)
mutation: a silently skipped close is caught even though nothing threw
```

(Los nombres de las pruebas están en inglés.) Ejecutar uno solo: `node --test "examples/04-filter-cannot-fail/*.test.mjs"`.

## Cómo se hizo

Los patrones salen de un registro largo de errores reales de verificación (de agentes y de su
supervisor humano) que lleva el autor. Cada caso se generalizó y anonimizó: sin nombres de clientes
ni marcas, sin cifras de negocio, sin servicios internos. Los números que quedan en los escenarios
ilustran la *forma* del error; no son benchmarks.

## Trabajo relacionado

Hay muchos posts y skills que dicen «no te fíes del "tests pasan" del agente». Este repo es más
amplio que los tests (instrumentos, denominadores, series, despliegues) y trae demos ejecutables
con pruebas de mutación, además de un checklist y un prompt de verificador listos para pegar.

## Licencia

- **Código** (`examples/`, configuración, CI): [MIT](LICENSE).
- **Texto** (READMEs, patrones, checklist, prompts, diseño): [CC BY 4.0](LICENSE-TEXT.md). Reutilízalo
  libremente atribuyendo a *Marco Orta*.

© 2026 Marco Orta · [ortamarco.me](https://ortamarco.me)
