---
name: web-pages-crew
description: Usar SIEMPRE, sin que el usuario lo pida, al crear una pagina web nueva (dashboard web, pagina para la universidad o clases, sitio, landing, prototipo HTML), o al continuar/ampliar de forma sustancial una pagina ya iniciada (vistas o funciones nuevas, rediseno). Orquesta Opus supervisor + 2 devs (backend y frontend) + 2 testers + validador final Opus, con respaldo si un modelo no esta disponible. No usar para cambios minimos, Excel, correos ni codigo sin interfaz web.
---

# Crew para paginas web

Estructura fija que el usuario quiere en todo trabajo de paginas web. No preguntes si usarla: aplicala.

## Roles

| Rol | Cantidad | Modelo principal | Como se lanza |
|---|---|---|---|
| Supervisor | 1 | Sonnet 5.5 con asesor Opus (variante en prueba) u Opus 5.5 si la sesion se abrio asi | tu mismo (la sesion principal) |
| Dev backend | 1 | Codex `gpt-6.1-sol` | `codex exec` |
| Dev frontend | 1 | Codex `gpt-6.1-sol` | `codex exec` |
| Tester | 2 (uno backend, uno frontend) | Codex `gpt-6.1-sol` | `codex exec` |
| Validador final | 1 | Opus | Agent tool con `model: "opus"` |
| Apoyo mecanico | segun haga falta | Haiku 5.5 | Agent tool con `model: "haiku"` |

Haiku solo para tareas mecanicas y de lectura (mapear el proyecto, buscar claves, comprobar archivos). Nunca para programar ni para las pruebas de fondo.

Si eres Sonnet con asesor: consulta al asesor antes de cerrar el contrato y antes de dar el trabajo por terminado (pidelo explicitamente si hace falta).

## Cadena de respaldo

1. **Sol disponible:** todo como en la tabla.
2. **Sol no disponible:** devs -> DeepSeek (`opencode`), testers -> Sonnet (Agent tool, `model: "sonnet"`).
3. **DeepSeek tampoco:** devs -> Sonnet (Agent tool, `model: "sonnet"`).
El supervisor (Sonnet con asesor Opus, u Opus) y el validador final (Opus) no cambian.

Como detectar que un modelo no esta disponible: error de limite de uso, de modelo inexistente, de autenticacion o sin respuesta. Con opencode, un codigo de salida 1 a veces NO es un fallo real: revisa la salida antes de cambiar de modelo. Si cambias de modelo, avisa al usuario en una linea cual usaste y por que.

## Flujo

1. **Contrato.** Si la pagina ya existe, pide primero a un subagente Haiku (`model: "haiku"`) un mapa corto del proyecto (estructura, archivo de entrada, datos, dependencias), lee su `CONTRACT.md` (si lo hay) y actualizalo con lo nuevo en vez de empezar de cero; los criterios minimos aplican a lo que cambia, y avisa de incumplimientos viejos que veas sin arreglarlos sin permiso. Antes de programar, escribe `CONTRACT.md` en la carpeta del proyecto: objetivo, vistas/paginas, datos y su formato, funciones o endpoints del backend, diseno (colores, tipografia, referencia visual si hay), reparto de carpetas (`backend/` y `frontend/`, nunca los mismos archivos) y criterios de aceptacion. Copia en el contrato la lista de "Criterios minimos" de abajo (que los devs la lean antes de programar). Si faltan datos clave, pregunta al usuario lo minimo.
2. **Devs en paralelo.** Lanza backend y frontend a la vez, cada uno con el contrato y limitado a su carpeta. Ejecutalos en segundo plano.
3. **Revision mecanica (Haiku).** Antes de los testers, lanza un subagente Haiku (`model: "haiku"`) con chequeos mecanicos: claves, tokens o contrasenas en el codigo, archivos pesados, enlaces o referencias rotas, dependencias externas innecesarias, README ausente. Devuelve una lista corta; corrige lo obvio o reenvialo al dev. No uses Haiku para juzgar calidad.
4. **Testers en paralelo.** Cuando terminen los devs: tester backend (logica, datos, pruebas) y tester frontend (render en escritorio y movil, consola sin errores, contraste, flujos). Ambos verifican ademas los "Criterios minimos". Devuelven un informe de fallos; el supervisor reenvia cada fallo al dev que corresponda. Maximo 2 rondas de correccion.
5. **Validador final (Opus).** Revisa de forma independiente que el resultado cumple el contrato (datos que cuadran, capturas, sin errores) y responde APROBADO o RECHAZADO con motivos. Rechaza si falta cualquier criterio VITAL (1 a 6). Si rechaza, corrige y vuelve a validar.
6. **Cierre.** El supervisor entrega al usuario un resumen corto: que se construyo, donde esta, que se probo y que queda pendiente.

