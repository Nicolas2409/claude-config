# claude-config

Mi configuracion de Claude Code para llevarla a otros PC con Windows: ajustes, hooks de
seguridad, plugins, el tema animado CRT Plasma Smooth y la skill web-pages-crew.

## Guia de instalacion

### 1. Antes de empezar

En el PC nuevo necesitas:

| Que | Para que | Como comprobarlo en PowerShell |
|---|---|---|
| **App de Claude** con Claude Code (2.1.324 o mas nuevo) | Todo | `claude --version` |
| **Git for Windows** | Que Claude Code baje los plugins | `git --version` |
| **Node.js** | Los hooks guard-read y guard-write | `node --version` |

Si falta Git o Node, instalalos desde https://git-scm.com/download/win y https://nodejs.org
(version LTS) y cierra y abre PowerShell despues.

No necesitas cuenta de GitHub: el repo es publico.

### 2. Descargar

Opcion A, sin comandos: entra a https://github.com/Nicolas2409/claude-config, pulsa el boton
verde **Code > Download ZIP** y descomprimelo (por ejemplo en Descargas).

Opcion B, con Git:

```powershell
git clone https://github.com/Nicolas2409/claude-config.git
```

### 3. Instalar

Cierra la app de Claude. Abre PowerShell **dentro de la carpeta descargada** (en el Explorador:
clic derecho dentro de la carpeta > *Abrir en Terminal*) y ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

Tarda uno o dos minutos. Al final dice `Listo`.

Que hace el instalador:

1. Guarda una copia de tu `settings.json` y `CLAUDE.md` actuales en
   `%USERPROFILE%\.claude\backups\claude-config-<fecha>`.
2. Copia `CLAUDE.md`, los hooks, las skills y el tema a `%USERPROFILE%\.claude`.
3. **Mezcla** los ajustes en tu `settings.json`: lo que ya tengas y no este en este repo se
   conserva.
4. Agrega los marketplaces e instala los plugins.

### 4. Activar el tema

1. Abre la app de Claude (o abre una sesion nueva de Code).
2. Usa **modo oscuro**.
3. En Windows: *Configuracion > Personalizacion > Colores > Efectos de transparencia* **activado**.
   Sin esto solo cambian los colores y no se ve el fondo animado.

### 5. Comprobar

```powershell
claude plugin list
```

Debe mostrar habilitados `codex`, `superpowers`, `frontend-design`, `impeccable` y
`crt-plasma-smooth`, y deshabilitados `crt-plasma` y `holo-damascus`.

### Si algo sale mal

- **"No se encontro el comando claude"**: abre la app de Claude una vez, o instala Claude Code y
  vuelve a abrir PowerShell.
- **Un plugin no se instala**: revisa la conexion y que `git --version` funcione; vuelve a correr
  el instalador (repetirlo no duplica nada).
- **Quiero volver atras**: copia los archivos de `%USERPROFILE%\.claude\backups\claude-config-<fecha>`
  de vuelta a `%USERPROFILE%\.claude`.

## Que incluye

| Archivo / carpeta | Va a | Que es |
|---|---|---|
| `settings.portable.json` | `~/.claude/settings.json` | Modelo, esfuerzo, hooks, marketplaces y plugins. `{{HOME}}` se cambia por la carpeta de usuario del PC. |
| `CLAUDE.md` | `~/.claude/CLAUDE.md` | Instrucciones globales: usar web-pages-crew al crear paginas web. |
| `hooks/` | `~/.claude/hooks/` | `guard-read.js` pide confirmacion antes de leer archivos de mas de 150 KB; `guard-write.js` antes de sobrescribir, borrar o mover archivos. |
| `skills/web-pages-crew` | `~/.claude/skills/` | Equipo de subagentes para construir paginas web. |
| `local-themes/` | `~/.claude/local-themes/` | `crt-plasma-smooth`: el tema CRT Plasma de ClaudeFolio (MIT) ajustado para que no se congele al mover rapido el mouse. |

## Lo que no incluye

- Credenciales, historial, sesiones ni proyectos.
- Configuracion de MCP, agentes y el mod agent-crew.
- Los plugins y skills que llegan solos desde tu cuenta de claude.ai.
- La skill `transitions-agent`: es de transitions.dev; se instala desde su CLI
  (`npx transitions-agent`).

## Creditos

El tema `crt-plasma-smooth` parte de [CRT Plasma](https://claudefolio.com/themes) de ClaudeFolio,
con licencia MIT (ver `local-themes/themes/crt-plasma-smooth/LICENSE`).