## Criterios minimos (van en el contrato y los verifican testers y validador)

Vitales (si falta uno, no se entrega):
1. Datos confidenciales fuera de lo publico: la pagina es privada por defecto; no subir a GitHub publico ni a hosting abierto sin preguntar quien la va a ver.
2. Cero secretos en el codigo: ninguna clave, token o contrasena dentro de la pagina ni en archivos que se suban.
3. Las cifras cuadran con la fuente: totales verificados contra el dato original; nunca datos inventados o de relleno presentados como reales; mostrar la fecha de ultima actualizacion.
4. Entradas del usuario validadas y escapadas (evitar XSS) en formularios y buscadores.
5. Probada en un navegador real: consola sin errores y capturas en escritorio y movil.
6. Copia antes de cambios grandes y no sobrescribir archivos del usuario sin avisar.

Importantes (corregir o justificar por escrito):
7. Estados de carga, vacio y error visibles (nunca pantalla en blanco).
8. Accesibilidad basica: contraste de texto minimo 4,5; campos con etiqueta; uso con teclado.
9. Formato de Colombia: numeros 1.234,56; fechas DD/MM; moneda (COP o USD) indicada.
10. Rendimiento: archivos de datos pequenos (partidos si hace falta), imagenes optimizadas, sin librerias pesadas innecesarias.
11. Sin dependencias innecesarias y con versiones fijas; si es para clase y puede quedarse sin internet, que funcione sin cargar nada externo.
12. Alcance: no agregar funciones que no se pidieron.
13. Privacidad: sin analiticas ni rastreadores salvo que se pidan (cuidado con datos de personas).
14. README corto: como abrirla, como actualizar los datos y donde esta cada cosa.

## Comandos

Codex (Sol), prompt por stdin y con UTF-8 para no danar las tildes:
```powershell
$OutputEncoding = [Text.UTF8Encoding]::new()
$prompt | codex exec -m gpt-6.1-sol -s workspace-write --skip-git-repo-check -C <carpeta> -
```
Devs: `-s workspace-write`. Testers: `-s read-only` (el supervisor guarda su informe). Acepta imagenes con `-i`.

opencode (DeepSeek):
```powershell
opencode run -m opencode/deepseek-v4.1-flash-free --auto --title <nombre> -f CONTRACT.md "<mensaje>"
```
Para continuar una sesion: `-s <id>` (ver ids con `opencode session list`).

Sonnet/Opus como agentes: Agent tool con `model: "sonnet"` u `"opus"`.

## Trampas conocidas (Windows)

- Python: comprueba primero que exista (`python --version` o `py --version`); en algunos PCs solo hay accesos directos de la Microsoft Store que no ejecutan nada. El sandbox de Codex bloquea `py.exe`, y puede bloquear Python en general: los scripts que escriban los testers los corre el supervisor.
- Edge sin interfaz: `--window-size=375` NO da un viewport real de 375 en Windows; para probar movil hace falta emulacion por CDP.
- Los modelos y flags de arriba se verificaron hace semanas. Si un comando falla por modelo inexistente, revisa los modelos vigentes antes de asumir que no hay disponibilidad.
